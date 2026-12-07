'use strict';
// Thermodrain Task Tracker — the whole app (API, rules, security, static files).
// Used by server.js (normal Node server) and netlify/functions/api.mjs (Netlify).

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const sec = require('./security');
const { buildReport } = require('./report');
const logins = require('./logins');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const SESSION_HOURS = 12;

// Marketing is split by region instead of department; admins add the regions.
const SECTIONS = ['Office', 'Factory', 'Marketing'];
const REGION_SECTION = 'Marketing';
const DEPARTMENTS = [
  'HR', 'Store', 'Purchase', 'Account', 'Finance', 'Production',
  'Marketing', 'Digital Marketing', 'Coordination', 'Drawing',
  'Quality Check', 'Logistic & Billing', 'Consumption', 'Filing',
];
// Departments that were renamed: everyone and everything in the old name moves to the new one.
const RENAMED_DEPARTMENTS = { Operation: 'Coordination' };
const ROLES = ['admin', 'manager', 'employee'];
const STATUSES = ['Pending', 'In Progress', 'On Hold', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
// Everyone except the three admins logs in with a company email, and only from a computer.
const COMPANY_DOMAIN = 'frpmanholecover.com';
const isCompanyEmail = (v) => new RegExp(`^[a-z0-9._%+-]+@${COMPANY_DOMAIN.replace(/\./g, '\\.')}$`, 'i').test(String(v || ''));

// ---------------------------------------------------------------- database
let db = null;

// Office and Factory have the fixed departments; Marketing has the regions the admins added.
const regionNames = () => db.prepare(`SELECT name FROM regions ORDER BY name COLLATE NOCASE`).all().map((r) => r.name);
const unitsFor = (section) => (section === REGION_SECTION ? regionNames() : DEPARTMENTS);
const allUnits = () => [...DEPARTMENTS, ...regionNames()];
function validUnit(section, value) {
  if (section === REGION_SECTION) {
    const regions = regionNames();
    if (!regions.length) fail(400, 'Marketing has no regions yet. An admin can add one on the Departments page.');
    const hit = regions.find((r) => r.toLowerCase() === String(value || '').trim().toLowerCase());
    if (!hit) fail(400, 'Please choose a region');
    return hit;
  }
  return oneOf(value, DEPARTMENTS, 'department');
}
function setupSchema() {
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin','manager','employee')),
    section TEXT,
    department TEXT,
    password_hash TEXT NOT NULL,
    must_change_password INTEGER NOT NULL DEFAULT 1,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    section TEXT NOT NULL,
    department TEXT NOT NULL,
    assigned_to INTEGER NOT NULL REFERENCES users(id),
    assigned_by INTEGER NOT NULL REFERENCES users(id),
    priority TEXT NOT NULL DEFAULT 'Medium',
    status TEXT NOT NULL DEFAULT 'Pending',
    due_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
  );
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
}

// Migration: tasks can be given to a whole department (assigned_to empty until its manager picks someone).
function migrateTasks() {
  const cols = db.prepare(`PRAGMA table_info(tasks)`).all();
  const assigned = cols.find((c) => c.name === 'assigned_to');
  const hasRouted = cols.some((c) => c.name === 'routed_by');
  if (assigned.notnull || !hasRouted) {
    db.exec(`PRAGMA foreign_keys = OFF`);
    db.exec(`BEGIN`);
    try {
      db.exec(`
        CREATE TABLE tasks_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          section TEXT NOT NULL,
          department TEXT NOT NULL,
          assigned_to INTEGER REFERENCES users(id),
          assigned_by INTEGER NOT NULL REFERENCES users(id),
          routed_by INTEGER REFERENCES users(id),
          priority TEXT NOT NULL DEFAULT 'Medium',
          status TEXT NOT NULL DEFAULT 'Pending',
          due_date TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          completed_at TEXT
        );
        INSERT INTO tasks_new (id, title, description, section, department, assigned_to, assigned_by, ${hasRouted ? 'routed_by, ' : ''}priority, status, due_date, created_at, updated_at, completed_at)
          SELECT id, title, description, section, department, assigned_to, assigned_by, ${hasRouted ? 'routed_by, ' : ''}priority, status, due_date, created_at, updated_at, completed_at FROM tasks;
        DROP TABLE tasks;
        ALTER TABLE tasks_new RENAME TO tasks;`);
      db.exec(`COMMIT`);
    } catch (e) { db.exec(`ROLLBACK`); throw e; }
    db.exec(`PRAGMA foreign_keys = ON`);
  }
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
    CREATE INDEX IF NOT EXISTS idx_tasks_assigned_by ON tasks(assigned_by);
    CREATE INDEX IF NOT EXISTS idx_tasks_dept ON tasks(section, department);`);
}
function setupMoreTables() {
if (!db.prepare(`PRAGMA table_info(users)`).all().some((c) => c.name === 'temp_password_enc')) {
  db.exec(`ALTER TABLE users ADD COLUMN temp_password_enc TEXT`);
}
// When a task was flagged to its managers and the admins for being pending too long.
if (!db.prepare(`PRAGMA table_info(tasks)`).all().some((c) => c.name === 'flagged_at')) {
  db.exec(`ALTER TABLE tasks ADD COLUMN flagged_at TEXT`);
}
// Accounts people create themselves wait for an admin's approval (approved=0).
if (!db.prepare(`PRAGMA table_info(users)`).all().some((c) => c.name === 'approved')) {
  db.exec(`ALTER TABLE users ADD COLUMN approved INTEGER NOT NULL DEFAULT 1`);
}

// Requests between departments, notifications, known login devices, login lockouts, security log, settings.
db.exec(`
  CREATE TABLE IF NOT EXISTS login_fails (
    key TEXT PRIMARY KEY,
    n INTEGER NOT NULL DEFAULT 0,
    first INTEGER NOT NULL,
    locked_until INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS security_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time TEXT NOT NULL,
    event TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user INTEGER NOT NULL REFERENCES users(id),
    to_section TEXT NOT NULL,
    to_department TEXT NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS request_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    body TEXT NOT NULL,
    ref_id INTEGER,
    read_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS task_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    size INTEGER NOT NULL,
    key TEXT NOT NULL,
    uploaded_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_files_task ON task_files(task_id);
  CREATE TABLE IF NOT EXISTS broadcasts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    body TEXT NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS regions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS login_devices (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device TEXT NOT NULL,
    first_seen TEXT NOT NULL DEFAULT (datetime('now')),
    last_seen TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, device)
  );
  CREATE INDEX IF NOT EXISTS idx_req_to ON requests(to_section, to_department);
  CREATE INDEX IF NOT EXISTS idx_req_from ON requests(from_user);
  CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, read_at);
