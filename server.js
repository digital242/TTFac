'use strict';
// Thermodrain Task Tracker — zero-dependency Node.js server (Node 22+).
// Run: node server.js   (PORT env var optional, defaults to 3000)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const PUBLIC_DIR = path.join(__dirname, 'public');
const SESSION_HOURS = 12;

const SECTIONS = ['Office', 'Factory'];
const DEPARTMENTS = [
  'HR', 'Store', 'Purchase', 'Export', 'Account', 'Finance',
  'Production', 'Marketing', 'Digital Marketing', 'Operation',
];
const ROLES = ['admin', 'manager', 'employee'];
const STATUSES = ['Pending', 'In Progress', 'On Hold', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

// ---------------------------------------------------------------- database
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'tracker.db'));
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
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
  CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
  CREATE INDEX IF NOT EXISTS idx_tasks_assigned_by ON tasks(assigned_by);
`);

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
const ADMIN_ACCOUNTS = [
  { username: 'miten@frpmanholecover.com', name: 'Miten' },
  { username: 'atul@frpmanholecover.com', name: 'Atul' },
  { username: 'dhruv@frpmanholecover.com', name: 'Dhruv' },
];
const ADMIN_EMAILS = new Set(ADMIN_ACCOUNTS.map((a) => a.username.toLowerCase()));
const isAllowedAdmin = (u) => u.role === 'admin' && ADMIN_EMAILS.has(String(u.username).toLowerCase());

(function ensureAdmins() {
  const findUser = db.prepare(`SELECT * FROM users WHERE username = ?`);
  // Older installs used admin1..admin3: hand those accounts (and passwords) over to the named admins.
  ADMIN_ACCOUNTS.forEach((a, i) => {
    const legacy = findUser.get(`admin${i + 1}`);
    if (legacy && legacy.role === 'admin' && !findUser.get(a.username)) {
      db.prepare(`UPDATE users SET username=?, name=? WHERE id=?`).run(a.username, a.name, legacy.id);
    }
  });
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
})();

// ---------------------------------------------------------------- helpers
function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': typeof body === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(data);
}
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 1e6) { reject(new HttpError(413, 'Request too large')); req.destroy(); return; }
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
function validPassword(p) {
  if (typeof p !== 'string' || p.length < 8) fail(400, 'Password must be at least 8 characters');
  if (p.length > 200) fail(400, 'Password is too long');
  return p;
}

const publicUser = (u) => u && ({
  id: u.id, username: u.username, name: u.name, role: u.role,
  section: u.section, department: u.department,
  active: !!u.active, must_change_password: !!u.must_change_password, created_at: u.created_at,
});

function currentUser(req) {
  const token = parseCookies(req).tt_session;
  if (!token) return null;
  const row = db.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ? AND u.active = 1`
  ).get(token, Date.now());
  if (row && row.role === 'admin' && !isAllowedAdmin(row)) return null;
  return row || null;
}

const TASK_SELECT = `
  SELECT t.*, a.name AS assignee_name, a.role AS assignee_role,
         b.name AS assigner_name, b.role AS assigner_role
  FROM tasks t
  JOIN users a ON a.id = t.assigned_to
  JOIN users b ON b.id = t.assigned_by`;

function getTask(id) {
  return db.prepare(`${TASK_SELECT} WHERE t.id = ?`).get(id);
}

// Who may see a task.
function canView(user, task) {
  if (user.role === 'admin') return true;
  if (user.role === 'manager') return task.assigned_by === user.id || task.assigned_to === user.id;
  return task.assigned_to === user.id;
}
// Who may edit details / reassign / delete a task.
function canManage(user, task) {
  if (user.role === 'admin') return true;
  return user.role === 'manager' && task.assigned_by === user.id;
}

// Users a given user may assign tasks to.
function assignableUsers(user) {
  if (user.role === 'admin') {
    return db.prepare(`SELECT * FROM users WHERE active=1 AND role IN ('manager','employee') ORDER BY name`).all();
  }
  if (user.role === 'manager') {
    return db.prepare(
      `SELECT * FROM users WHERE active=1 AND role='employee' AND section=? AND department=? ORDER BY name`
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
  sections: SECTIONS, departments: DEPARTMENTS, statuses: STATUSES, priorities: PRIORITIES, roles: ROLES,
  admin_logins: ADMIN_ACCOUNTS.map((a) => ({ name: a.name, username: a.username })),
}));

