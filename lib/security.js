'use strict';
// Security layer ("firewall") for the Thermodrain Task Tracker.
// - Security headers on every response (CSP, no framing, no sniffing, ...)
// - Optional IP allow-list (ALLOWED_IPS env, comma separated IPs or IPv4 CIDR ranges)
// - Per-IP request rate limit
// - Login brute-force lockout per IP and per username
// - Security event log in data/security.log

const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');

let HTTPS = process.env.HTTPS === '1' || process.env.SECURE_COOKIES === '1';
const isHttps = () => HTTPS;
const setHttps = (v) => { HTTPS = !!v; };
const TRUST_PROXY = process.env.TRUST_PROXY === '1';

function securityHeaders(extra = {}) {
  const h = {
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Permitted-Cross-Domain-Policies': 'none',
    ...extra,
  };
  if (HTTPS) h['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  return h;
}

function clientIp(req) {
  if (TRUST_PROXY) {
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (fwd && net.isIP(fwd)) return fwd;
  }
  return String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
}

// ---- IP allow-list
function ipv4ToInt(ip) { return ip.split('.').reduce((a, b) => (a << 8) + Number(b), 0) >>> 0; }
const ALLOW = String(process.env.ALLOWED_IPS || '').split(',').map((s) => s.trim()).filter(Boolean).map((entry) => {
  const [ip, bits] = entry.split('/');
  if (bits !== undefined && net.isIPv4(ip)) {
    const n = Number(bits);
    const mask = n === 0 ? 0 : (~0 << (32 - n)) >>> 0;
    return (addr) => net.isIPv4(addr) && (ipv4ToInt(addr) & mask) === (ipv4ToInt(ip) & mask);
  }
  return (addr) => addr === ip;
});
const LOCAL = new Set(['127.0.0.1', '::1']);
function ipAllowed(ip) {
  if (!ALLOW.length) return true;
  return LOCAL.has(ip) || ALLOW.some((test) => test(ip));
}

// ---- rate limiting (sliding one-minute window per IP)
const RATE_PER_MIN = Number(process.env.RATE_LIMIT) || 300;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  let h = hits.get(ip);
  if (!h || now - h.start > 60e3) { h = { start: now, n: 0 }; hits.set(ip, h); }
  h.n++;
  return h.n > RATE_PER_MIN;
}

// ---- login lockout (kept in the database so it also works on Netlify, where each request may run on a new machine)
const MAX_FAILS = 5;            // wrong passwords before a lock
const LOCK_MINUTES = 15;
const IP_MAX_FAILS = 20;        // across all usernames from one IP
let getDb = () => null;
function useDatabase(fn) { getDb = fn; }
function failKey(kind, v) { return `${kind}:${String(v).toLowerCase().slice(0, 120)}`; }
function lockedFor(ip, username) {
  const db = getDb(); if (!db) return 0;
  const now = Date.now();
  const rows = db.prepare(`SELECT locked_until FROM login_fails WHERE key IN (?, ?)`).all(failKey('ip', ip), failKey('user', username));
  return rows.reduce((w, r) => Math.max(w, r.locked_until - now), 0);
}
function recordFail(ip, username) {
  const db = getDb(); if (!db) return;
  const now = Date.now();
  for (const [k, max] of [[failKey('ip', ip), IP_MAX_FAILS], [failKey('user', username), MAX_FAILS]]) {
    let f = db.prepare(`SELECT * FROM login_fails WHERE key=?`).get(k);
    if (!f || now - f.first > LOCK_MINUTES * 60e3) f = { n: 0, first: now, locked_until: 0 };
    f.n++;
    if (f.n >= max) { f.locked_until = now + LOCK_MINUTES * 60e3; f.n = 0; f.first = now; }
    db.prepare(`INSERT INTO login_fails (key, n, first, locked_until) VALUES (?,?,?,?)
      ON CONFLICT(key) DO UPDATE SET n=excluded.n, first=excluded.first, locked_until=excluded.locked_until`).run(k, f.n, f.first, f.locked_until);
  }
  db.prepare(`DELETE FROM login_fails WHERE locked_until < ? AND first < ?`).run(now, now - LOCK_MINUTES * 60e3);
}
function clearFails(username) { const db = getDb(); if (db) db.prepare(`DELETE FROM login_fails WHERE key=?`).run(failKey('user', username)); }

// Clean rate-limit memory every 10 minutes.
setInterval(() => {
  const now = Date.now();
  for (const [k, h] of hits) if (now - h.start > 60e3) hits.delete(k);
}, 10 * 60e3).unref();

// ---- security log: kept in the database (last 5000 events), and also in data/security.log on a normal server
let logFile = null;
function initLog(dataDir) { logFile = path.join(dataDir, 'security.log'); }
function logEvent(event, details = {}) {
  const time = new Date().toISOString();
  if (logFile) fs.appendFile(logFile, JSON.stringify({ time, event, ...details }) + '\n', () => {});
  const db = getDb(); if (!db) return;
  try {
    const r = db.prepare(`INSERT INTO security_events (time, event, details) VALUES (?,?,?)`).run(time, event, JSON.stringify(details));
    if (Number(r.lastInsertRowid) % 200 === 0) db.prepare(`DELETE FROM security_events WHERE id <= ?`).run(Number(r.lastInsertRowid) - 5000);
  } catch { /* never break a request because of logging */ }
}

// ---- device check: phones and tablets
const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|Mobi|Tablet|Silk|Kindle|BlackBerry|Opera Mini|IEMobile|webOS/i;
function isMobileRequest(req) {
  if (req.headers['sec-ch-ua-mobile'] === '?1') return true;
  if (req.headers['x-client-mobile'] === '1') return true; // set by our page on touch tablets (e.g. iPad in desktop mode)
  return MOBILE_UA.test(String(req.headers['user-agent'] || ''));
}

module.exports = {
  isHttps, setHttps, securityHeaders, clientIp, ipAllowed, rateLimited,
  lockedFor, recordFail, clearFails, initLog, logEvent, isMobileRequest, useDatabase,
};