`);
// Who a broadcast is for: everybody, or one section (Office, Factory or Marketing).
if (!db.prepare(`PRAGMA table_info(broadcasts)`).all().some((c) => c.name === 'audience')) {
  db.exec(`ALTER TABLE broadcasts ADD COLUMN audience TEXT NOT NULL DEFAULT 'All'`);
}
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}

// The only three admin accounts. Nobody else can ever be an admin.
// The admins see their full names; managers and employees see them as "Miten Sir" and so on.
const ADMIN_ACCOUNTS = [
  { username: 'miten@frpmanholecover.com', name: 'Miten Shah', title: 'Miten Sir' },
  { username: 'atul@frpmanholecover.com', name: 'Atul Shah', title: 'Atul Sir' },
  { username: 'dhruv@frpmanholecover.com', name: 'Dhruv Shah', title: 'Dhruv Sir' },
];
// Keep the admins' names as above (runs inside handle() so the change is saved online too).
function applyAdminNames() {
  for (const a of ADMIN_ACCOUNTS) db.prepare(`UPDATE users SET name=? WHERE username=? AND name != ?`).run(a.name, a.username, a.name);
}
// Everywhere in the tracker an admin is shown as "Miten Sir" (also to the admins themselves).
// Only a person's own account record keeps the full name, e.g. "Miten Shah".
function politeNames(value) {
  if (typeof value === 'string') {
    let s = value;
    for (const a of ADMIN_ACCOUNTS) if (s.includes(a.name)) s = s.split(a.name).join(a.title);
    return s;
  }
  if (Array.isArray(value)) return value.map(politeNames);
  if (value && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = politeNames(v);
    return out;
  }
  return value;
}
const OWN_RECORD_PATHS = new Set(['/api/me', '/api/login', '/api/me/password']);
const ADMIN_EMAILS = new Set(ADMIN_ACCOUNTS.map((a) => a.username.toLowerCase()));
const isAllowedAdmin = (u) => u.role === 'admin' && ADMIN_EMAILS.has(String(u.username).toLowerCase());

function ensureAdmins() {
  const findUser = db.prepare(`SELECT * FROM users WHERE username = ?`);
  for (const a of ADMIN_ACCOUNTS) {
    const u = findUser.get(a.username);
    if (!u) {
      db.prepare(`INSERT INTO users (username, name, role, password_hash, must_change_password) VALUES (?, ?, 'admin', ?, 1)`)
        .run(a.username, a.name, hashPassword('Admin@123'));
      console.log(`Created admin ${a.username} (password: Admin@123 — must change at first login)`);
    } else if (u.role !== 'admin' || !u.active) {
      db.prepare(`UPDATE users SET role='admin', section=NULL, department=NULL, active=1 WHERE id=?`).run(u.id);
    }
  }
  // Any other admin account is switched off and signed out.
  for (const u of db.prepare(`SELECT * FROM users WHERE role='admin'`).all()) {
    if (!isAllowedAdmin(u)) {
      db.prepare(`UPDATE users SET active=0 WHERE id=?`).run(u.id);
      db.prepare(`DELETE FROM sessions WHERE user_id=?`).run(u.id);
      console.log(`Disabled unapproved admin account: ${u.username}`);
    }
  }
}

// One-time role changes asked for by the owners. Each runs once: after that an admin
// can still change the person from People as normal. If the person has no account yet,
// it waits and applies as soon as they sign up or are added.
const PRESET_ROLES = [
  { key: 'preset_yashwant_dm', match: 'yashwant', role: 'manager', section: 'Office', department: 'Digital Marketing' },
];
function applyDepartmentRenames() {
  for (const [from, to] of Object.entries(RENAMED_DEPARTMENTS)) {
    const key = `renamed_${from}_${to}`;
    if (db.prepare(`SELECT 1 FROM settings WHERE key = ?`).get(key)) continue;
    db.prepare(`UPDATE users SET department=? WHERE department=? AND section != ?`).run(to, from, REGION_SECTION);
    db.prepare(`UPDATE tasks SET department=? WHERE department=? AND section != ?`).run(to, from, REGION_SECTION);
    db.prepare(`UPDATE requests SET to_department=? WHERE to_department=? AND to_section != ?`).run(to, from, REGION_SECTION);
    db.prepare(`INSERT INTO settings (key, value) VALUES (?, '1')`).run(key);
  }
}
function applyPresetRoles() {
  for (const p of PRESET_ROLES) {
    if (db.prepare(`SELECT 1 FROM settings WHERE key = ?`).get(p.key)) continue;
    const found = db.prepare(`SELECT * FROM users WHERE role != 'admin'
      AND (lower(name) LIKE ? OR lower(username) LIKE ?)`).all(`%${p.match}%`, `${p.match}%`);
    if (found.length !== 1) continue;           // not there yet (or unclear which one)
    db.prepare(`UPDATE users SET role=?, section=?, department=?, approved=1, active=1 WHERE id=?`)
      .run(p.role, p.section, p.department, found[0].id);
    db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?)`).run(p.key, String(found[0].id));
    console.log(`Made ${found[0].username} ${p.role} of ${p.department}`);
  }
}

// ---- where shared task files live: a folder next to the database, or Netlify Blobs (set by the function).
let fileStore = null;
function folderStore(dir) {
  const full = (key) => path.join(dir, key.replace(/[^a-z0-9/_-]/gi, '_'));
  return {
    async put(key, buf) { await fs.promises.mkdir(path.dirname(full(key)), { recursive: true }); await fs.promises.writeFile(full(key), buf); },
    async get(key) { try { return await fs.promises.readFile(full(key)); } catch { return null; } },
    async del(key) { await fs.promises.rm(full(key), { force: true }); },
  };
}
const setFileStore = (store) => { fileStore = store; };

// Open (or create) the database file and bring it up to date.
// wal: true for the normal server; false on Netlify so the whole database is one file.
function openDatabase(file, { wal = true, dataDir = null } = {}) {
  if (db) { try { db.close(); } catch { /* ignore */ } }
  db = new DatabaseSync(file);
  db.exec(`PRAGMA foreign_keys = ON; PRAGMA journal_mode = ${wal ? 'WAL' : 'DELETE'}; PRAGMA busy_timeout = 3000;`);
  setupSchema();
  migrateTasks();
  setupMoreTables();
  ensureAdmins();
  sec.useDatabase(() => db);
  logins.initKey(db, dataDir);
  if (dataDir && !fileStore) fileStore = folderStore(path.join(dataDir, 'files'));
  return db;
}
const changeCount = () => db.prepare('SELECT total_changes() AS n').get().n;

// ---------------------------------------------------------------- helpers
function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, sec.securityHeaders({
    'Content-Type': typeof body === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  }));
  res.end(data);
}
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

function readBody(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new HttpError(413, limit > 1e6 ? 'This file is too big. Files can be up to 4 MB.' : 'Request too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new HttpError(400, 'Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function str(v, field, { required = true, max = 200 } = {}) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) fail(400, `${field} is required`);
  if (s.length > max) fail(400, `${field} is too long (max ${max} characters)`);
  return s;
}
function oneOf(v, list, field) {
  if (!list.includes(v)) fail(400, `Invalid ${field}`);
  return v;
}
function validDate(v) {
  if (v === null || v === undefined || v === '') return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) fail(400, 'Invalid due date');
  return v;
}
const WEAK_PASSWORDS = new Set(['admin@123', 'password', 'password1', 'password@123', '12345678', '123456789', 'qwerty123', 'thermodrain', 'thermodrain1', 'thermodrain@123', 'welcome@123']);
function validPassword(p) {
  if (typeof p !== 'string' || p.length < 8) fail(400, 'Password must be at least 8 characters');
  if (p.length > 200) fail(400, 'Password is too long');
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) fail(400, 'Password must have at least one letter and one number');
  if (WEAK_PASSWORDS.has(p.toLowerCase())) fail(400, 'That password is too easy to guess. Please choose another.');
  return p;
}
function validUsername(v) {
  const username = str(v, 'Email', { max: 80 }).toLowerCase();
  if (!isCompanyEmail(username)) fail(400, `Please use a company email ending in @${COMPANY_DOMAIN}`);
  return username;
}
// Login rules for everyone who is not one of the three admins.
function loginBlock(u, req) {
  if (isAllowedAdmin(u)) return null;
  if (!isCompanyEmail(u.username)) return `Only @${COMPANY_DOMAIN} emails can log in. Please ask an admin to update your login email.`;
  if (sec.isMobileRequest(req)) return 'Please log in from a computer. Phone login is only for admins.';
  return null;
}
function notify(userIds, kind, body, refId = null) {
  const ins = db.prepare(`INSERT INTO notifications (user_id, kind, body, ref_id) VALUES (?,?,?,?)`);
  for (const id of new Set(userIds)) ins.run(id, kind, body.slice(0, 300), refId);
}
const activeAdminIds = () => db.prepare(`SELECT * FROM users WHERE role='admin' AND active=1`).all().filter(isAllowedAdmin).map((u) => u.id);
function describeDevice(ua) {
  ua = String(ua || '');
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'a browser';
  const os = /Windows/.test(ua) ? 'Windows' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'unknown system';
  return `${browser} on ${os}`;
}
// Tell the admins when someone logs in for the first time, or from a computer/phone not seen before.
function noteLogin(u, req, ip) {
  const what = describeDevice(req.headers['user-agent']);
  const device = crypto.createHash('sha256').update(`${ip}|${what}`).digest('hex').slice(0, 32);
  const known = db.prepare(`SELECT 1 FROM login_devices WHERE user_id=? AND device=?`).get(u.id, device);
  if (known) { db.prepare(`UPDATE login_devices SET last_seen=datetime('now') WHERE user_id=? AND device=?`).run(u.id, device); return; }
  const first = !db.prepare(`SELECT 1 FROM login_devices WHERE user_id=?`).get(u.id);
  db.prepare(`INSERT INTO login_devices (user_id, device) VALUES (?,?)`).run(u.id, device);
  const who = `${u.name} (${u.role === 'admin' ? 'Admin' : `${u.role === 'manager' ? 'Manager' : 'Employee'} · ${u.section} · ${u.department}`})`;
  const body = first ? `${who} logged in for the first time — ${what}, IP ${ip}` : `${who} logged in from a new device — ${what}, IP ${ip}`;
  notify(activeAdminIds().filter((id) => id !== u.id), 'login', body, u.id);
  sec.logEvent(first ? 'first_login' : 'new_device_login', { ip, username: u.username, device: what });
}
const syncSheet = () => logins.scheduleSync(db, isAllowedAdmin, sec.logEvent);
const sessionCookie = (token, maxAge) =>
  `tt_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${sec.isHttps() ? '; Secure' : ''}`;

