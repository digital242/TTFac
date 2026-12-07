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

const HTTPS = process.env.HTTPS === '1' || process.env.SECURE_COOKIES === '1';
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

// ---- login lockout
const MAX_FAILS = 5;            // wrong passwords before a lock
const LOCK_MINUTES = 15;
const IP_MAX_FAILS = 20;        // across all usernames from one IP
const fails = new Map();        // key -> { n, first, lockedUntil }
function failKey(kind, v) { return `${kind}:${String(v).toLowerCase()}`; }
function lockedFor(ip, username) {
  const now = Date.now();
  let wait = 0;
  for (const k of [failKey('ip', ip), failKey('user', username)]) {
    const f = fails.get(k);
    if (f && f.lockedUntil > now) wait = Math.max(wait, f.lockedUntil - now);
  }
  return wait;
}
function recordFail(ip, username) {
  const now = Date.now();
  for (const [k, max] of [[failKey('ip', ip), IP_MAX_FAILS], [failKey('user', username), MAX_FAILS]]) {
    let f = fails.get(k);
    if (!f || now - f.first > LOCK_MINUTES * 60e3) f = { n: 0, first: now, lockedUntil: 0 };
    f.n++;
    if (f.n >= max) { f.lockedUntil = now + LOCK_MINUTES * 60e3; f.n = 0; f.first = now; }
    fails.set(k, f);
  }
}
function clearFails(username) { fails.delete(failKey('user', username)); }

// Clean memory every 10 minutes.
setInterval(() => {
  const now = Date.now();
  for (const [k, h] of hits) if (now - h.start > 60e3) hits.delete(k);
  for (const [k, f] of fails) if (f.lockedUntil < now && now - f.first > LOCK_MINUTES * 60e3) fails.delete(k);
}, 10 * 60e3).unref();

// ---- security log
let logFile = null;
function initLog(dataDir) { logFile = path.join(dataDir, 'security.log'); }
function logEvent(event, details = {}) {
  const line = JSON.stringify({ time: new Date().toISOString(), event, ...details }) + '\n';
  if (logFile) fs.appendFile(logFile, line, () => {});
}

// ---- device check: phones and tablets
const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|Mobi|Tablet|Silk|Kindle|BlackBerry|Opera Mini|IEMobile|webOS/i;
function isMobileRequest(req) {
  if (req.headers['sec-ch-ua-mobile'] === '?1') return true;
  if (req.headers['x-client-mobile'] === '1') return true; // set by our page on touch tablets (e.g. iPad in desktop mode)
  return MOBILE_UA.test(String(req.headers['user-agent'] || ''));
}

module.exports = {
  HTTPS, securityHeaders, clientIp, ipAllowed, rateLimited,
  lockedFor, recordFail, clearFails, initLog, logEvent, isMobileRequest,
};
