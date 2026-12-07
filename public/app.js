'use strict';

/* ================================================================ icons */
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  tasks: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  board: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="M6 4l14 8-14 8V4z"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  office: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
  layers: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
};
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const STATUS_ICON = { Pending: 'circle', 'In Progress': 'play', 'On Hold': 'pause', Completed: 'checkCircle' };
const NEXT_STEP = { Pending: ['In Progress', 'Start', 'play'], 'In Progress': ['Completed', 'Done', 'check'], 'On Hold': ['In Progress', 'Resume', 'play'] };

/* ================================================================ state & utils */
const state = {
  me: null, meta: null, page: 'dashboard',
  tasks: [], users: [], assignable: [],
  view: localStorage.getItem('tt_view') || 'board',
  f: { section: '', quick: '', search: '', department: '', priority: '', status: '', assignee: '' },
  uf: { section: '', role: '', search: '' },
  openTaskId: null,
};

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cls = (s) => String(s).replace(/\s+/g, '-');
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const firstName = (n) => String(n || '').split(' ')[0];

const localISO = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const todayStr = () => localISO(new Date());
const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return localISO(d); };
const dayDiff = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
const fmtDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const parseSql = (s) => Date.parse(String(s).replace(' ', 'T') + 'Z');
function timeAgo(s) {
  const sec = (Date.now() - parseSql(s)) / 1000;
  if (sec < 60) return 'just now';
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} hr ago`;
  if (sec < 7 * 86400) return plural(Math.floor(sec / 86400), 'day') + ' ago';
  return new Date(parseSql(s)).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
const isOpen = (t) => t.status !== 'Completed';
const isOverdue = (t) => isOpen(t) && t.due_date && t.due_date < todayStr();
const dueSoon = (t, days) => isOpen(t) && t.due_date && dayDiff(todayStr(), t.due_date) >= 0 && dayDiff(todayStr(), t.due_date) <= days;

function dueInfo(t) {
  if (!t.due_date) return { text: 'No due date', cls: '' };
  if (!isOpen(t)) return { text: fmtDate(t.due_date), cls: 'done' };
  const d = dayDiff(todayStr(), t.due_date);
  if (d < 0) return { text: `${plural(-d, 'day')} late`, cls: 'overdue' };
  if (d === 0) return { text: 'Due today', cls: 'soon' };
  if (d === 1) return { text: 'Due tomorrow', cls: 'soon' };
  if (d <= 6) return { text: `Due in ${d} days`, cls: 'soon' };
  return { text: `Due ${fmtDate(t.due_date)}`, cls: '' };
}
const dueChip = (t) => { const d = dueInfo(t); return `<span class="due ${d.cls}">${icon(d.cls === 'overdue' ? 'alert' : 'calendar', 'sm')}${esc(d.text)}</span>`; };

function initials(name) {
  const p = String(name || '?').trim().split(/\s+/);
  return ((p[0] || '')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
function avatar(name, size = '') {
  let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="avatar ${size} c${(h % 4) + 1}" aria-hidden="true">${esc(initials(name))}</span>`;
}
const person = (name, sub, size = 'sm') => `<span class="person">${avatar(name, size)}<span><span class="n">${esc(name)}</span>${sub ? `<br><span class="r">${esc(sub)}</span>` : ''}</span></span>`;
const options = (list, sel, blank) => (blank !== undefined ? `<option value="">${esc(blank)}</option>` : '') + list.map((v) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(v)}</option>`).join('');
const isStaff = () => state.me && state.me.role !== 'employee';
const isAdmin = () => state.me && state.me.role === 'admin';

async function api(method, url, body) {
  const init = { method, credentials: 'same-origin', headers: {} };
  if (method !== 'GET') { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body || {}); }
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || `Something went wrong (${res.status})`); e.status = res.status; throw e; }
  return data;
}

function toast(msg, ic = 'check') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2800);
}
function handleError(e) {
  if (e.status === 401) { state.me = null; closeAll(); show('login-view'); toast('Please log in again', 'key'); return; }
  toast(e.message, 'alert');
}

/* ================================================================ views */
function show(view) { for (const id of ['login-view', 'pw-view', 'app-view']) $('#' + id).classList.toggle('hidden', id !== view); }

async function boot() {
  try { state.meta = await api('GET', '/api/meta'); } catch { toast('Cannot reach the server', 'alert'); return; }
  renderAdminPick();
  try { const { user } = await api('GET', '/api/me'); await afterLogin(user); }
  catch { show('login-view'); $('#login-form [name=username]').focus(); }
}

function renderAdminPick() {
  const list = state.meta.admin_logins || [];
  $('#admin-pick').innerHTML = list.length ? `<p class="label-sm">Admin login — tap your name</p>
    <div class="admin-chips">${list.map((a) => `<button type="button" class="admin-chip" data-action="pick-admin" data-username="${esc(a.username)}">${avatar(a.name, 'sm')}<span>${esc(a.name)}</span></button>`).join('')}</div>` : '';
}

async function afterLogin(user) {
  state.me = user;
  if (user.must_change_password) { show('pw-view'); $('#pw-form [name=current_password]').focus(); return; }
  show('app-view');
  renderShell();
  await loadData();
  go(state.page);
}

function navItems() {
  const r = state.me.role;
  const items = [['dashboard', 'Home', 'dashboard'], ['tasks', r === 'employee' ? 'My Tasks' : 'Tasks', 'tasks']];
  if (r === 'admin') items.push(['users', 'People', 'users']);
  if (r === 'manager') items.push(['users', 'My Team', 'users']);
  return items;
}
const roleLine = (u) => (u.role === 'admin' ? 'Admin · All sections' : `${cap(u.role)} · ${u.section} · ${u.department}`);

function renderShell() {
  const me = state.me;
  $('#side-nav').innerHTML = navItems().map(([k, l, ic]) =>
    `<button class="nav-item" data-action="go" data-page="${k}">${icon(ic)}<span>${l}</span>${k === 'tasks' ? '<span class="count" id="nav-count"></span>' : ''}</button>`).join('');
  $('#bottom-nav').innerHTML = navItems().map(([k, l, ic]) =>
    `<button data-action="go" data-page="${k}">${icon(ic, 'lg')}<span>${l}</span></button>`).join('') +
    `<button data-action="account">${icon('user', 'lg')}<span>Me</span></button>`;
  $('#side-foot').innerHTML = `
    <div class="me-card">${avatar(me.name)}<div><div class="name">${esc(me.name)}</div><div class="role">${esc(roleLine(me))}</div></div></div>
    <button class="nav-item" data-action="change-password">${icon('key')}<span>Change password</span></button>
    <button class="nav-item" data-action="logout">${icon('logout')}<span>Log out</span></button>`;
  $('#mobile-avatar').innerHTML = avatar(me.name);
}

async function loadData() {
  try {
    const jobs = [api('GET', '/api/tasks')];
    if (isStaff()) jobs.push(api('GET', '/api/assignable'), api('GET', '/api/users'));
    const [tasks, assignable = [], users = []] = await Promise.all(jobs);
    state.tasks = tasks; state.assignable = assignable; state.users = users;
    const open = tasks.filter(isOpen).length;
    const nc = $('#nav-count'); if (nc) nc.textContent = open || '';
  } catch (e) { handleError(e); }
}

function go(page) {
  state.page = page;
  $$('[data-action="go"]').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
  render();
  window.scrollTo(0, 0);
}
function render() {
  if (state.page === 'tasks') renderTasksPage();
  else if (state.page === 'users' && isStaff()) renderUsersPage();
  else { state.page = 'dashboard'; renderDashboard(); }
}
async function refresh() {
  await loadData();
  if (state.page === 'tasks') renderTaskResults(); else render();
  if (state.openTaskId && !$('#drawer').classList.contains('hidden')) openTask(state.openTaskId, true);
}

/* ================================================================ dashboard */
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function statCards(T) {
  const items = [
    ['all', 'Total tasks', T.length, 'layers', 'feature'],
    ['Pending', 'To do', T.filter((t) => t.status === 'Pending').length, 'circle', ''],
    ['In Progress', 'In progress', T.filter((t) => t.status === 'In Progress').length, 'play', ''],
    ['Completed', 'Done', T.filter((t) => t.status === 'Completed').length, 'checkCircle', ''],
    ['overdue', 'Late', T.filter(isOverdue).length, 'alert', 'alert'],
  ];
  return `<div class="stats">${items.map(([k, l, n, ic, c]) => `
    <button class="stat ${c}" data-action="stat" data-key="${esc(k)}">
      <span class="stat-ic">${icon(ic, 'lg')}</span><span><div class="num">${n}</div><div class="lbl">${l}</div></span>
    </button>`).join('')}</div>`;
}

function taskLine(t) {
  const who = state.me.role === 'employee' ? `From ${t.assigner_name}` : t.assignee_name;
  const step = NEXT_STEP[t.status];
  const mine = t.assigned_to === state.me.id || isAdmin() || t.assigned_by === state.me.id;
  return `<div class="task-line" data-action="open-task" data-id="${t.id}">
    <span class="bar p-${cls(t.priority)}"></span>
    <div class="info"><div class="t">${esc(t.title)}</div><div class="s">${esc(who)} · ${esc(t.department)}</div></div>
    ${dueChip(t)}
    ${step && mine ? `<button class="quick" data-action="quick-status" data-id="${t.id}" data-status="${step[0]}">${icon(step[2], 'sm')}${step[1]}</button>` : ''}
  </div>`;
}

function progressCard(T) {
  const done = T.filter((t) => t.status === 'Completed').length;
  const pct = T.length ? Math.round((done / T.length) * 100) : 0;
  const shades = { Pending: 'var(--navy-200)', 'In Progress': 'var(--navy-500)', 'On Hold': 'var(--navy-300)', Completed: 'var(--navy)' };
  const msg = !T.length ? 'No tasks yet' : pct === 100 ? 'Everything is done! 🎉' : pct >= 60 ? 'Great progress — keep going! 💪' : 'Let\'s get things moving 🚀';
  return `<div class="card card-pad">
    <div class="card-head"><h3>${icon('checkCircle')} Progress</h3></div>
    <div class="ring-wrap">
      <div class="ring" style="background:conic-gradient(var(--navy) ${pct * 3.6}deg, var(--navy-100) 0)">
        <div class="ring-inner"><div><b>${pct}%</b><span>done</span></div></div>
      </div>
      <div class="legend">
        ${state.meta.statuses.map((s) => `<div class="legend-row"><span class="dot" style="background:${shades[s]}"></span>${esc(s === 'Pending' ? 'To do' : s)}<b>${T.filter((t) => t.status === s).length}</b></div>`).join('')}
      </div>
    </div>
    <p class="muted" style="margin:16px 0 0;font-weight:600">${msg}</p>
  </div>`;
}

function renderDashboard() {
  const me = state.me; const T = state.tasks;
  const late = T.filter(isOverdue).length;
  const today = T.filter((t) => isOpen(t) && t.due_date === todayStr()).length;
  let sub = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  if (T.length) sub += ` · ${today ? `${plural(today, 'task')} due today` : 'nothing due today'}${late ? `, ${late} late` : ''}`;

  let main;
  if (me.role === 'employee') {
    const open = T.filter(isOpen).sort(byUrgency);
    main = `<div class="card card-pad">
      <div class="card-head"><h3>${icon('tasks')} My to-do list</h3><button class="link-btn" data-action="go" data-page="tasks">See all →</button></div>
      ${open.length ? open.slice(0, 8).map(taskLine).join('') : sumoCheer('You\'re all caught up! 🎉', 'No open tasks right now. Enjoy the moment.')}
    </div>`;
  } else {
    const attention = T.filter((t) => isOverdue(t) || dueSoon(t, 3)).sort(byUrgency);
    main = `<div class="card card-pad">
      <div class="card-head"><h3>${icon('alert')} Needs attention</h3><button class="link-btn" data-action="stat" data-key="overdue">See late tasks →</button></div>
      ${attention.length ? attention.slice(0, 7).map(taskLine).join('') : sumoCheer('All under control 👍', 'Nothing is late or due in the next 3 days.')}
    </div>`;
  }

  let extra = '';
  if (me.role === 'admin') extra = sectionCards(T) + departmentTable(T);
  if (me.role === 'manager') extra = teamCard(T);

  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>${greeting()}, ${esc(firstName(me.name))} <span class="wave">👋</span></h1><p>${esc(sub)}</p></div>
      <div class="head-actions">
        ${isStaff() ? `<button class="btn primary" data-action="new-task">${icon('plus')} Give a task</button>` : `<button class="btn primary" data-action="go" data-page="tasks">${icon('tasks')} Open my tasks</button>`}
      </div>
    </div>
    ${statCards(T)}
    <div class="dash-grid">${main}${progressCard(T)}</div>
    ${extra}`;
}