const publicUser = (u) => u && ({
  id: u.id, username: u.username, name: u.name, role: u.role,
  section: u.section, department: u.department,
  active: !!u.active, approved: u.approved !== 0, must_change_password: !!u.must_change_password, created_at: u.created_at,
});

function currentUser(req) {
  const token = parseCookies(req).tt_session;
  if (!token) return null;
  const row = db.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ? AND u.active = 1 AND u.approved = 1`
  ).get(token, Date.now());
  if (!row) return null;
  if (row.role === 'admin' && !isAllowedAdmin(row)) return null;
  if (loginBlock(row, req)) return null;
  return row;
}

const TASK_SELECT = `
  SELECT t.*, a.name AS assignee_name, a.role AS assignee_role,
         b.name AS assigner_name, b.role AS assigner_role, r.name AS router_name,
         (SELECT COUNT(*) FROM task_files f WHERE f.task_id = t.id) AS file_count
  FROM tasks t
  LEFT JOIN users a ON a.id = t.assigned_to
  JOIN users b ON b.id = t.assigned_by
  LEFT JOIN users r ON r.id = t.routed_by`;

function getTask(id) {
  return db.prepare(`${TASK_SELECT} WHERE t.id = ?`).get(id);
}

const inMyDept = (user, task) => task.section === user.section && task.department === user.department;
// Who may see a task. Managers see everything in their own section + department.
function canView(user, task) {
  if (user.role === 'admin') return true;
  if (user.role === 'manager') return task.assigned_by === user.id || task.assigned_to === user.id || inMyDept(user, task);
  return task.assigned_to === user.id;
}
// Who may pick (or change) the person doing a task.
function canAssign(user, task) {
  if (canManage(user, task)) return true;
  return user.role === 'manager' && inMyDept(user, task) && task.assigned_to !== user.id
    && (task.assigned_to === null || task.routed_by === user.id);
}
// Who may edit details / reassign / delete a task: admins, and whoever created it.
function canManage(user, task) {
  if (user.role === 'admin') return true;
  return task.assigned_by === user.id;
}

// Users a given user may assign tasks to.
function assignableUsers(user) {
  if (user.role === 'admin') {
    return db.prepare(`SELECT * FROM users WHERE active=1 AND approved=1 AND role IN ('manager','employee') ORDER BY name`).all();
  }
  if (user.role === 'manager') {
    return db.prepare(
      `SELECT * FROM users WHERE active=1 AND approved=1 AND role='employee' AND section=? AND department=? ORDER BY name`
    ).all(user.section, user.department);
  }
  return [];
}

// ---------------------------------------------------------------- routes
const routes = [];
const route = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '(\\d+)'; }) + '$');
  routes.push({ method, re, keys, handler });
};

function requireUser(ctx, ...roles) {
  if (!ctx.user) fail(401, 'Please log in');
  if (ctx.user.must_change_password && !ctx.allowPasswordChangeOnly) {
    fail(403, 'You must change your password before continuing');
  }
  if (roles.length && !roles.includes(ctx.user.role)) fail(403, 'You do not have permission for this action');
  return ctx.user;
}

route('GET', '/api/meta', () => ({
  sections: SECTIONS, departments: DEPARTMENTS, regions: regionNames(), region_section: REGION_SECTION, statuses: STATUSES, priorities: PRIORITIES, roles: ROLES,
  company_domain: COMPANY_DOMAIN,
}));

// A fixed hash so a login for an unknown user takes as long as a real one.
const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString('hex'));
route('POST', '/api/login', async (ctx) => {
  const username = String(ctx.body.username || '').trim().slice(0, 120);
  const password = String(ctx.body.password || '').slice(0, 200);
  const wait = sec.lockedFor(ctx.ip, username);
  if (wait) {
    sec.logEvent('login_locked', { ip: ctx.ip, username });
    fail(429, `Too many wrong tries. Please wait ${Math.ceil(wait / 60e3)} minute(s) and try again.`);
  }
  const u = db.prepare(`SELECT * FROM users WHERE username = ?`).get(username);
  const ok = verifyPassword(password, u ? u.password_hash : DUMMY_HASH);
  if (!u || !ok) {
    sec.recordFail(ctx.ip, username);
    sec.logEvent('login_failed', { ip: ctx.ip, username });
    fail(401, 'Invalid username or password');
  }
  if (!u.approved) fail(403, 'Your account is waiting for an admin to approve it. Please try again later.');
  if (!u.active) fail(403, 'This account is switched off. Please contact an admin.');
  if (u.role === 'admin' && !isAllowedAdmin(u)) fail(403, 'This account is not allowed to log in as admin.');
  const blocked = loginBlock(u, ctx.req);
  if (blocked) {
    sec.logEvent('login_blocked', { ip: ctx.ip, username, reason: blocked });
    fail(403, blocked);
  }
  sec.clearFails(username);
  sec.logEvent('login_ok', { ip: ctx.ip, username: u.username });
  noteLogin(u, ctx.req, ctx.ip);
  syncSheet();
  db.prepare(`DELETE FROM sessions WHERE expires_at <= ?`).run(Date.now());
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare(`INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`)
    .run(token, u.id, Date.now() + SESSION_HOURS * 3600e3);
  ctx.setCookie = sessionCookie(token, SESSION_HOURS * 3600);
  return { user: publicUser(u) };
});

// Anyone with a company email can ask for an account. It stays locked until an admin approves it.
route('POST', '/api/signup', (ctx) => {
  const b = ctx.body;
  const recent = db.prepare(`SELECT COUNT(*) AS n FROM security_events WHERE event='signup' AND time > ? AND details LIKE ?`)
    .get(new Date(Date.now() - 3600e3).toISOString(), `%"ip":${JSON.stringify(ctx.ip)}%`).n;
  if (recent >= 5) fail(429, 'Too many new accounts from this network. Please try again in an hour.');
  const name = str(b.name, 'Name', { max: 80 });
  const username = validUsername(b.username);
  const section = oneOf(b.section, SECTIONS, 'section');
  const department = validUnit(section, b.department);
  const pw = validPassword(b.password);
  if (b.confirm_password !== undefined && b.confirm_password !== pw) fail(400, 'The two passwords do not match');
  if (ADMIN_EMAILS.has(username)) fail(409, 'This email already has an account. Please log in.');
  if (db.prepare(`SELECT 1 FROM users WHERE username=?`).get(username)) fail(409, 'This email already has an account. Please log in, or ask an admin to reset your password.');
  const r = db.prepare(
    `INSERT INTO users (username, name, role, section, department, password_hash, must_change_password, approved) VALUES (?,?,'employee',?,?,?,0,0)`
  ).run(username, name, section, department, hashPassword(pw));
  notify(activeAdminIds(), 'signup', `${name} (${username}, ${section} · ${department}) created an account and is waiting for your approval`, Number(r.lastInsertRowid));
  sec.logEvent('signup', { ip: ctx.ip, username });
  syncSheet();
  return { ok: true };
});

route('POST', '/api/logout', (ctx) => {
  const token = parseCookies(ctx.req).tt_session;
  if (token) db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
  ctx.setCookie = sessionCookie('', 0);
  return { ok: true };
});

route('GET', '/api/me', (ctx) => {
  if (!ctx.user) fail(401, 'Please log in');
  return { user: publicUser(ctx.user) };
});

route('POST', '/api/me/password', (ctx) => {
  ctx.allowPasswordChangeOnly = true;
  const user = requireUser(ctx);
  if (!verifyPassword(String(ctx.body.current_password || ''), user.password_hash)) fail(400, 'Current password is incorrect');
  const pw = validPassword(ctx.body.new_password);
  if (pw === ctx.body.current_password) fail(400, 'New password must be different');
  db.prepare(`UPDATE users SET password_hash=?, must_change_password=0, temp_password_enc=NULL WHERE id=?`).run(hashPassword(pw), user.id);
  syncSheet();
  // Sign out every other device that was using the old password.
  db.prepare(`DELETE FROM sessions WHERE user_id=? AND token != ?`).run(user.id, parseCookies(ctx.req).tt_session || '');
  sec.logEvent('password_changed', { ip: ctx.ip, username: user.username });
  return { ok: true };
});

// ---- Marketing regions (admins add, rename and remove them)
const regionUse = (name) => ({
  people: db.prepare(`SELECT COUNT(*) AS n FROM users WHERE section=? AND department=?`).get(REGION_SECTION, name).n,
  tasks: db.prepare(`SELECT COUNT(*) AS n FROM tasks WHERE section=? AND department=?`).get(REGION_SECTION, name).n,
  requests: db.prepare(`SELECT COUNT(*) AS n FROM requests WHERE to_section=? AND to_department=?`).get(REGION_SECTION, name).n,
});
function regionName(v) {
  const name = str(v, 'Region name', { max: 40 }).replace(/\s+/g, ' ');
  if (DEPARTMENTS.some((d) => d.toLowerCase() === name.toLowerCase())) fail(400, `"${name}" is already a department name. Please choose another region name.`);
  return name;
}
route('GET', '/api/regions', (ctx) => {
  requireUser(ctx, 'admin');
  return db.prepare(`SELECT id, name FROM regions ORDER BY name COLLATE NOCASE`).all().map((r) => ({ ...r, ...regionUse(r.name) }));
});
route('POST', '/api/regions', (ctx) => {
  requireUser(ctx, 'admin');
  const name = regionName(ctx.body.name);
  if (db.prepare(`SELECT 1 FROM regions WHERE name=?`).get(name)) fail(409, `There is already a region called "${name}"`);
  const r = db.prepare(`INSERT INTO regions (name) VALUES (?)`).run(name);
  return { id: Number(r.lastInsertRowid), name };
});
route('PUT', '/api/regions/:id', (ctx) => {
  requireUser(ctx, 'admin');
  const reg = db.prepare(`SELECT * FROM regions WHERE id=?`).get(ctx.params.id);
  if (!reg) fail(404, 'Region not found');
  const name = regionName(ctx.body.name);
  if (db.prepare(`SELECT 1 FROM regions WHERE name=? AND id!=?`).get(name, reg.id)) fail(409, `There is already a region called "${name}"`);
  db.prepare(`UPDATE regions SET name=? WHERE id=?`).run(name, reg.id);
  // Everyone and everything in the region moves with the new name.
  db.prepare(`UPDATE users SET department=? WHERE section=? AND department=?`).run(name, REGION_SECTION, reg.name);
  db.prepare(`UPDATE tasks SET department=? WHERE section=? AND department=?`).run(name, REGION_SECTION, reg.name);
  db.prepare(`UPDATE requests SET to_department=? WHERE to_section=? AND to_department=?`).run(name, REGION_SECTION, reg.name);
  syncSheet();
  return { id: reg.id, name };
});
route('DELETE', '/api/regions/:id', (ctx) => {
  requireUser(ctx, 'admin');
  const reg = db.prepare(`SELECT * FROM regions WHERE id=?`).get(ctx.params.id);
  if (!reg) fail(404, 'Region not found');
  const u = regionUse(reg.name);
  if (u.people || u.tasks || u.requests) {
    const parts = [u.people && `${u.people} ${u.people === 1 ? 'person' : 'people'}`, u.tasks && `${u.tasks} ${u.tasks === 1 ? 'task' : 'tasks'}`, u.requests && `${u.requests} ${u.requests === 1 ? 'request' : 'requests'}`].filter(Boolean);
    fail(409, `${reg.name} still has ${parts.join(' and ')}. Move them to another region first, or rename the region instead.`);
  }
  db.prepare(`DELETE FROM regions WHERE id=?`).run(reg.id);
  return { ok: true };
});

// ---- users (admin manages everyone; manager can see own team)
route('GET', '/api/users', (ctx) => {
  const user = requireUser(ctx, 'admin', 'manager');
  if (user.role === 'admin') {
    return db.prepare(`SELECT * FROM users ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'manager' THEN 1 ELSE 2 END, name`).all().map(publicUser);
  }
  return db.prepare(
    `SELECT * FROM users WHERE role='employee' AND approved=1 AND section=? AND department=? ORDER BY name`
  ).all(user.section, user.department).map(publicUser);
});

route('GET', '/api/assignable', (ctx) => {
  const user = requireUser(ctx, 'admin', 'manager');
  return assignableUsers(user).map(publicUser);
});

route('POST', '/api/users', (ctx) => {
  requireUser(ctx, 'admin');
  const b = ctx.body;
  const role = oneOf(b.role, ROLES, 'role');
  if (role === 'admin') fail(400, 'Admin access is only for Miten, Atul and Dhruv. Choose Manager or Employee.');
  const username = validUsername(b.username);
  const name = str(b.name, 'Name', { max: 80 });
  const section = oneOf(b.section, SECTIONS, 'section');
  const department = validUnit(section, b.department);
  const pw = validPassword(b.password);
  if (db.prepare(`SELECT 1 FROM users WHERE username=?`).get(username)) fail(409, 'Someone already uses this email');
  const r = db.prepare(
    `INSERT INTO users (username, name, role, section, department, password_hash, must_change_password, temp_password_enc) VALUES (?,?,?,?,?,?,1,?)`
  ).run(username, name, role, section, department, hashPassword(pw), logins.encrypt(pw));
  syncSheet();
  return publicUser(db.prepare(`SELECT * FROM users WHERE id=?`).get(r.lastInsertRowid));
});

route('PUT', '/api/users/:id', (ctx) => {
  const admin = requireUser(ctx, 'admin');
  const target = db.prepare(`SELECT * FROM users WHERE id=?`).get(ctx.params.id);
  if (!target) fail(404, 'User not found');
  const b = ctx.body;
  if (target.role === 'admin') {
    // Admin accounts: only name and password may change; the role stays fixed.
    const name = b.name !== undefined ? str(b.name, 'Name', { max: 80 }) : target.name;
    db.prepare(`UPDATE users SET name=? WHERE id=?`).run(name, target.id);
    if (b.password) {
      if (target.id !== admin.id) fail(403, 'Admins can only reset their own password');
      db.prepare(`UPDATE users SET password_hash=?, temp_password_enc=NULL WHERE id=?`).run(hashPassword(validPassword(b.password)), target.id);
    }
  } else {
    const name = b.name !== undefined ? str(b.name, 'Name', { max: 80 }) : target.name;
    const role = b.role !== undefined ? oneOf(b.role, ['manager', 'employee'], 'role') : target.role;
    const section = b.section !== undefined ? oneOf(b.section, SECTIONS, 'section') : target.section;
    const department = b.department !== undefined || section !== target.section ? validUnit(section, b.department !== undefined ? b.department : target.department) : target.department;
    const active = b.active !== undefined ? (b.active ? 1 : 0) : target.active;
    if (b.approved === true && !target.approved) {
      db.prepare(`UPDATE users SET approved=1 WHERE id=?`).run(target.id);
      sec.logEvent('signup_approved', { ip: ctx.ip, username: target.username, by: admin.username });
    }
    let username = target.username;
    if (b.username !== undefined && String(b.username).trim().toLowerCase() !== target.username.toLowerCase()) {
      username = validUsername(b.username);
      if (db.prepare(`SELECT 1 FROM users WHERE username=? AND id!=?`).get(username, target.id)) fail(409, 'Someone already uses this email');
      db.prepare(`DELETE FROM sessions WHERE user_id=?`).run(target.id);
    }
    db.prepare(`UPDATE users SET username=?, name=?, role=?, section=?, department=?, active=? WHERE id=?`)
      .run(username, name, role, section, department, active, target.id);
    if (b.password) {
      const npw = validPassword(b.password);
      db.prepare(`UPDATE users SET password_hash=?, must_change_password=1, temp_password_enc=? WHERE id=?`)
        .run(hashPassword(npw), logins.encrypt(npw), target.id);
      db.prepare(`DELETE FROM sessions WHERE user_id=?`).run(target.id);
    }
    if (!active) db.prepare(`DELETE FROM sessions WHERE user_id=?`).run(target.id);
  }
  syncSheet();
  return publicUser(db.prepare(`SELECT * FROM users WHERE id=?`).get(target.id));
});

// Turn down an account someone created themselves (only while it is still waiting for approval).
route('DELETE', '/api/users/:id', (ctx) => {
  const admin = requireUser(ctx, 'admin');
  const target = db.prepare(`SELECT * FROM users WHERE id=?`).get(ctx.params.id);
  if (!target) fail(404, 'User not found');
  if (target.approved) fail(400, 'Only accounts waiting for approval can be removed. Switch this account off instead.');
  db.prepare(`DELETE FROM users WHERE id=?`).run(target.id);
  sec.logEvent('signup_rejected', { ip: ctx.ip, username: target.username, by: admin.username });
  syncSheet();
  return { ok: true };
});

// ---- tasks
route('GET', '/api/tasks', (ctx) => {
  const user = requireUser(ctx);
  const q = ctx.query;
  const where = [];
  const args = [];
  if (user.role === 'manager') {
    where.push('(t.assigned_by = ? OR t.assigned_to = ? OR (t.section = ? AND t.department = ?))');
    args.push(user.id, user.id, user.section, user.department);
  }
  if (user.role === 'employee') { where.push('t.assigned_to = ?'); args.push(user.id); }
  if (q.get('section') && SECTIONS.includes(q.get('section'))) { where.push('t.section = ?'); args.push(q.get('section')); }
  if (q.get('department') && q.get('department').length <= 60) { where.push('t.department = ?'); args.push(q.get('department')); }
  if (q.get('status') && STATUSES.includes(q.get('status'))) { where.push('t.status = ?'); args.push(q.get('status')); }
  if (q.get('priority') && PRIORITIES.includes(q.get('priority'))) { where.push('t.priority = ?'); args.push(q.get('priority')); }
  if (q.get('unassigned') === '1') where.push('t.assigned_to IS NULL');
  if (/^\d+$/.test(q.get('assigned_to') || '')) { where.push('t.assigned_to = ?'); args.push(Number(q.get('assigned_to'))); }
  if (q.get('overdue') === '1') { where.push(`t.status != 'Completed' AND t.due_date IS NOT NULL AND t.due_date < date('now','localtime')`); }
  if (q.get('search')) { where.push('(t.title LIKE ? OR t.description LIKE ?)'); const s = `%${q.get('search').slice(0, 100)}%`; args.push(s, s); }
  const sql = `${TASK_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY CASE t.status WHEN 'Completed' THEN 1 ELSE 0 END,
             CASE t.priority WHEN 'Urgent' THEN 0 WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END,
             COALESCE(t.due_date, '9999-12-31'), t.id DESC`;
  return db.prepare(sql).all(...args);
});

route('GET', '/api/tasks/:id', (ctx) => {
  const user = requireUser(ctx);
  const task = getTask(ctx.params.id);
  if (!task || !canView(user, task)) fail(404, 'Task not found');
  const comments = db.prepare(
    `SELECT c.id, c.body, c.created_at, u.name AS user_name, u.role AS user_role
     FROM comments c JOIN users u ON u.id = c.user_id WHERE c.task_id=? ORDER BY c.id`
  ).all(task.id);
  return { ...task, comments, files: taskFiles(task.id, user, task), can_manage: canManage(user, task), can_assign: canAssign(user, task) };
});

function assigneeFor(user, id) {
  // Managers and employees may always put a task on their own list.
  if (user.role !== 'admin' && Number(id) === user.id) return user;
  const target = assignableUsers(user).find((u) => u.id === Number(id));
  if (!target) fail(400, user.role === 'manager'
    ? 'Managers can only assign tasks to employees in their own section and department'
    : 'Please choose a valid, active manager or employee');
  return target;
}

route('POST', '/api/tasks', (ctx) => {
  const user = requireUser(ctx);
  const b = ctx.body;
  if (user.role === 'employee') b.assigned_to = user.id;   // employees create tasks for themselves
  let assignee;
  if (b.to_department) {
    // Admin gives the task to a department; its manager picks the person.
    if (user.role !== 'admin') fail(403, 'Only admins can give tasks to a whole department');
    const s1 = oneOf(b.section, SECTIONS, 'section');
    assignee = { id: null, section: s1, department: validUnit(s1, b.department) };
  } else {
    assignee = assigneeFor(user, b.assigned_to);
  }
  const title = str(b.title, 'Title', { max: 150 });
  const description = str(b.description, 'Description', { required: false, max: 4000 });
  const priority = oneOf(b.priority || 'Medium', PRIORITIES, 'priority');
  const due = validDate(b.due_date);
  const r = db.prepare(
    `INSERT INTO tasks (title, description, section, department, assigned_to, assigned_by, priority, due_date)
     VALUES (?,?,?,?,?,?,?,?)`
  ).run(title, description, assignee.section, assignee.department, assignee.id, user.id, priority, due);
  return getTask(r.lastInsertRowid);
});

route('PUT', '/api/tasks/:id', (ctx) => {
  const user = requireUser(ctx);
  const task = getTask(ctx.params.id);
  if (!task || !canView(user, task)) fail(404, 'Task not found');
  const b = ctx.body;
  const manage = canManage(user, task);
  const assign = canAssign(user, task);
  const detailKeys = ['title', 'description', 'priority', 'due_date', 'to_department'];
  if (!manage && detailKeys.some((k) => b[k] !== undefined)) fail(403, 'You can only update the status of this task');
  if (!assign && b.assigned_to !== undefined) fail(403, 'You can only update the status of this task');

  let { title, description, priority, due_date, assigned_to, section, department, status } = task;
  let routedBy = task.routed_by;
  let assignNote = null;
  if (b.title !== undefined) title = str(b.title, 'Title', { max: 150 });
  if (b.description !== undefined) description = str(b.description, 'Description', { required: false, max: 4000 });
  if (b.priority !== undefined) priority = oneOf(b.priority, PRIORITIES, 'priority');
  if (b.due_date !== undefined) due_date = validDate(b.due_date);
  if (b.to_department && user.role === 'admin') {
    const s2 = oneOf(b.section, SECTIONS, 'section');
    const d2 = validUnit(s2, b.department);
    if (assigned_to !== null || s2 !== section || d2 !== department) assignNote = `Given to the ${s2} · ${d2} department`;
    assigned_to = null; routedBy = null; section = s2; department = d2;
  } else if (b.assigned_to !== undefined && Number(b.assigned_to) !== task.assigned_to) {
    const a = assigneeFor(user, b.assigned_to);
    if (!manage && (a.section !== task.section || a.department !== task.department)) fail(400, 'Please choose someone from this department');
    assigned_to = a.id; section = a.section; department = a.department;
    routedBy = user.role === 'manager' && user.id !== task.assigned_by ? user.id : null;
    assignNote = `Assigned to ${a.name}`;
  }
  if (b.status !== undefined) status = oneOf(b.status, STATUSES, 'status');
  const completedAt = status === 'Completed' ? (task.completed_at || new Date().toISOString().slice(0, 19).replace('T', ' ')) : null;
  // A new due date (or finishing the task) clears the "pending too long" flag, so it can be flagged again later.
  const flaggedAt = status === 'Completed' || due_date !== task.due_date ? null : task.flagged_at;
  db.prepare(
    `UPDATE tasks SET title=?, description=?, priority=?, due_date=?, assigned_to=?, routed_by=?, section=?, department=?,
       status=?, completed_at=?, flagged_at=?, updated_at=datetime('now') WHERE id=?`
  ).run(title, description, priority, due_date, assigned_to, routedBy, section, department, status, completedAt, flaggedAt, task.id);
  if (assignNote) db.prepare(`INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)`).run(task.id, user.id, assignNote);
  if (b.status !== undefined && b.status !== task.status) {
    db.prepare(`INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)`)
      .run(task.id, user.id, `Status changed: ${task.status} → ${status}`);
  }
  return getTask(task.id);
});

route('DELETE', '/api/tasks/:id', async (ctx) => {
  const user = requireUser(ctx);
  const task = getTask(ctx.params.id);
  if (!task || !canView(user, task)) fail(404, 'Task not found');
  if (!canManage(user, task)) fail(403, 'You can only delete tasks you created');
  const keys = db.prepare(`SELECT DISTINCT key FROM task_files WHERE task_id=?`).all(task.id).map((r) => r.key);
  db.prepare(`DELETE FROM tasks WHERE id=?`).run(task.id);
  for (const k of keys) await dropFileIfUnused(k);
  return { ok: true };
});

route('POST', '/api/tasks/:id/comments', (ctx) => {
  const user = requireUser(ctx);
  const task = getTask(ctx.params.id);
  if (!task || !canView(user, task)) fail(404, 'Task not found');
  const body = str(ctx.body.body, 'Comment', { max: 2000 });
  db.prepare(`INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)`).run(task.id, user.id, body);
  db.prepare(`UPDATE tasks SET updated_at=datetime('now') WHERE id=?`).run(task.id);
  return { ok: true };
});

// ---- files shared on a task: anyone who can see the task can add and download them.
const MAX_FILE = 4 * 1024 * 1024;           // Netlify takes up to 6 MB per request; base64 adds a third
const MAX_FILES_PER_TASK = 25;
// Shown in the browser only as a download; these types keep their real type, everything else is plain bytes.
const SAFE_TYPES = new Set(['application/pdf', 'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'text/plain', 'text/csv',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/zip']);
function cleanFileName(v) {
  const name = String(v || '').split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (!name || name === '.' || name === '..') fail(400, 'The file needs a name');
  return name;
}
const canRemoveFile = (user, f, task) => user.role === 'admin' || f.uploaded_by === user.id || canManage(user, task);
function taskFiles(taskId, user, task) {
  return db.prepare(`SELECT f.id, f.name, f.type, f.size, f.created_at, f.uploaded_by, u.name AS uploaded_by_name
    FROM task_files f JOIN users u ON u.id = f.uploaded_by WHERE f.task_id=? ORDER BY f.id`).all(taskId)
    .map((f) => ({ ...f, can_remove: canRemoveFile(user, f, task) }));
}
async function dropFileIfUnused(key) {
  if (db.prepare(`SELECT 1 FROM task_files WHERE key=?`).get(key)) return;
  try { if (fileStore) await fileStore.del(key); } catch (e) { console.error('file delete failed', e.message); }
}
route('POST', '/api/tasks/:id/files', async (ctx) => {
  const user = requireUser(ctx);
  const task = getTask(ctx.params.id);
  if (!task || !canView(user, task)) fail(404, 'Task not found');
  if (!fileStore) fail(500, 'File sharing is not set up on this server');
  const name = cleanFileName(ctx.body.name);
  const data = typeof ctx.body.data === 'string' ? ctx.body.data.replace(/^data:[^,]*,/, '') : '';
  if (!data || !/^[A-Za-z0-9+/=\s]+$/.test(data)) fail(400, 'Please choose a file');
  const buf = Buffer.from(data, 'base64');
  if (!buf.length) fail(400, 'This file is empty');
  if (buf.length > MAX_FILE) fail(413, `“${name}” is too big. Files can be up to ${MAX_FILE / 1024 / 1024} MB.`);
  if (db.prepare(`SELECT COUNT(*) AS n FROM task_files WHERE task_id=?`).get(task.id).n >= MAX_FILES_PER_TASK) fail(400, `A task can have up to ${MAX_FILES_PER_TASK} files. Remove one first.`);
  const type = SAFE_TYPES.has(String(ctx.body.type)) ? String(ctx.body.type) : 'application/octet-stream';
  // Same file on the same task gets the same key, so a retried save never leaves a stray copy behind.
  const key = `task-${task.id}/${crypto.createHash('sha256').update(buf).digest('hex')}`;
  await fileStore.put(key, buf);
  const r = db.prepare(`INSERT INTO task_files (task_id, name, type, size, key, uploaded_by) VALUES (?,?,?,?,?,?)`)
    .run(task.id, name, type, buf.length, key, user.id);
  db.prepare(`INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)`).run(task.id, user.id, `📎 Shared a file: ${name}`);
  db.prepare(`UPDATE tasks SET updated_at=datetime('now') WHERE id=?`).run(task.id);
  // Let the others on the task know.
  const others = [task.assigned_to, task.assigned_by].filter((id) => id && id !== user.id);
  if (others.length) notify([...new Set(others)], 'file', `${user.name} shared “${name}” on task #${task.id}: ${task.title}`, task.id);
  return { id: Number(r.lastInsertRowid), name, size: buf.length };
});
route('GET', '/api/files/:id', async (ctx) => {
  const user = requireUser(ctx);
  const f = db.prepare(`SELECT * FROM task_files WHERE id=?`).get(ctx.params.id);
  const task = f && getTask(f.task_id);
  if (!f || !task || !canView(user, task)) fail(404, 'File not found');
  const buf = fileStore ? await fileStore.get(f.key) : null;
  if (!buf) fail(404, 'This file is no longer available');
  return { file: { type: f.type, buffer: Buffer.from(buf), filename: f.name } };
});
route('DELETE', '/api/files/:id', async (ctx) => {
  const user = requireUser(ctx);
  const f = db.prepare(`SELECT * FROM task_files WHERE id=?`).get(ctx.params.id);
  const task = f && getTask(f.task_id);
  if (!f || !task || !canView(user, task)) fail(404, 'File not found');
  if (!canRemoveFile(user, f, task)) fail(403, 'Only the person who shared this file, the task creator or an admin can remove it');
  db.prepare(`DELETE FROM task_files WHERE id=?`).run(f.id);
  db.prepare(`INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)`).run(task.id, user.id, `Removed the file: ${f.name}`);
  await dropFileIfUnused(f.key);
  return { ok: true };
});