route('POST', '/api/login', async (ctx) => {
  const { username, password } = ctx.body;
  const u = db.prepare(`SELECT * FROM users WHERE username = ?`).get(String(username || '').trim());
  if (!u || !verifyPassword(String(password || ''), u.password_hash)) fail(401, 'Invalid username or password');
  if (!u.active) fail(403, 'This account is switched off. Please contact an admin.');
  if (u.role === 'admin' && !isAllowedAdmin(u)) fail(403, 'This account is not allowed to log in as admin.');
  db.prepare(`DELETE FROM sessions WHERE expires_at <= ?`).run(Date.now());
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare(`INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`)
    .run(token, u.id, Date.now() + SESSION_HOURS * 3600e3);
  ctx.setCookie = `tt_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}`;
  return { user: publicUser(u) };
});

route('POST', '/api/logout', (ctx) => {
  const token = parseCookies(ctx.req).tt_session;
  if (token) db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
  ctx.setCookie = 'tt_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0';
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
  db.prepare(`UPDATE users SET password_hash=?, must_change_password=0 WHERE id=?`).run(hashPassword(pw), user.id);
  return { ok: true };
});

// ---- users (admin manages everyone; manager can see own team)
route('GET', '/api/users', (ctx) => {
  const user = requireUser(ctx, 'admin', 'manager');
  if (user.role === 'admin') {
    return db.prepare(`SELECT * FROM users ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'manager' THEN 1 ELSE 2 END, name`).all().map(publicUser);
  }
  return db.prepare(
    `SELECT * FROM users WHERE role='employee' AND section=? AND department=? ORDER BY name`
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
  const username = str(b.username, 'Username', { max: 40 });
  if (!/^[A-Za-z0-9._-]+$/.test(username)) fail(400, 'Username may only contain letters, numbers, dot, dash and underscore');
  const name = str(b.name, 'Name', { max: 80 });
  const section = oneOf(b.section, SECTIONS, 'section');
  const department = oneOf(b.department, DEPARTMENTS, 'department');
  const pw = validPassword(b.password);
  if (db.prepare(`SELECT 1 FROM users WHERE username=?`).get(username)) fail(409, 'Username already exists');
  const r = db.prepare(
    `INSERT INTO users (username, name, role, section, department, password_hash, must_change_password) VALUES (?,?,?,?,?,?,1)`
  ).run(username, name, role, section, department, hashPassword(pw));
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
      db.prepare(`UPDATE users SET password_hash=? WHERE id=?`).run(hashPassword(validPassword(b.password)), target.id);
    }
  } else {
    const name = b.name !== undefined ? str(b.name, 'Name', { max: 80 }) : target.name;
    const role = b.role !== undefined ? oneOf(b.role, ['manager', 'employee'], 'role') : target.role;
    const section = b.section !== undefined ? oneOf(b.section, SECTIONS, 'section') : target.section;
    const department = b.department !== undefined ? oneOf(b.department, DEPARTMENTS, 'department') : target.department;
    const active = b.active !== undefined ? (b.active ? 1 : 0) : target.active;
    db.prepare(`UPDATE users SET name=?, role=?, section=?, department=?, active=? WHERE id=?`)
      .run(name, role, section, department, active, target.id);
    if (b.password) {
      db.prepare(`UPDATE users SET password_hash=?, must_change_password=1 WHERE id=?`)
        .run(hashPassword(validPassword(b.password)), target.id);
      db.prepare(`DELETE FROM sessions WHERE user_id=?`).run(target.id);
    }
    if (!active) db.prepare(`DELETE FROM sessions WHERE user_id=?`).run(target.id);
  }
  return publicUser(db.prepare(`SELECT * FROM users WHERE id=?`).get(target.id));
});

// ---- tasks
route('GET', '/api/tasks', (ctx) => {
  const user = requireUser(ctx);
  const q = ctx.query;
  const where = [];
  const args = [];
  if (user.role === 'manager') { where.push('(t.assigned_by = ? OR t.assigned_to = ?)'); args.push(user.id, user.id); }
  if (user.role === 'employee') { where.push('t.assigned_to = ?'); args.push(user.id); }
  if (q.get('section') && SECTIONS.includes(q.get('section'))) { where.push('t.section = ?'); args.push(q.get('section')); }
  if (q.get('department') && DEPARTMENTS.includes(q.get('department'))) { where.push('t.department = ?'); args.push(q.get('department')); }
  if (q.get('status') && STATUSES.includes(q.get('status'))) { where.push('t.status = ?'); args.push(q.get('status')); }
  if (q.get('priority') && PRIORITIES.includes(q.get('priority'))) { where.push('t.priority = ?'); args.push(q.get('priority')); }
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
  return { ...task, comments, can_manage: canManage(user, task) };
});