function byUrgency(a, b) {
  const pr = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
  return (a.due_date || '9999').localeCompare(b.due_date || '9999') || pr[a.priority] - pr[b.priority];
}
const sumoCheer = (title, msg) => `<div class="sumo-cheer"><img src="/sumo-sm.webp" alt="" width="240" height="374"><div><h3>${esc(title)}</h3><p class="muted">${esc(msg)}</p></div></div>`;
const emptyInline = (msg) => `<div class="empty-inline">${icon('sparkle')}<span>${esc(msg)}</span></div>`;

function sectionCards(T) {
  return `<div class="split-2">${state.meta.sections.map((s) => {
    const L = T.filter((t) => t.section === s);
    const done = L.filter((t) => !isOpen(t)).length;
    const pct = L.length ? Math.round((done / L.length) * 100) : 0;
    return `<div class="card card-pad section-card" data-action="section-tasks" data-section="${s}">
      <div class="big-ic">${icon(s === 'Office' ? 'office' : 'factory', 'lg')}</div>
      <div style="flex:1">
        <h3>${s}</h3>
        <div class="mini-stats"><span><b>${L.filter(isOpen).length}</b>open</span><span><b>${done}</b>done</span><span><b>${L.filter(isOverdue).length}</b>late</span></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function departmentTable(T) {
  const rows = state.meta.departments.map((d) => {
    const L = T.filter((t) => t.department === d);
    const done = L.filter((t) => !isOpen(t)).length;
    const pct = L.length ? Math.round((done / L.length) * 100) : 0;
    const openIn = (s) => L.filter((t) => t.section === s && isOpen(t)).length;
    return `<tr class="clickable" data-action="dept-tasks" data-dept="${esc(d)}">
      <td class="t">${esc(d)}</td><td>${openIn('Office')}</td><td>${openIn('Factory')}</td>
      <td>${L.filter(isOverdue).length || '—'}</td>
      <td class="hide-sm"><div class="bar-cell"><div class="progress"><i style="width:${pct}%"></i></div><span>${pct}%</span></div></td>
    </tr>`;
  }).join('');
  return `<div class="card">
    <div class="card-pad" style="padding-bottom:6px"><div class="card-head" style="margin:0"><h3>${icon('layers')} Departments</h3><span class="muted small">Tap a department to see its tasks</span></div></div>
    <div class="table-wrap"><table class="table">
      <thead><tr><th>Department</th><th>Office open</th><th>Factory open</th><th>Late</th><th class="hide-sm">Done</th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>`;
}

function teamCard(T) {
  const team = state.users.filter((u) => u.role === 'employee' && u.active);
  const rows = team.map((u) => {
    const L = T.filter((t) => t.assigned_to === u.id);
    return `<tr class="clickable" data-action="user-tasks" data-id="${u.id}">
      <td>${person(u.name, '@' + u.username)}</td>
      <td>${L.filter(isOpen).length}</td><td>${L.filter(isOverdue).length || '—'}</td><td>${L.filter((t) => !isOpen(t)).length}</td>
      <td style="text-align:right"><button class="btn sm" data-action="assign-to" data-id="${u.id}">${icon('plus', 'sm')} Task</button></td>
    </tr>`;
  }).join('');
  return `<div class="card">
    <div class="card-pad" style="padding-bottom:6px"><div class="card-head" style="margin:0"><h3>${icon('users')} My team</h3><span class="muted small">${esc(state.me.section)} · ${esc(state.me.department)}</span></div></div>
    ${team.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Person</th><th>Open</th><th>Late</th><th>Done</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
      : `<div class="card-pad">${emptyInline('No employees in your department yet. Ask an admin to add them.')}</div>`}
  </div>`;
}

/* ================================================================ tasks page */
function renderTasksPage() {
  const me = state.me; const f = state.f;
  const quick = [['', 'All'], ['overdue', 'Late'], ['today', 'Due today'], ['week', 'This week']];
  if (me.role === 'manager') quick.push(['mine', 'Given to me']);
  const counts = { '': state.tasks.length, overdue: state.tasks.filter(isOverdue).length, today: state.tasks.filter((t) => isOpen(t) && t.due_date === todayStr()).length, week: state.tasks.filter((t) => dueSoon(t, 7)).length, mine: state.tasks.filter((t) => t.assigned_to === me.id).length };

  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>${me.role === 'employee' ? 'My Tasks' : 'Tasks'}</h1><p id="task-count"></p></div>
      <div class="head-actions">
        <div class="seg sm" role="group" aria-label="View">
          <button data-action="set-view" data-view="board" class="${state.view === 'board' ? 'active' : ''}">${icon('board', 'sm')} Board</button>
          <button data-action="set-view" data-view="list" class="${state.view === 'list' ? 'active' : ''}">${icon('list', 'sm')} List</button>
        </div>
        ${isStaff() ? `<button class="btn primary" data-action="new-task">${icon('plus')} Give a task</button>` : ''}
      </div>
    </div>
    ${me.role === 'employee' && state.view === 'board' && !localStorage.getItem('tt_tip_board') ? `
      <div class="help-tip">${icon('sparkle')}<span><b>Tip:</b> tap <b>Start</b> when you begin a task and <b>Done</b> when you finish. You can also drag cards between columns.</span>
      <button class="icon-btn x" data-action="hide-tip" aria-label="Hide tip">${icon('x')}</button></div>` : ''}
    <div class="toolbar-row">
      <div class="seg" role="group" aria-label="Section">
        ${[['', 'All', 'layers'], ['Office', 'Office', 'office'], ['Factory', 'Factory', 'factory']].map(([v, l, ic]) =>
          `<button data-action="set-section" data-value="${v}" class="${f.section === v ? 'active' : ''}">${icon(ic, 'sm')} ${l}</button>`).join('')}
      </div>
      <div class="chips">${quick.map(([v, l]) => `<button class="chip ${f.quick === v ? 'active' : ''}" data-action="set-quick" data-value="${v}">${l} <span class="n">${counts[v]}</span></button>`).join('')}</div>
    </div>
    <div class="filters">
      <label class="search">${icon('search')}<input type="search" data-filter="search" placeholder="Search tasks…" value="${esc(f.search)}" aria-label="Search tasks"></label>
      ${me.role === 'admin' ? `<select data-filter="department" aria-label="Department">${options(state.meta.departments, f.department, 'All departments')}</select>` : ''}
      <select data-filter="priority" aria-label="Priority">${options(state.meta.priorities, f.priority, 'Any priority')}</select>
      ${state.view === 'list' ? `<select data-filter="status" aria-label="Status">${options(state.meta.statuses, f.status, 'Any status')}</select>` : ''}
      ${isStaff() ? `<select data-filter="assignee" aria-label="Person"><option value="">Everyone</option>${state.assignable.map((u) => `<option value="${u.id}" ${String(u.id) === f.assignee ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>` : ''}
      <button class="btn ghost sm" data-action="clear-filters" id="clear-filters">${icon('x', 'sm')} Clear</button>
    </div>
    <div id="task-results"></div>`;
  renderTaskResults();
}

function filtersActive() { const f = state.f; return !!(f.section || f.quick || f.search || f.department || f.priority || f.status || f.assignee); }

function filteredTasks() {
  const f = state.f; const q = f.search.trim().toLowerCase();
  return state.tasks.filter((t) =>
    (!f.section || t.section === f.section) &&
    (!f.department || t.department === f.department) &&
    (!f.priority || t.priority === f.priority) &&
    (!f.status || state.view === 'board' || t.status === f.status) &&
    (!f.assignee || String(t.assigned_to) === f.assignee) &&
    (!q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q) || (t.assignee_name || '').toLowerCase().includes(q)) &&
    (f.quick !== 'overdue' || isOverdue(t)) &&
    (f.quick !== 'today' || (isOpen(t) && t.due_date === todayStr())) &&
    (f.quick !== 'week' || dueSoon(t, 7)) &&
    (f.quick !== 'mine' || t.assigned_to === state.me.id));
}

function renderTaskResults() {
  const box = $('#task-results'); if (!box) return;
  const list = filteredTasks();
  const open = list.filter(isOpen).length;
  $('#task-count').textContent = list.length ? `${plural(list.length, 'task')} · ${open} still open` : '';
  $('#clear-filters').classList.toggle('hidden', !filtersActive());
  if (!list.length) { box.innerHTML = emptyState(); return; }
  box.innerHTML = state.view === 'board' ? boardHtml(list) : listHtml(list);
}

function emptyState() {
  if (state.tasks.length && filtersActive()) {
    return `<div class="empty"><div class="empty-ic">${icon('search')}</div><h3>No matching tasks</h3><p>Try a different search or clear the filters.</p><button class="btn" data-action="clear-filters">Clear filters</button></div>`;
  }
  const msg = { employee: ['No tasks yet 🎉', 'When your manager gives you a task, it will show up here.'],
    manager: ['No tasks yet', 'Give your first task to someone in your team.'],
    admin: ['No tasks yet', state.assignable.length ? 'Give the first task to a manager or employee.' : 'Start by adding people on the People page, then give them tasks.'] }[state.me.role];
  return `<div class="empty"><img src="/sumo-sm.webp" class="empty-sumo" alt="" width="240" height="374"><h3>${msg[0]}</h3><p>${msg[1]}</p>
    ${isStaff() ? (state.assignable.length ? `<button class="btn primary" data-action="new-task">${icon('plus')} Give a task</button>` : isAdmin() ? `<button class="btn primary" data-action="go" data-page="users">${icon('users')} Add people</button>` : '') : ''}</div>`;
}

function taskCard(t) {
  const step = NEXT_STEP[t.status];
  const who = state.me.role === 'employee' ? person(t.assigner_name, 'gave this task') : person(t.assignee_name, t.section);
  return `<article class="tcard ${isOpen(t) ? '' : 'is-done'}" draggable="true" data-action="open-task" data-id="${t.id}">
    <div class="tcard-top"><span class="badge p-${cls(t.priority)}">${icon('flag', 'sm')}${esc(t.priority)}</span><span class="tag">${esc(t.department)}</span></div>
    <h4>${esc(t.title)}</h4>
    ${dueChip(t)}
    <div class="tcard-foot">${who}
      ${step ? `<button class="quick ${step[0] === 'Completed' ? 'solid' : ''}" data-action="quick-status" data-id="${t.id}" data-status="${step[0]}">${icon(step[2], 'sm')}${step[1]}</button>` : ''}
    </div>
  </article>`;
}

function boardHtml(list) {
  return `<div class="board">${state.meta.statuses.map((s) => {
    const L = list.filter((t) => t.status === s).sort(byUrgency);
    return `<section class="col" data-status="${esc(s)}">
      <div class="col-head">${icon(STATUS_ICON[s])} ${esc(s === 'Pending' ? 'To do' : s)}<span class="n">${L.length}</span></div>
      <div class="col-body" data-drop="${esc(s)}">${L.length ? L.map(taskCard).join('') : `<div class="col-empty">${s === 'Completed' ? 'Finished tasks land here' : 'Nothing here'}</div>`}</div>
    </section>`;
  }).join('')}</div>`;
}

function listHtml(list) {
  const emp = state.me.role === 'employee';
  const rows = [...list].sort((a, b) => (isOpen(b) - isOpen(a)) || byUrgency(a, b)).map((t) => `
    <tr class="clickable" data-action="open-task" data-id="${t.id}">
      <td><div class="t">${esc(t.title)}</div><div class="s">${esc(t.section)} · ${esc(t.department)}</div></td>
      <td class="hide-sm">${emp ? person(t.assigner_name, cap(t.assigner_role)) : person(t.assignee_name, cap(t.assignee_role))}</td>
      <td class="hide-sm"><span class="badge p-${cls(t.priority)}">${esc(t.priority)}</span></td>
      <td>${dueChip(t)}</td>
      <td><select class="status-select st-${cls(t.status)}" data-status-select="${t.id}" aria-label="Status">${options(state.meta.statuses, t.status)}</select></td>
    </tr>`).join('');
  return `<div class="card"><div class="table-wrap"><table class="table">
    <thead><tr><th>Task</th><th class="hide-sm">${emp ? 'Given by' : 'Given to'}</th><th class="hide-sm">Priority</th><th>Due</th><th>Status</th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
}

async function setStatus(id, status) {
  const t = state.tasks.find((x) => x.id === id);
  if (t && t.status === status) return;
  try {
    await api('PUT', `/api/tasks/${id}`, { status });
    toast(status === 'Completed' ? 'Nice work! Task marked as done 🎉' : `Moved to “${status === 'Pending' ? 'To do' : status}”`, status === 'Completed' ? 'checkCircle' : 'check');
    await refresh();
  } catch (e) { handleError(e); }
}

/* ================================================================ task drawer */
async function openTask(id, silent) {
  let t;
  try { t = await api('GET', `/api/tasks/${id}`); } catch (e) { return handleError(e); }
  state.openTaskId = id;
  const d = dueInfo(t);
  $('#drawer-panel').innerHTML = `
    <div class="drawer-top"><span class="tid">Task #${t.id}</span><button class="icon-btn" data-action="close-drawer" aria-label="Close">${icon('x')}</button></div>
    <div class="drawer-body">
      <h2>${esc(t.title)}</h2>
      <div class="badge-row">
        <span class="badge p-${cls(t.priority)}">${icon('flag', 'sm')}${esc(t.priority)} priority</span>
        <span class="tag">${icon(t.section === 'Office' ? 'office' : 'factory', 'sm')}${esc(t.section)}</span>
        <span class="tag">${esc(t.department)}</span>
      </div>
      <p class="label-sm">Status — tap to change</p>
      <div class="status-picker">${state.meta.statuses.map((s) =>
        `<button class="${t.status === s ? 'active' : ''}" data-action="drawer-status" data-id="${t.id}" data-status="${esc(s)}">${icon(STATUS_ICON[s])}${esc(s === 'Pending' ? 'To do' : s)}</button>`).join('')}</div>
      <div class="info-list">
        <div><div class="k">${icon('user', 'sm')} Given to</div><div class="v">${person(t.assignee_name, cap(t.assignee_role))}</div></div>
        <div><div class="k">${icon('send', 'sm')} Given by</div><div class="v">${person(t.assigner_name, cap(t.assigner_role))}</div></div>
        <div><div class="k">${icon('calendar', 'sm')} Due date</div><div class="v">${fmtDate(t.due_date)} ${t.due_date && isOpen(t) ? `<br><span class="due ${d.cls}">${esc(d.text)}</span>` : ''}</div></div>
        <div><div class="k">${icon('clock', 'sm')} Created</div><div class="v">${esc(timeAgo(t.created_at))}</div></div>
      </div>
      <p class="label-sm">Details</p>
      ${t.description ? `<div class="desc">${esc(t.description)}</div>` : `<p class="muted" style="margin:0 0 22px">No extra details were added.</p>`}
      <p class="label-sm">Updates &amp; comments</p>
      <div class="timeline">${t.comments.length ? t.comments.map((c) => {
        const sys = c.body.startsWith('Status changed:');
        return `<div class="tl-item ${sys ? 'system' : ''}">${avatar(c.user_name, 'sm')}<div class="bubble">
          <div class="meta"><b>${esc(c.user_name)}</b> · ${esc(timeAgo(c.created_at))}</div><div class="body">${esc(c.body)}</div></div></div>`;
      }).join('') : `<p class="muted" style="margin:0">No updates yet. Write the first one below.</p>`}</div>
      <form class="comment-box" id="comment-form">
        <textarea name="body" maxlength="2000" required placeholder="Write an update… (e.g. “Half done, will finish tomorrow”)" aria-label="Write an update"></textarea>
        <button class="btn primary" type="submit" aria-label="Send">${icon('send')}</button>
      </form>
    </div>
    ${t.can_manage ? `<div class="drawer-foot">
      <button class="btn ghost" data-action="delete-task" data-id="${t.id}">${icon('trash')} Delete</button>
      <button class="btn" data-action="edit-task" data-id="${t.id}">${icon('edit')} Edit / reassign</button>
    </div>` : ''}`;
  state.drawerTask = t;
  if ($('#drawer').classList.contains('hidden')) {
    $('#drawer').classList.remove('hidden');
    $('#drawer').setAttribute('aria-hidden', 'false');
  }
  if (!silent) $('.drawer-top .icon-btn').focus();
  $('#comment-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const body = new FormData(ev.target).get('body');
    try { await api('POST', `/api/tasks/${t.id}/comments`, { body }); toast('Update posted', 'message'); openTask(t.id, true); }
    catch (e) { handleError(e); }
  });
}
function closeDrawer() { $('#drawer').classList.add('hidden'); $('#drawer').setAttribute('aria-hidden', 'true'); state.openTaskId = null; }

/* ================================================================ modals */
function openModal(html, size = '') {
  const box = $('#modal-box');
  box.className = 'modal-box ' + size;
  box.innerHTML = html;
  $('#modal').classList.remove('hidden');
  const first = box.querySelector('input:not([type=hidden]):not([disabled]), select, textarea');
  if (first) setTimeout(() => first.focus(), 30);
}
function closeModal() { $('#modal').classList.add('hidden'); $('#modal-box').innerHTML = ''; }
function closeAll() { closeModal(); closeDrawer(); }
const modalHead = (title, sub) => `<div class="modal-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="icon-btn" data-action="close-modal" aria-label="Close">${icon('x')}</button></div>`;

function confirmDialog(title, msg, okLabel) {
  return new Promise((resolve) => {
    openModal(`<div class="modal-body" style="padding-top:24px"><div class="confirm-ic">${icon('alert', 'lg')}</div><h2 style="font-size:21px">${esc(title)}</h2><p class="muted">${esc(msg)}</p></div>
      <div class="modal-foot"><button class="btn" id="cf-no">Cancel</button><button class="btn primary" id="cf-yes">${esc(okLabel)}</button></div>`, 'sm');
    $('#cf-no').onclick = () => { closeModal(); resolve(false); };
    $('#cf-yes').onclick = () => { closeModal(); resolve(true); };
  });
}

/* ---- task form */
function assigneeOptions(selId) {
  const groups = {};
  for (const u of state.assignable) {
    const g = isAdmin() ? `${u.section} · ${u.department}` : 'My team';
    (groups[g] ||= []).push(u);
  }
  return `<option value="">Choose a person…</option>` + Object.keys(groups).sort().map((g) =>
    `<optgroup label="${esc(g)}">${groups[g].map((u) => `<option value="${u.id}" ${u.id === selId ? 'selected' : ''}>${esc(u.name)}${u.role === 'manager' ? ' (Manager)' : ''}</option>`).join('')}</optgroup>`).join('');
}

function openTaskForm(task, presetUserId) {
  if (task && !state.assignable.some((u) => u.id === task.assigned_to)) {
    state.assignable = [...state.assignable, { id: task.assigned_to, name: task.assignee_name, role: task.assignee_role, section: task.section, department: task.department }];
  }
  const t = task || { priority: 'Medium', assigned_to: presetUserId };
  const none = !state.assignable.length;
  openModal(`
    ${modalHead(task ? 'Edit task' : 'Give a new task', task ? 'Change the details or give it to someone else.' : 'Fill in what needs to be done and who should do it.')}
    <form id="task-form">
      <div class="modal-body">
        ${none ? `<div class="form-error">${state.me.role === 'manager' ? 'There are no employees in your department yet. Ask an admin to add them.' : 'There is nobody to give tasks to yet. Add people first on the People page.'}</div>` : ''}
        <label class="field">What needs to be done?<input name="title" maxlength="150" required placeholder="e.g. Check furnace temperature log" value="${esc(t.title || '')}"></label>
        <label class="field">More details <span class="hint">optional</span><textarea name="description" maxlength="4000" placeholder="Any instructions, quantities, or notes…">${esc(t.description || '')}</textarea></label>
        <label class="field">Who should do it?<select name="assigned_to" required id="assign-select">${assigneeOptions(t.assigned_to)}</select></label>
        <div class="assign-hint" id="assign-hint"></div>
        <div class="field">How important is it?
          <div class="pills">${state.meta.priorities.map((p) => `<label class="pill"><input type="radio" name="priority" value="${p}" ${t.priority === p ? 'checked' : ''}><span>${icon('flag', 'sm')}${p}</span></label>`).join('')}</div>
        </div>
        <label class="field">When is it due? <span class="hint">optional</span><input name="due_date" type="date" id="due-input" value="${esc(t.due_date || '')}"></label>
        <div class="pills">
          <button type="button" class="chip-btn" data-action="due-quick" data-days="0">Today</button>
          <button type="button" class="chip-btn" data-action="due-quick" data-days="1">Tomorrow</button>
          <button type="button" class="chip-btn" data-action="due-quick" data-days="7">In a week</button>
          <button type="button" class="chip-btn" data-action="due-quick" data-days="">No date</button>
        </div>
        <p class="form-error" id="form-error"></p>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary" ${none ? 'disabled' : ''}>${icon(task ? 'check' : 'send')} ${task ? 'Save changes' : 'Give task'}</button>
      </div>
    </form>`);
  updateAssignHint();
  $('#task-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    f.assigned_to = Number(f.assigned_to); f.due_date = f.due_date || null;
    try {
      if (task) await api('PUT', `/api/tasks/${task.id}`, f); else await api('POST', '/api/tasks', f);
      const who = state.assignable.find((u) => u.id === f.assigned_to);
      closeModal();
      toast(task ? 'Task updated' : `Task given to ${firstName(who && who.name)} 👍`, 'send');
      await refresh();
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}
function updateAssignHint() {
  const sel = $('#assign-select'); const hint = $('#assign-hint'); if (!sel || !hint) return;
  const u = state.assignable.find((x) => String(x.id) === sel.value);
  hint.innerHTML = u ? `${icon(u.section === 'Office' ? 'office' : 'factory', 'sm')} This task will appear in <b>${esc(u.section)}</b> · <b>${esc(u.department)}</b>` : '';
}

/* ================================================================ users page */
function renderUsersPage() {
  const admin = isAdmin();
  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>${admin ? 'People' : 'My Team'}</h1><p id="user-count"></p></div>
      <div class="head-actions">${admin ? `<button class="btn primary" data-action="new-user">${icon('plus')} Add person</button>` : ''}</div>
    </div>
    <div class="toolbar-row">
      ${admin ? `<div class="seg" role="group" aria-label="Section">${[['', 'All', 'layers'], ['Office', 'Office', 'office'], ['Factory', 'Factory', 'factory']].map(([v, l, ic]) =>
        `<button data-action="set-usection" data-value="${v}" class="${state.uf.section === v ? 'active' : ''}">${icon(ic, 'sm')} ${l}</button>`).join('')}</div>` : ''}
      ${admin ? `<div class="chips">${[['', 'Everyone'], ['manager', 'Managers'], ['employee', 'Employees'], ['admin', 'Admins']].map(([v, l]) =>
        `<button class="chip ${state.uf.role === v ? 'active' : ''}" data-action="set-urole" data-value="${v}">${l}</button>`).join('')}</div>` : ''}
    </div>
    <div class="filters"><label class="search">${icon('search')}<input type="search" data-ufilter="search" placeholder="Search by name, username or department…" value="${esc(state.uf.search)}" aria-label="Search people"></label></div>
    <div id="user-results"></div>`;
  renderUserResults();
}

function renderUserResults() {
  const box = $('#user-results'); if (!box) return;
  const uf = state.uf; const q = uf.search.trim().toLowerCase();
  const list = state.users.filter((u) =>
    (!uf.section || u.section === uf.section) && (!uf.role || u.role === uf.role) &&
    (!q || [u.name, u.username, u.department].some((v) => (v || '').toLowerCase().includes(q))));
  $('#user-count').textContent = `${plural(list.length, 'person')}`.replace('persons', 'people');
  if (!list.length) {
    box.innerHTML = `<div class="empty"><div class="empty-ic">${icon('users')}</div><h3>No one here yet</h3><p>${isAdmin() ? 'Add managers and employees so you can give them tasks.' : 'Ask an admin to add employees to your department.'}</p>${isAdmin() ? `<button class="btn primary" data-action="new-user">${icon('plus')} Add person</button>` : ''}</div>`;
    return;
  }
  const rows = list.map((u) => {
    const L = state.tasks.filter((t) => t.assigned_to === u.id);
    const canTasks = u.role !== 'admin';
    return `<tr class="${canTasks ? 'clickable' : ''}" ${canTasks ? `data-action="user-tasks" data-id="${u.id}"` : ''}>
      <td>${person(u.name, '@' + u.username, '')}${u.id === state.me.id ? ' <span class="muted small">(you)</span>' : ''}</td>
      <td><span class="badge r-${u.role}">${esc(cap(u.role))}</span></td>
      <td class="hide-sm">${esc(u.section || 'All')}</td>
      <td class="hide-sm">${esc(u.department || 'All')}</td>
      <td>${canTasks ? `${L.filter(isOpen).length} open${L.filter(isOverdue).length ? ` · <b>${L.filter(isOverdue).length} late</b>` : ''}` : '—'}</td>
      <td class="hide-sm">${u.active ? 'Active' : '<span class="badge off">Switched off</span>'}</td>
      <td style="text-align:right;white-space:nowrap">
        ${canTasks && u.active ? `<button class="btn sm" data-action="assign-to" data-id="${u.id}" title="Give a task">${icon('plus', 'sm')} Task</button>` : ''}
        ${isAdmin() && u.role !== 'admin' ? `<button class="btn sm ghost" data-action="edit-user" data-id="${u.id}" title="Edit">${icon('edit', 'sm')}</button>` : ''}
      </td>
    </tr>`;
  }).join('');
  box.innerHTML = `<div class="card"><div class="table-wrap"><table class="table">
    <thead><tr><th>Name</th><th>Role</th><th class="hide-sm">Section</th><th class="hide-sm">Department</th><th>Tasks</th><th class="hide-sm">Account</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
}

function genPassword() {
  const words = ['Blue', 'Sun', 'Tiger', 'River', 'Star', 'Cloud', 'Rock', 'Leaf', 'Wave', 'Moon'];
  const r = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  return `${words[r(10)]}${words[r(10)]}@${1000 + r(9000)}`;
}
const slug = (name) => String(name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s.]/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.');

function openUserForm(user) {
  const u = user || { role: 'employee', section: state.uf.section || 'Office', department: '', active: true };
  openModal(`
    ${modalHead(user ? `Edit ${esc(user.name)}` : 'Add a person', user ? 'Change their details, reset their password, or switch the account off.' : 'They will log in with the username and password you set here.')}
    <form id="user-form" autocomplete="off">
      <div class="modal-body">
        <label class="field">Full name<input name="name" maxlength="80" required placeholder="e.g. Ravi Kumar" value="${esc(u.name || '')}"></label>
        <label class="field">Username <span class="hint">used to log in</span>
          <input name="username" maxlength="40" required pattern="[A-Za-z0-9._\\-]+" placeholder="e.g. ravi.kumar" value="${esc(u.username || '')}" ${user ? 'disabled' : ''} autocapitalize="none" spellcheck="false"></label>
        <div class="field">Role
          <div class="pills">
            <label class="pill"><input type="radio" name="role" value="employee" ${u.role === 'employee' ? 'checked' : ''}><span>${icon('user', 'sm')}Employee</span></label>
            <label class="pill"><input type="radio" name="role" value="manager" ${u.role === 'manager' ? 'checked' : ''}><span>${icon('users', 'sm')}Manager</span></label>
          </div>
        </div>
        <div class="field">Section
          <div class="pills">${state.meta.sections.map((s) => `<label class="pill"><input type="radio" name="section" value="${s}" ${u.section === s ? 'checked' : ''}><span>${icon(s === 'Office' ? 'office' : 'factory', 'sm')}${s}</span></label>`).join('')}</div>
        </div>
        <label class="field">Department<select name="department" required>${options(state.meta.departments, u.department, 'Choose a department…')}</select></label>
        <label class="field">${user ? 'New password <span class="hint">leave empty to keep the current one</span>' : 'Starting password <span class="hint">they will change it at first login</span>'}
          <span class="input-with-btn">
            <input name="password" type="text" minlength="8" ${user ? '' : 'required'} autocomplete="new-password" spellcheck="false" placeholder="At least 8 characters">
            <button type="button" class="btn" data-action="gen-password">${icon('refresh', 'sm')} Make one</button>
          </span>
        </label>
        ${user ? `<div class="field">Account
          <div class="pills">
            <label class="pill"><input type="radio" name="active" value="1" ${u.active ? 'checked' : ''}><span>${icon('check', 'sm')}Active</span></label>
            <label class="pill"><input type="radio" name="active" value="0" ${!u.active ? 'checked' : ''}><span>${icon('pause', 'sm')}Switched off</span></label>
          </div></div>` : ''}
        <p class="form-error" id="form-error"></p>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary">${icon('check')} ${user ? 'Save' : 'Add person'}</button>
      </div>
    </form>`);

  const form = $('#user-form');
  let touched = !!user;
  form.username.addEventListener('input', () => { touched = true; });
  form.name.addEventListener('input', () => { if (!touched) form.username.value = slug(form.name.value); });
  if (!user) form.password.value = genPassword();

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form); const body = Object.fromEntries(fd);
    if (!body.password) delete body.password;
    if (!body.department) { $('#form-error').textContent = 'Please choose a department'; return; }
    try {
      if (user) {
        body.active = body.active === '1'; delete body.username;
        await api('PUT', `/api/users/${user.id}`, body);
        closeModal(); toast('Saved');
        if (body.password) showCredentials(user.name, user.username, body.password, true);
      } else {
        await api('POST', '/api/users', body);
        showCredentials(body.name, body.username, body.password, false);
      }
      await refresh();
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}

function showCredentials(name, username, password, reset) {
  const text = `Thermodrain Task Tracker\nLink: ${location.origin}\nUsername: ${username}\nPassword: ${password}\n(You will be asked to choose your own password when you first log in.)`;
  openModal(`
    ${modalHead(reset ? 'Password reset ✅' : `${esc(firstName(name))} has been added 🎉`, 'Share these login details with them:')}
    <div class="modal-body">
      <div class="cred-box">
        <div>Link: <code>${esc(location.origin)}</code></div>
        <div>Username: <code>${esc(username)}</code></div>
        <div>Password: <code>${esc(password)}</code></div>
      </div>
      <p class="muted small">They will choose their own password the first time they log in.</p>
    </div>
    <div class="modal-foot">
      <button class="btn" id="copy-cred">${icon('copy')} Copy details</button>
      <button class="btn primary" data-action="close-modal">Done</button>
    </div>`, 'sm');
  $('#copy-cred').onclick = () => copyText(text);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* ignore */ } ta.remove();
  }
  toast('Copied — paste it in WhatsApp or email', 'copy');
}

/* ================================================================ account & password */
function openAccount() {
  const me = state.me;
  openModal(`
    ${modalHead('My account')}
    <div class="modal-body">
      <div class="person" style="margin:10px 0 6px">${avatar(me.name, 'lg')}<span><span class="n" style="font-size:18px">${esc(me.name)}</span><br><span class="r">@${esc(me.username)} · ${esc(roleLine(me))}</span></span></div>
    </div>
    <div class="modal-foot" style="flex-direction:column">
      <button class="btn block" data-action="change-password">${icon('key')} Change password</button>
      <button class="btn block" data-action="logout">${icon('logout')} Log out</button>
    </div>`, 'sm');
}

function openPasswordModal() {
  openModal(`
    ${modalHead('Change password', 'Choose something easy for you to remember but hard for others to guess.')}
    <form id="pw-modal-form">
      <div class="modal-body">
        <label class="field">Current password<input name="current_password" type="password" required autocomplete="current-password"></label>
        <label class="field">New password <span class="hint">at least 8 characters</span><input name="new_password" type="password" minlength="8" required autocomplete="new-password"></label>
        <label class="field">Type the new password again<input name="confirm" type="password" minlength="8" required autocomplete="new-password"></label>
        <p class="form-error" id="form-error"></p>
      </div>
      <div class="modal-foot"><button type="button" class="btn" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">${icon('check')} Save</button></div>
    </form>`, 'sm');
  $('#pw-modal-form').addEventListener('submit', (ev) => submitPassword(ev, '#form-error', () => { closeModal(); toast('Password changed', 'key'); }));
}
async function submitPassword(ev, errSel, done) {
  ev.preventDefault();
  const f = Object.fromEntries(new FormData(ev.target));
  if (f.new_password !== f.confirm) { $(errSel).textContent = 'The two new passwords are not the same'; return; }
  try { await api('POST', '/api/me/password', { current_password: f.current_password, new_password: f.new_password }); done(); }
  catch (e) { $(errSel).textContent = e.message; }
}

/* ================================================================ events */
$('#login-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  $('#login-error').textContent = '';
  const btn = ev.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Logging in…';
  try {
    const { user } = await api('POST', '/api/login', Object.fromEntries(new FormData(ev.target)));
    ev.target.reset(); state.page = 'dashboard';
    await afterLogin(user);
  } catch (e) { $('#login-error').textContent = e.status === 401 ? 'That username or password is not right. Please try again.' : e.message; }
  finally { btn.disabled = false; btn.textContent = 'Log in'; }
});

$('#pw-form').addEventListener('submit', (ev) => submitPassword(ev, '#pw-error', async () => {
  ev.target.reset();
  const { user } = await api('GET', '/api/me');
  toast('All set! Welcome 👋', 'check');
  await afterLogin(user);
}));

const actions = {
  'go': (el) => { closeAll(); go(el.dataset.page); },
  'logout': async () => { await api('POST', '/api/logout').catch(() => {}); state.me = null; closeAll(); show('login-view'); },
  'account': () => openAccount(),
  'change-password': () => openPasswordModal(),
  'close-modal': () => closeModal(),
  'close-drawer': () => closeDrawer(),
  'toggle-pw': (el) => { const i = document.getElementById(el.dataset.target); const s = i.type === 'password'; i.type = s ? 'text' : 'password'; el.textContent = s ? 'Hide' : 'Show'; },
  'pick-admin': (el) => {
    $$('.admin-chip').forEach((c) => c.classList.toggle('active', c === el));
    $('#login-username').value = el.dataset.username;
    $('#login-password').focus();
  },
  'new-task': async () => { await loadData(); openTaskForm(null); },
  'assign-to': async (el) => { await loadData(); openTaskForm(null, Number(el.dataset.id)); },
  'open-task': (el) => openTask(Number(el.dataset.id)),
  'quick-status': (el) => setStatus(Number(el.dataset.id), el.dataset.status),
  'drawer-status': (el) => setStatus(Number(el.dataset.id), el.dataset.status),
  'edit-task': async () => { await loadData(); openTaskForm(state.drawerTask); },
  'delete-task': async (el) => {
    if (!(await confirmDialog('Delete this task?', `“${state.drawerTask.title}” and its updates will be removed for good.`, 'Delete'))) return;
    try { await api('DELETE', `/api/tasks/${el.dataset.id}`); closeDrawer(); toast('Task deleted', 'trash'); await refresh(); } catch (e) { handleError(e); }
  },
  'set-view': (el) => { state.view = el.dataset.view; localStorage.setItem('tt_view', state.view); renderTasksPage(); },
  'set-section': (el) => { state.f.section = el.dataset.value; renderTasksPage(); },
  'set-quick': (el) => { state.f.quick = el.dataset.value; renderTasksPage(); },
  'clear-filters': () => { state.f = { section: '', quick: '', search: '', department: '', priority: '', status: '', assignee: '' }; renderTasksPage(); },
  'hide-tip': () => { localStorage.setItem('tt_tip_board', '1'); renderTasksPage(); },
  'stat': (el) => {
    const k = el.dataset.key;
    state.f = { section: '', quick: k === 'overdue' ? 'overdue' : '', search: '', department: '', priority: '', status: '', assignee: '' };
    if (['Pending', 'In Progress', 'Completed'].includes(k)) { state.f.status = k; state.view = 'list'; localStorage.setItem('tt_view', 'list'); }
    go('tasks');
  },
  'section-tasks': (el) => { state.f = { ...state.f, section: el.dataset.section, quick: '', department: '', status: '', assignee: '' }; go('tasks'); },
  'dept-tasks': (el) => { state.f = { ...state.f, department: el.dataset.dept, section: '', quick: '', status: '', assignee: '' }; go('tasks'); },
  'user-tasks': (el) => { state.f = { section: '', quick: '', search: '', department: '', priority: '', status: '', assignee: el.dataset.id }; go('tasks'); },
  'set-usection': (el) => { state.uf.section = el.dataset.value; renderUsersPage(); },
  'set-urole': (el) => { state.uf.role = el.dataset.value; renderUsersPage(); },
  'new-user': () => openUserForm(null),
  'edit-user': (el) => openUserForm(state.users.find((u) => u.id === Number(el.dataset.id))),
  'gen-password': () => { const i = $('#user-form [name=password]'); i.value = genPassword(); i.focus(); },
  'due-quick': (el) => { $('#due-input').value = el.dataset.days === '' ? '' : plusDays(Number(el.dataset.days)); },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  if (el.dataset.action === 'open-task' && ev.target.closest('select')) return;
  const fn = actions[el.dataset.action];
  if (fn) { ev.preventDefault(); fn(el); }
});

let searchTimer;
document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.dataset.filter === 'search') { state.f.search = t.value; clearTimeout(searchTimer); searchTimer = setTimeout(renderTaskResults, 150); }
  if (t.dataset.ufilter === 'search') { state.uf.search = t.value; clearTimeout(searchTimer); searchTimer = setTimeout(renderUserResults, 150); }
});
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset.filter && t.dataset.filter !== 'search') { state.f[t.dataset.filter] = t.value; renderTaskResults(); }
  if (t.dataset.statusSelect) setStatus(Number(t.dataset.statusSelect), t.value);
  if (t.id === 'assign-select') updateAssignHint();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { if (!$('#modal').classList.contains('hidden')) closeModal(); else closeDrawer(); }
  if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && ev.target.closest('#comment-form')) $('#comment-form').requestSubmit();
  if (ev.key === 'Enter' && ev.target.matches('.task-line, .tcard')) ev.target.click();
});

/* drag & drop on the board */
let dragId = null;
document.addEventListener('dragstart', (ev) => {
  const card = ev.target.closest && ev.target.closest('.tcard'); if (!card) return;
  dragId = Number(card.dataset.id); card.classList.add('dragging');
  ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', String(dragId));
});
document.addEventListener('dragend', () => { dragId = null; $$('.dragging').forEach((c) => c.classList.remove('dragging')); $$('.drop').forEach((c) => c.classList.remove('drop')); });
document.addEventListener('dragover', (ev) => {
  const col = ev.target.closest && ev.target.closest('[data-drop]'); if (!col || dragId == null) return;
  ev.preventDefault(); $$('.drop').forEach((c) => c !== col && c.classList.remove('drop')); col.classList.add('drop');
});
document.addEventListener('drop', (ev) => {
  const col = ev.target.closest && ev.target.closest('[data-drop]'); if (!col || dragId == null) return;
  ev.preventDefault(); col.classList.remove('drop'); setStatus(dragId, col.dataset.drop);
});

boot();