// ---- broadcasts: the admins and HR send them to everybody, or to the Office, Factory or Marketing section.
// The admins always get them; a section's broadcast reaches only the people in that section.
const AUDIENCES = ['All', ...SECTIONS];
const BROADCAST_SELECT = `SELECT b.id, b.body, b.audience, b.created_at, b.created_by, u.name AS sender_name
  FROM broadcasts b JOIN users u ON u.id = b.created_by`;
route('GET', '/api/broadcasts', (ctx) => {
  const user = requireUser(ctx);
  if (isAllowedAdmin(user)) return db.prepare(`${BROADCAST_SELECT} ORDER BY b.id DESC LIMIT 30`).all();
  return db.prepare(`${BROADCAST_SELECT} WHERE b.audience='All' OR b.audience=? OR b.created_by=? ORDER BY b.id DESC LIMIT 30`)
    .all(user.section || '', user.id);
});
// Who can send a broadcast: the admins and the HR department.
const canBroadcast = (u) => isAllowedAdmin(u) || (u.role !== 'admin' && u.department === 'HR' && !!u.active);
route('POST', '/api/broadcasts', (ctx) => {
  const user = requireUser(ctx);
  if (!canBroadcast(user)) fail(403, 'Only the admins and HR can send a broadcast');
  const body = str(ctx.body.body, 'Message', { max: 2000 });
  const audience = ctx.body.audience === undefined ? 'All' : oneOf(ctx.body.audience, AUDIENCES, 'audience');
  const r = db.prepare(`INSERT INTO broadcasts (body, created_by, audience) VALUES (?,?,?)`).run(body, user.id, audience);
  const id = Number(r.lastInsertRowid);
  const everyone = (audience === 'All'
    ? db.prepare(`SELECT id FROM users WHERE active=1 AND approved=1 AND id != ?`).all(user.id)
    : db.prepare(`SELECT id FROM users WHERE active=1 AND approved=1 AND id != ? AND (section=? OR role='admin')`).all(user.id, audience)
  ).map((x) => x.id);
  notify(everyone, 'broadcast', `📢 ${user.name}${audience === 'All' ? '' : ` (to ${audience})`}: ${body}`, id);
  return { ...db.prepare(`${BROADCAST_SELECT} WHERE b.id=?`).get(id), sent_to: everyone.length };
});
route('DELETE', '/api/broadcasts/:id', (ctx) => {
  const user = requireUser(ctx);
  const b = db.prepare(`SELECT id, created_by FROM broadcasts WHERE id=?`).get(ctx.params.id);
  if (!b) fail(404, 'Broadcast not found');
  // admins can remove any broadcast; HR can remove their own
  if (!isAllowedAdmin(user) && !(canBroadcast(user) && b.created_by === user.id)) fail(403, 'You can only remove your own broadcasts');
  db.prepare(`DELETE FROM notifications WHERE kind='broadcast' AND ref_id=?`).run(b.id);
  db.prepare(`DELETE FROM broadcasts WHERE id=?`).run(b.id);
  return { ok: true };
});

