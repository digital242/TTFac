'use strict';
// Admin login list: every account's email, role and STARTING password (for Google Sheets).
//
// Passwords people choose themselves are stored only as one-way hashes, so nobody (not even the
// server) can read them. The starting password an admin sets is kept encrypted (AES-256-GCM)
// until the person changes it at first login; after that the list says "Changed by them".
//
// Optional live Google Sheet: set GOOGLE_SHEET_WEBHOOK (an Apps Script web-app URL) and
// GOOGLE_SHEET_SECRET. The full list is sent there whenever an account changes.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buildXlsx } = require('./xlsx');

let KEY = null;
// Key order: APP_SECRET env var > data/secret.key (older installs) > a key generated once and kept in the database.
function initKey(db, dataDir) {
  if (process.env.APP_SECRET) { KEY = crypto.createHash('sha256').update(process.env.APP_SECRET).digest(); return; }
  const file = dataDir && path.join(dataDir, 'secret.key');
  if (file && fs.existsSync(file)) { KEY = Buffer.from(fs.readFileSync(file, 'utf8').trim(), 'hex'); return; }
  let row = db.prepare(`SELECT value FROM settings WHERE key='secret_key'`).get();
  if (!row) {
    db.prepare(`INSERT INTO settings (key, value) VALUES ('secret_key', ?)`).run(crypto.randomBytes(32).toString('hex'));
    row = db.prepare(`SELECT value FROM settings WHERE key='secret_key'`).get();
  }
  KEY = Buffer.from(row.value, 'hex');
}
function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const enc = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString('base64')).join('.');
}
function decrypt(blob) {
  try {
    const [iv, tag, enc] = String(blob).split('.').map((s) => Buffer.from(s, 'base64'));
    const d = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
  } catch { return null; }
}

const HEAD = ['Name', 'Login email', 'Role', 'Section', 'Department', 'Account', 'Password', 'Password status', 'Phone login', 'Last login', 'Added on'];
function rows(db, isAllowedAdmin) {
  const users = db.prepare(`
    SELECT u.*, (SELECT MAX(last_seen) FROM login_devices d WHERE d.user_id = u.id) AS last_login
    FROM users u ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'manager' THEN 1 ELSE 2 END, section, department, name`).all();
  return users.map((u) => {
    const admin = u.role === 'admin';
    const temp = u.temp_password_enc && u.must_change_password ? decrypt(u.temp_password_enc) : null;
    return [
      u.name, u.username, admin ? 'Admin' : u.role === 'manager' ? 'Manager' : 'Employee',
      u.section || 'All', u.department || 'All',
      u.approved === 0 ? 'Waiting for approval' : u.active && (!admin || isAllowedAdmin(u)) ? 'Active' : 'Switched off',
      temp || (admin && u.must_change_password ? 'Admin@123' : 'Private'),
      temp || (admin && u.must_change_password) ? 'Starting password — must change at first login' : 'Changed by them (private). Reset it in the app to give a new one.',
      admin ? 'Allowed' : 'Computer only',
      u.last_login ? `${u.last_login} UTC` : 'Never',
      `${u.created_at} UTC`,
    ];
  });
}
function xlsx(db, isAllowedAdmin, byName) {
  const data = rows(db, isAllowedAdmin);
  return buildXlsx([{
    name: 'Logins',
    columns: [24, 34, 11, 10, 18, 13, 18, 44, 14, 22, 22].map((width) => ({ width })),
    headerRow: 3,
    rows: [
      [{ v: 'Thermodrain Task Tracker — login list (CONFIDENTIAL: admins only)', style: 'title' }],
      [{ v: `Made by ${byName} on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. Do not share this file.`, style: 'muted' }],
      HEAD.map((h) => ({ v: h, style: 'header' })),
      ...data,
    ],
  }]);
}

// ---- optional live sync to a Google Sheet (via an Apps Script web app)
const HOOK = process.env.GOOGLE_SHEET_WEBHOOK || '';
const HOOK_SECRET = process.env.GOOGLE_SHEET_SECRET || '';
let timer = null;
let pending = null;
let lastSync = { ok: null, at: null, error: null };
let SERVERLESS = false;
const setServerless = (v) => { SERVERLESS = !!v; };
async function sendNow(db, isAllowedAdmin, log) {
  try {
    const res = await fetch(HOOK, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'follow',
      body: JSON.stringify({ secret: HOOK_SECRET, rows: [HEAD, ...rows(db, isAllowedAdmin)] }),
      signal: AbortSignal.timeout(20000),
    });
    const text = await res.text();
    lastSync = { ok: res.ok && /ok/i.test(text), at: new Date().toISOString(), error: res.ok ? (/ok/i.test(text) ? null : text.slice(0, 120)) : `HTTP ${res.status}` };
  } catch (e) { lastSync = { ok: false, at: new Date().toISOString(), error: e.message }; }
  log('sheet_sync', { ok: lastSync.ok, error: lastSync.error });
}
function scheduleSync(db, isAllowedAdmin, log) {
  if (!HOOK || !HOOK_SECRET) return;
  if (SERVERLESS) { pending = () => sendNow(db, isAllowedAdmin, log); return; } // sent by the function after the reply
  clearTimeout(timer);
  timer = setTimeout(() => sendNow(db, isAllowedAdmin, log), 3000);
}
// Netlify: returns the pending sync (or null) and clears it.
function takePendingSync() { const p = pending; pending = null; return p; }
const syncStatus = () => ({ enabled: !!(HOOK && HOOK_SECRET), ...lastSync });

module.exports = { initKey, encrypt, xlsx, scheduleSync, syncStatus, takePendingSync, setServerless };