function assigneeFor(user, id) {
  const target = assignableUsers(user).find((u) => u.id === Number(id));
  if (!target) fail(400, user.role === 'manager'
    ? 'Managers can only assign tasks to employees in their own section and department'
    : 'Please choose a valid, active manager or employee');
  return target;
}

route('POST', '/api/tasks', (ctx) => {
  const user = requireUser(ctx, 'admin', 'manager');
  const b = ctx.body;
  const assignee = assigneeFor(user, b.assigned_to);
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
  const detailKeys = ['title', 'description', 'priority', 'due_date', 'assigned_to'];
  if (!manage && detailKeys.some((k) => b[k] !== undefined)) fail(403, 'You can only update the status of this task');

  let { title, description, priority, due_date, assigned_to, section, department, status } = task;
  if (b.title !== undefined) title = str(b.title, 'Title', { max: 150 });
  if (b.description !== undefined) description = str(b.description, 'Description', { required: false, max: 4000 });
  if (b.priority !== undefined) priority = oneOf(b.priority, PRIORITIES, 'priority');
  if (b.due_date !== undefined) due_date = validDate(b.due_date);
  if (b.assigned_to !== undefined && Number(b.assigned_to) !== task.assigned_to) {
    const a = assigneeFor(user, b.assigned_to);
    assigned_to = a.id; section = a.section; department = a.department;
  }
  if (b.status !== undefined) status = oneOf(b.status, STATUSES, 'status');
  const completedAt = status === 'Completed' ? (task.completed_at || new Date().toISOString().slice(0, 19).replace('T', ' ')) : null;
  db.prepare(
    `UPDATE tasks SET title=?, description=?, priority=?, due_date=?, assigned_to=?, section=?, department=?,
       status=?, completed_at=?, updated_at=datetime('now') WHERE id=?`
  ).run(title, description, priority, due_date, assigned_to, section, department, status, completedAt, task.id);
  if (b.status !== undefined && b.status !== task.status) {
    db.prepare(`INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)`)
      .run(task.id, user.id, `Status changed: ${task.status} → ${status}`);
  }
  return getTask(task.id);
});

route('DELETE', '/api/tasks/:id', (ctx) => {
  const user = requireUser(ctx, 'admin', 'manager');
  const task = getTask(ctx.params.id);
  if (!task || !canView(user, task)) fail(404, 'Task not found');
  if (!canManage(user, task)) fail(403, 'You can only delete tasks you assigned');
  db.prepare(`DELETE FROM tasks WHERE id=?`).run(task.id);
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

// ---------------------------------------------------------------- static files
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };
function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.resolve(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 404, 'Not found');
  fs.readFile(file, (err, data) => {
    if (err) {
      // SPA fallback
      return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) =>
        e2 ? send(res, 404, 'Not found') : res.writeHead(200, { 'Content-Type': MIME['.html'] }).end(html));
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
}

// ---------------------------------------------------------------- server
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname);

  const match = routes.find((r) => r.method === req.method && r.re.test(url.pathname));
  if (!match) return send(res, 404, { error: 'Not found' });
  try {
    // Simple CSRF guard: state-changing API calls must come from our own page (JSON fetch).
    if (req.method !== 'GET' && !(req.headers['content-type'] || '').includes('application/json')) {
      fail(415, 'Content-Type must be application/json');
    }
    const m = url.pathname.match(match.re);
    const params = {};
    match.keys.forEach((k, i) => { params[k] = Number(m[i + 1]); });
    const ctx = { req, params, query: url.searchParams, user: currentUser(req), body: req.method === 'GET' ? {} : await readBody(req) };
    const result = await match.handler(ctx);
    send(res, 200, result, ctx.setCookie ? { 'Set-Cookie': ctx.setCookie } : {});
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message });
    console.error(err);
    send(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => console.log(`Thermodrain Task Tracker running at http://localhost:${PORT}`));