// ---- notifications
route('GET', '/api/notifications', (ctx) => {
  const user = requireUser(ctx);
  const items = db.prepare(`SELECT id, kind, body, ref_id, read_at, created_at FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 40`).all(user.id);
  const { n } = db.prepare(`SELECT COUNT(*) AS n FROM notifications WHERE user_id=? AND read_at IS NULL`).get(user.id);
  return { unread: n, items, rev: currentRev() };
});
route('POST', '/api/notifications/read', (ctx) => {
  const user = requireUser(ctx);
  if (/^\d+$/.test(String(ctx.body.id ?? ''))) {
    db.prepare(`UPDATE notifications SET read_at=datetime('now') WHERE id=? AND user_id=? AND read_at IS NULL`).run(Number(ctx.body.id), user.id);
  } else {
    db.prepare(`UPDATE notifications SET read_at=datetime('now') WHERE user_id=? AND read_at IS NULL`).run(user.id);
  }
  // Keep the table small.
  db.prepare(`DELETE FROM notifications WHERE user_id=? AND id NOT IN (SELECT id FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 200)`).run(user.id, user.id);
  return { ok: true };
});

// ---- requests between departments
// Only the person who raised a request, the managers of the department it was sent to, and the admins can see it.
const REQUEST_SELECT = `
  SELECT r.*, u.name AS from_name, u.role AS from_role, u.section AS from_section, u.department AS from_department,
    (SELECT COUNT(*) FROM request_messages m WHERE m.request_id = r.id) AS message_count,
    (SELECT body FROM request_messages m WHERE m.request_id = r.id ORDER BY m.id DESC LIMIT 1) AS last_message,
    (SELECT x.name FROM request_messages m JOIN users x ON x.id = m.user_id WHERE m.request_id = r.id ORDER BY m.id DESC LIMIT 1) AS last_by
  FROM requests r JOIN users u ON u.id = r.from_user`;
const isRequestManager = (user, r) => user.role === 'manager' && user.section === r.to_section && user.department === r.to_department;
const canSeeRequest = (user, r) => isAllowedAdmin(user) || r.from_user === user.id || isRequestManager(user, r);
const deptManagerIds = (section, department) =>
  db.prepare(`SELECT id FROM users WHERE role='manager' AND active=1 AND section=? AND department=?`).all(section, department).map((x) => x.id);
function getRequest(user, id) {
  const r = db.prepare(`${REQUEST_SELECT} WHERE r.id=?`).get(id);
  if (!r || !canSeeRequest(user, r)) fail(404, 'Request not found');
  return r;
}

route('GET', '/api/requests', (ctx) => {
  const user = requireUser(ctx);
  return db.prepare(`${REQUEST_SELECT}
    WHERE ? = 1 OR r.from_user = ? OR (? = 'manager' AND r.to_section = ? AND r.to_department = ?)
    ORDER BY CASE r.status WHEN 'Open' THEN 0 ELSE 1 END, r.updated_at DESC LIMIT 1000`)
    .all(isAllowedAdmin(user) ? 1 : 0, user.id, user.role, user.section || '', user.department || '')
    .map((r) => ({ ...r, mine: r.from_user === user.id, to_me: isRequestManager(user, r) }));
});
route('GET', '/api/requests/managers', (ctx) => {
  requireUser(ctx);
  return db.prepare(`SELECT name, section, department FROM users WHERE role='manager' AND active=1 ORDER BY name`).all();
});
route('POST', '/api/requests', (ctx) => {
  const user = requireUser(ctx);
  const section = oneOf(ctx.body.section, SECTIONS, 'section');
  const department = validUnit(section, ctx.body.department);
  const title = str(ctx.body.title, 'Subject', { max: 150 });
  const body = str(ctx.body.body, 'Message', { max: 4000 });
  const managers = deptManagerIds(section, department).filter((id) => id !== user.id);
  if (!managers.length) fail(400, `${section} · ${department} has no manager yet, so nobody would see this request. Please ask an admin.`);
  const r = db.prepare(`INSERT INTO requests (from_user, to_section, to_department, title) VALUES (?,?,?,?)`).run(user.id, section, department, title);
  db.prepare(`INSERT INTO request_messages (request_id, user_id, body) VALUES (?,?,?)`).run(r.lastInsertRowid, user.id, body);
  notify(managers, 'request', `New request from ${user.name}: ${title}`, Number(r.lastInsertRowid));
  notify(activeAdminIds().filter((id) => id !== user.id), 'request',
    `New request: ${user.name} → ${department} (${section}): ${title}`, Number(r.lastInsertRowid));
  return getRequest(user, r.lastInsertRowid);
});
route('GET', '/api/requests/:id', (ctx) => {
  const user = requireUser(ctx);
  const r = getRequest(user, ctx.params.id);
  const messages = db.prepare(`SELECT m.id, m.body, m.created_at, m.user_id, u.name AS user_name, u.role AS user_role, u.department AS user_department
    FROM request_messages m JOIN users u ON u.id = m.user_id WHERE m.request_id=? ORDER BY m.id`).all(r.id);
  db.prepare(`UPDATE notifications SET read_at=datetime('now') WHERE user_id=? AND kind='request' AND ref_id=? AND read_at IS NULL`).run(user.id, r.id);
  const managers = db.prepare(`SELECT name FROM users WHERE role='manager' AND active=1 AND section=? AND department=? ORDER BY name`).all(r.to_section, r.to_department).map((x) => x.name);
  return { ...r, messages, managers, mine: r.from_user === user.id, to_me: isRequestManager(user, r) };
});
function requestOthers(user, r) {
  return [r.from_user, ...deptManagerIds(r.to_section, r.to_department)].filter((id) => id !== user.id);
}
route('POST', '/api/requests/:id/messages', (ctx) => {
  const user = requireUser(ctx);
  const r = getRequest(user, ctx.params.id);
  const body = str(ctx.body.body, 'Message', { max: 4000 });
  db.prepare(`INSERT INTO request_messages (request_id, user_id, body) VALUES (?,?,?)`).run(r.id, user.id, body);
  db.prepare(`UPDATE requests SET updated_at=datetime('now') WHERE id=?`).run(r.id);
  notify(requestOthers(user, r), 'request', `${user.name} replied on “${r.title}”`, r.id);
  return { ok: true };
});
route('PUT', '/api/requests/:id', (ctx) => {
  const user = requireUser(ctx);
  const r = getRequest(user, ctx.params.id);
  const status = oneOf(ctx.body.status, ['Open', 'Resolved'], 'status');
  if (status !== r.status) {
    db.prepare(`UPDATE requests SET status=?, updated_at=datetime('now') WHERE id=?`).run(status, r.id);
    db.prepare(`INSERT INTO request_messages (request_id, user_id, body) VALUES (?,?,?)`)
      .run(r.id, user.id, status === 'Resolved' ? 'Marked as resolved' : 'Opened again');
    notify(requestOthers(user, r), 'request', `${user.name} ${status === 'Resolved' ? 'resolved' : 're-opened'} “${r.title}”`, r.id);
  }
  return { ok: true };
});

// ---- admin login list (for Google Sheets)
route('GET', '/api/logins/status', (ctx) => {
  requireUser(ctx, 'admin');
  return logins.syncStatus();
});
route('GET', '/api/logins/export', (ctx) => {
  const admin = requireUser(ctx, 'admin');
  sec.logEvent('login_list_export', { ip: ctx.ip, username: admin.username });
  const day = new Date().toISOString().slice(0, 10);
  return { file: { buffer: logins.xlsx(db, isAllowedAdmin, admin.name), type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', filename: `thermodrain-logins-${day}.xlsx` } };
});
route('POST', '/api/logins/sync', (ctx) => {
  requireUser(ctx, 'admin');
  if (!logins.syncStatus().enabled) fail(400, 'Google Sheet sync is not set up yet. See the README.');
  syncSheet();
  return { ok: true };
});

// ---- progress download (PDF or .xlsx for Google Sheets)
route('GET', '/api/export', (ctx) => {
  const user = requireUser(ctx);
  const r = buildReport(db, user, ctx.query, fail, { SECTIONS, DEPARTMENTS, REGIONS: regionNames(), polish: politeNames });
  sec.logEvent('export', { ip: ctx.ip, username: user.username, scope: ctx.query.get('scope') || '', format: ctx.query.get('format') || 'pdf' });
  return { file: r };
});

// ---------------------------------------------------------------- static files
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };
function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  let file;
  try { file = path.resolve(PUBLIC_DIR, decodeURIComponent(rel)); } catch { return send(res, 400, 'Bad request'); }
  if (!file.startsWith(PUBLIC_DIR + path.sep) || file.includes('\0')) return send(res, 404, 'Not found');
  // Only known file types are ever served.
  const ext = path.extname(file).toLowerCase();
  const serveIndex = () => fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) =>
    e2 ? send(res, 404, 'Not found') : res.writeHead(200, sec.securityHeaders({ 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' })).end(req.method === 'HEAD' ? undefined : html));
  if (ext && !MIME[ext]) return send(res, 404, 'Not found');
  fs.readFile(file, (err, data) => {
    if (err) return ext ? send(res, 404, 'Not found') : serveIndex(); // SPA fallback for page URLs only
    res.writeHead(200, sec.securityHeaders({
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || ext === '.js' || ext === '.css' ? 'no-cache' : 'public, max-age=86400',
    }));
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

// ---------------------------------------------------------------- server
const ALLOWED_METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'DELETE']);
// A counter that goes up whenever tasks, people, requests, regions or files change,
// so open pages know to show the new data straight away without a manual refresh.
// ---- pending too long: a task still not completed more than 3 working days after its due date
// (or after it was created, when it has no due date) is flagged once to its department's managers and the admins.
const STALE_WORKING_DAYS = 3;
const WORK_TZ = process.env.WORK_TIMEZONE || 'Asia/Kolkata';
const WEEKLY_OFF = [0]; // Sunday; working days are Monday to Saturday
const todayInWorkTz = () => new Date().toLocaleDateString('en-CA', { timeZone: WORK_TZ });
function workingDaysBetween(from, to) {
  let n = 0;
  const d = new Date(from + 'T00:00:00Z'), end = new Date(to + 'T00:00:00Z');
  if (isNaN(d) || isNaN(end)) return 0;
  for (d.setUTCDate(d.getUTCDate() + 1); d <= end && n < 400; d.setUTCDate(d.getUTCDate() + 1)) if (!WEEKLY_OFF.includes(d.getUTCDay())) n++;
  return n;
}
function flagStaleTasks(force = false) {
  const now = Date.now();
  const last = Number((db.prepare(`SELECT value FROM settings WHERE key='stale_check'`).get() || { value: 0 }).value);
  if (!force && now - last < 10 * 60 * 1000) return;
  db.prepare(`INSERT INTO settings (key, value) VALUES ('stale_check', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`).run(String(now));
  const today = todayInWorkTz();
  const open = db.prepare(`SELECT t.*, a.name AS assignee_name FROM tasks t LEFT JOIN users a ON a.id = t.assigned_to
    WHERE t.status != 'Completed' AND t.flagged_at IS NULL`).all();
  let flagged = 0;
  for (const t of open) {
    const from = t.due_date || String(t.created_at).slice(0, 10);
    const days = workingDaysBetween(from, today);
    if (days <= STALE_WORKING_DAYS) continue;
    const since = t.due_date ? `past its due date (${t.due_date})` : 'since it was given';
    const who = t.assignee_name ? `with ${t.assignee_name}` : 'still waiting for a person';
    notify([...deptManagerIds(t.section, t.department), ...activeAdminIds()], 'stale',
      `⚑ Task #${t.id} “${t.title}” is pending ${days} working days ${since}, ${who} (${t.section} · ${t.department})`, t.id);
    db.prepare(`UPDATE tasks SET flagged_at=datetime('now') WHERE id=?`).run(t.id);
    flagged++;
  }
  if (flagged) bumpRev();
}

const QUIET_PATHS = new Set(['/api/login', '/api/logout', '/api/me/password', '/api/notifications/read', '/api/logins/sync', '/api/signup']);
const currentRev = () => Number((db.prepare(`SELECT value FROM settings WHERE key='rev'`).get() || { value: 0 }).value);
const bumpRev = () => db.prepare(`INSERT INTO settings (key, value) VALUES ('rev', '1')
  ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + 1`).run();
const isUploadPath = (p) => /^\/api\/tasks\/\d+\/files$/.test(p);
async function handle(req, res) {
  const ip = sec.clientIp(req);
  // ---- firewall
  if (!sec.ipAllowed(ip)) { sec.logEvent('ip_blocked', { ip, url: String(req.url).slice(0, 200) }); return send(res, 403, 'Access denied'); }
  if (sec.rateLimited(ip)) { res.setHeader('Retry-After', '60'); return send(res, 429, { error: 'Too many requests. Please slow down.' }); }
  if (!ALLOWED_METHODS.has(req.method)) return send(res, 405, 'Method not allowed');
  if (String(req.url).length > 2048) return send(res, 414, 'URL too long');

  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch { return send(res, 400, 'Bad request'); }
  if (!url.pathname.startsWith('/api/')) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    return serveStatic(req, res, url.pathname);
  }
  applyPresetRoles();
  applyDepartmentRenames();
  applyAdminNames();
  flagStaleTasks();

  const match = routes.find((r) => r.method === req.method && r.re.test(url.pathname));
  if (!match) return send(res, 404, { error: 'Not found' });
  try {
    if (req.method !== 'GET') {
      // CSRF guard: state-changing calls must be JSON from our own page.
      if (!(req.headers['content-type'] || '').includes('application/json')) fail(415, 'Content-Type must be application/json');
      const origin = req.headers.origin;
      if (origin && origin !== 'null') {
        let host = '';
        try { host = new URL(origin).host; } catch { /* bad origin */ }
        if (host !== req.headers.host) {
          sec.logEvent('origin_blocked', { ip, origin: String(origin).slice(0, 200), path: url.pathname });
          fail(403, 'Request blocked');
        }
      }
    }
    const m = url.pathname.match(match.re);
    const params = {};
    match.keys.forEach((k, i) => { params[k] = Number(m[i + 1]); });
    const ctx = { req, ip, params, query: url.searchParams, user: currentUser(req), body: req.method === 'GET' ? {} : await readBody(req, isUploadPath(url.pathname) ? 6e6 : 1e6) };
    if (ctx.body === null || typeof ctx.body !== 'object' || Array.isArray(ctx.body)) fail(400, 'Invalid request');
    const before = changeCount();
    const result = await match.handler(ctx);
    if (req.method !== 'GET' && !QUIET_PATHS.has(url.pathname) && changeCount() !== before) bumpRev();
    if (result && result.file) {
      const f = result.file;
      res.writeHead(200, sec.securityHeaders({
        'Content-Type': f.type,
        'Content-Length': f.buffer.length,
        'Content-Disposition': `attachment; filename="${f.filename.replace(/[^\w.-]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(f.filename)}`,
        'Cache-Control': 'no-store',
      }));
      return res.end(f.buffer);
    }
    send(res, 200, OWN_RECORD_PATHS.has(url.pathname) ? result : politeNames(result), ctx.setCookie ? { 'Set-Cookie': ctx.setCookie } : {});
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message });
    console.error(err);
    send(res, 500, { error: 'Server error' });
  }
}

module.exports = { openDatabase, handle, changeCount, setFileStore, isUploadPath, closeDatabase: () => { if (db) db.close(); db = null; } };
