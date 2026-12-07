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
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  clip: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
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
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  building: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5"/><path d="M9 10h.01M15 10h.01"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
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
const isManager = () => state.me && state.me.role === 'manager';
const needsPerson = (t) => t.assigned_to == null;
// A manager may pick the person for tasks sent to their department (and change people they picked).
const canPickPerson = (t) => isAdmin() || t.assigned_by === state.me.id
  || (isManager() && t.section === state.me.section && t.department === state.me.department && t.assigned_to !== state.me.id && (needsPerson(t) || t.routed_by === state.me.id));
const COMPANY = () => (state.meta && state.meta.company_domain) || 'frpmanholecover.com';
const isCompanyEmail = (v) => String(v || '').toLowerCase().endsWith('@' + COMPANY());
const needsBadge = (sm = '') => `<span class="needs ${sm}">${icon('users', 'sm')}Needs a person</span>`;
const assigneeCell = (t, sub) => (needsPerson(t) ? needsBadge() : person(t.assignee_name, sub));

// Phones and tablets (including an iPad that pretends to be a Mac).
const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
async function api(method, url, body) {
  const init = { method, credentials: 'same-origin', headers: IS_MOBILE ? { 'X-Client-Mobile': '1' } : {} };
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
  if (IS_MOBILE) {
    const n = $('#device-note');
    n.innerHTML = `${icon('monitor')}<span><b>On a phone?</b> Only admins can log in here. Everyone else, please log in from a computer.</span>`;
    n.classList.remove('hidden');
  }
  try { const { user } = await api('GET', '/api/me'); await afterLogin(user); }
  catch { show('login-view'); $('#login-form [name=username]').focus(); }
}

let signupLinked = false;
function renderAdminPick() {
  $('#login-username').placeholder = `name@${COMPANY()}`;
  $('#signup-email').placeholder = `name@${COMPANY()}`;
  $('#signup-section').innerHTML = options(state.meta.sections, '', 'Choose…');
  $('#signup-dept').innerHTML = options(state.meta.departments, '', 'Choose…');
  if (!signupLinked) { signupLinked = true; linkUnits($('#signup-form'), () => $('#signup-section').value, $('#signup-dept'), $('#signup-dept-word')); }
}
function showAuth(which) {
  for (const id of ['login-form', 'signup-form', 'signup-done']) $('#' + id).classList.toggle('hidden', id !== which);
  const first = $(`#${which} input, #${which} button`);
  if (first) first.focus();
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
  if (r === 'admin') items.push(['depts', 'Departments', 'building'], ['users', 'People', 'users']);
  if (r === 'manager') items.push(['users', 'My Team', 'users']);
  items.push(['requests', 'Requests', 'message']);
  return items;
}
// Sections: Office and Factory have departments; Marketing has regions (added by admins).
const REGION_SECTION = () => (state.meta && state.meta.region_section) || 'Marketing';
const isRegional = (s) => s === REGION_SECTION();
const unitsOf = (s) => (!s ? [...state.meta.departments, ...(state.meta.regions || [])] : isRegional(s) ? (state.meta.regions || []) : state.meta.departments);
const unitWord = (s) => (isRegional(s) ? 'Region' : 'Department');
const secIcon = (s) => (s === 'Office' ? 'office' : s === 'Factory' ? 'factory' : 'globe');
// Departments that no longer exist but still have people or tasks (e.g. after one was removed).
const leftoverUnits = (section) => {
  const known = new Set(unitsOf(section));
  const seen = [...state.tasks.filter((t) => t.section === section && isOpen(t)).map((t) => t.department),
    ...state.users.filter((u) => u.section === section && u.role !== 'admin').map((u) => u.department)];
  return [...new Set(seen)].filter((d) => d && !known.has(d));
};
const unitName = (section, d) => (unitsOf(section).includes(d) ? d : `${d} (removed)`);
const secClass = (s) => (s === 'Office' ? 'sec-office' : s === 'Factory' ? 'sec-factory' : 'sec-marketing');
const sectionTabs = () => [['', 'All', 'layers'], ...state.meta.sections.map((s) => [s, s, secIcon(s)])];
function unitOptions(section, chosen) {
  const list = unitsOf(section);
  if (isRegional(section) && !list.length) return `<option value="">No regions yet${isAdmin() ? ' — add one on the Departments page' : ''}</option>`;
  return options(list, list.includes(chosen) ? chosen : '', `Choose a ${unitWord(section).toLowerCase()}…`);
}
// When the section changes, refill the department/region list and its label.
function linkUnits(form, getSection, select, word, { blankAll = '' } = {}) {
  const fill = () => {
    const sec = getSection(); const keep = select.value;
    const list = unitsOf(sec);
    if (blankAll) select.innerHTML = options(list, list.includes(keep) ? keep : '', !sec ? blankAll : `All ${isRegional(sec) ? 'regions' : 'departments'}`);
    else select.innerHTML = unitOptions(sec, keep);
    if (word) word.textContent = sec ? unitWord(sec) : 'Department / region';
  };
  form.addEventListener('change', (ev) => { if (ev.target.name === 'section') fill(); });
  return fill;
}
async function reloadMeta() { try { state.meta = await api('GET', '/api/meta'); } catch { /* keep the old one */ } }
const roleLine = (u) => (u.role === 'admin' ? 'Admin · All sections' : `${cap(u.role)} · ${u.section} · ${u.department}`);

function renderShell() {
  const me = state.me;
  $('#side-nav').innerHTML = navItems().map(([k, l, ic]) =>
    `<button class="nav-item" data-action="go" data-page="${k}">${icon(ic)}<span>${l}</span>${k === 'tasks' ? '<span class="count" id="nav-count"></span>' : ''}</button>`).join('')
    + `<button class="nav-item" data-action="notifications" id="side-bell">${icon('bell')}<span>Notifications</span><span class="count"></span></button>`
    + `<button class="nav-item" data-action="broadcast">${icon('megaphone')}<span>Broadcast</span></button>`;
  $('#bottom-nav').innerHTML = navItems().map(([k, l, ic]) =>
    `<button data-action="go" data-page="${k}">${icon(ic, 'lg')}<span>${l}</span></button>`).join('') +
    `<button data-action="account">${icon('user', 'lg')}<span>Me</span></button>`;
  $('#side-foot').innerHTML = `
    <div class="me-card">${avatar(me.name)}<div><div class="name">${esc(me.name)}</div><div class="role">${esc(roleLine(me))}</div></div></div>
    <button class="nav-item" data-action="change-password">${icon('key')}<span>Change password</span></button>
    <button class="nav-item" data-action="logout">${icon('logout')}<span>Log out</span></button>`;
  $('#mobile-avatar').innerHTML = avatar(me.name);
  $('#mobile-bell').innerHTML = icon('bell');
  lastUnread = null;
  pollNotifications();
}

async function loadData() {
  try {
    const jobs = [api('GET', '/api/tasks'), api('GET', '/api/broadcasts').catch(() => [])];
    if (isStaff()) jobs.push(api('GET', '/api/assignable'), api('GET', '/api/users'));
    const [tasks, broadcasts, assignable = [], users = []] = await Promise.all(jobs);
    state.tasks = tasks; state.assignable = assignable; state.users = users; state.broadcasts = broadcasts;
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
  else if (state.page === 'requests') renderRequestsPage();
  else if (state.page === 'depts' && isAdmin()) renderDeptPage();
  else { state.page = 'dashboard'; renderDashboard(); }
}
async function refresh() {
  await loadData();
  if (state.page === 'tasks') renderTaskResults(); else render();
  if (state.openTaskId && !$('#drawer').classList.contains('hidden')) openTask(state.openTaskId, true);
  pollNotifications();
}

/* ================================================================ dashboard */
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function statCards(T) {
  const items = [
    ['all', 'Total tasks', T.length, 'layers', 'feature'],
    ['Pending', 'To do', T.filter((t) => t.status === 'Pending').length, 'circle', 'todo'],
    ['In Progress', 'In progress', T.filter((t) => t.status === 'In Progress').length, 'play', 'prog'],
    ['Completed', 'Done', T.filter((t) => t.status === 'Completed').length, 'checkCircle', 'done'],
    ['overdue', 'Late', T.filter(isOverdue).length, 'alert', 'alert'],
  ];
  return `<div class="stats">${items.map(([k, l, n, ic, c]) => `
    <button class="stat ${c}" data-action="stat" data-key="${esc(k)}">
      <span class="stat-ic">${icon(ic, 'lg')}</span><span><div class="num">${n}</div><div class="lbl">${l}</div></span>
    </button>`).join('')}</div>`;
}

// Flagged to the managers and admins for being pending more than 3 working days.
const flagTag = (t) => (t.flagged_at && isOpen(t) ? ` <span class="flag-tag" title="Pending more than 3 working days. The department's managers and the admins were told.">${icon('alert', 'sm')}Flagged</span>` : '');
const notifIcon = (k) => (k === 'request' ? 'message' : k === 'file' ? 'clip' : k === 'stale' ? 'alert' : k === 'broadcast' ? 'megaphone' : 'shield');
const clipTag = (t) => (t.file_count ? ` <span class="clip-tag" title="${plural(t.file_count, 'file')} shared on this task">${icon('clip', 'sm')}${t.file_count}</span>` : '');
const fileSize = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
const MAX_FILE_MB = 4;
function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => reject(new Error(`Could not read “${file.name}”`));
    r.readAsDataURL(file);
  });
}
// Upload files to a task one by one. Returns how many were shared.
async function uploadFiles(taskId, files) {
  let ok = 0;
  for (const f of files) {
    if (f.size > MAX_FILE_MB * 1048576) { toast(`“${f.name}” is too big. Files can be up to ${MAX_FILE_MB} MB.`, 'alert'); continue; }
    if (!f.size) { toast(`“${f.name}” is empty`, 'alert'); continue; }
    try { await api('POST', `/api/tasks/${taskId}/files`, { name: f.name, type: f.type, data: await readAsBase64(f) }); ok++; }
    catch (e) { toast(e.message, 'alert'); }
  }
  return ok;
}
function taskLine(t) {
  const who = state.me.role === 'employee' ? `From ${t.assigner_name}` : needsPerson(t) ? 'Needs a person' : t.assignee_name;
  const step = NEXT_STEP[t.status];
  const mine = t.assigned_to === state.me.id || isAdmin() || t.assigned_by === state.me.id;
  return `<div class="task-line" data-action="open-task" data-id="${t.id}">
    <span class="bar p-${cls(t.priority)}"></span>
    <div class="info"><div class="t">${esc(t.title)}${clipTag(t)}${flagTag(t)}</div><div class="s">${esc(who)} · ${esc(t.department)}</div></div>
    ${dueChip(t)}
    ${needsPerson(t) && canPickPerson(t) ? `<button class="quick solid" data-action="pick-person" data-id="${t.id}">${icon('user', 'sm')}Assign</button>`
      : step && mine ? `<button class="quick" data-action="quick-status" data-id="${t.id}" data-status="${step[0]}">${icon(step[2], 'sm')}${step[1]}</button>` : ''}
  </div>`;
}

/* ---------------------------------------------------------------- Departments (admins) */
// Every department's pending work at once: one card per section + department.
function renderDeptPage() {
  const df = state.df || (state.df = { section: '' });
  const order = (t) => [isOverdue(t) ? 0 : 1, t.due_date || '9999-12-31', -t.id];
  const byOrder = (a, b) => { const x = order(a), y = order(b); return x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0) || x[2] - y[2]; };
  const groups = [];
  for (const section of state.meta.sections) {
    if (df.section && df.section !== section) continue;
    for (const department of [...unitsOf(section), ...leftoverUnits(section)]) {
      const open = state.tasks.filter((t) => isOpen(t) && t.section === section && t.department === department).sort(byOrder);
      groups.push({ section, department, open, managers: managersOf(section, department) });
    }
  }
  const busy = groups.filter((g) => g.open.length).sort((a, b) => b.open.filter(isOverdue).length - a.open.filter(isOverdue).length || b.open.length - a.open.length);
  const quiet = groups.filter((g) => !g.open.length);
  const total = busy.reduce((n, g) => n + g.open.length, 0);
  const late = busy.reduce((n, g) => n + g.open.filter(isOverdue).length, 0);
  const card = (g) => {
    const lateN = g.open.filter(isOverdue).length, needN = g.open.filter(needsPerson).length;
    const shown = g.open.slice(0, 8);
    return `<section class="card dept-card">
      <header class="dept-head">
        <span class="dept-ic ${secClass(g.section)}">${icon(secIcon(g.section))}</span>
        <div class="dept-title"><h3>${esc(unitName(g.section, g.department))}</h3><div class="muted small">${esc(g.section)} · ${g.managers.length ? `Manager: ${esc(g.managers.map((m) => m.name).join(', '))}` : 'No manager yet'}</div></div>
        <div class="dept-counts"><span class="badge">${g.open.length} pending</span>${lateN ? `<span class="badge late">${lateN} late</span>` : ''}${needN ? `<span class="badge wait">${needN} need a person</span>` : ''}</div>
      </header>
      <div class="dept-list">${shown.map(taskLine).join('')}</div>
      ${g.open.length > shown.length ? `<button class="btn sm ghost block" data-action="dept-open" data-section="${esc(g.section)}" data-dept="${esc(g.department)}">Show all ${g.open.length} tasks</button>` : ''}
    </section>`;
  };
  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>Departments</h1><p>${total ? `${plural(total, 'pending task')} across ${plural(busy.length, 'department')}${late ? ` · <b>${late} late</b>` : ''}` : 'No pending tasks anywhere 🎉'}</p></div>
      <div class="head-actions"><button class="btn" data-action="regions">${icon('globe')} Marketing regions</button>
        <button class="btn primary" data-action="new-task">${icon('plus')} Give a task</button></div>
    </div>
    <div class="toolbar-row"><div class="seg" role="group" aria-label="Section">${sectionTabs().map(([v, l, ic]) =>
      `<button data-action="set-dsection" data-value="${v}" class="${df.section === v ? 'active' : ''}">${icon(ic, 'sm')} ${l}</button>`).join('')}</div></div>
    ${(!df.section || isRegional(df.section)) && !(state.meta.regions || []).length ? `<div class="help-tip">${icon('globe')}<span><b>Marketing works by region.</b> Add your regions (for example North, South, Gujarat) so you can put people and tasks in them.</span>
      <button class="btn sm primary" data-action="regions">${icon('plus', 'sm')} Add a region</button></div>` : ''}
    <div class="dept-grid">${busy.map(card).join('')}</div>
    ${quiet.length ? `<div class="card dept-quiet"><p class="label-sm">${icon('checkCircle', 'sm')} Nothing pending</p>
      <div class="chips">${quiet.map((g) => `<span class="chip static">${icon(secIcon(g.section), 'sm')} ${esc(g.department)} <span class="muted">· ${esc(g.section)}</span></span>`).join('')}</div></div>` : ''}`;
}

function progressCard(T) {
  const done = T.filter((t) => t.status === 'Completed').length;
  const pct = T.length ? Math.round((done / T.length) * 100) : 0;
  const shades = { Pending: 'var(--navy-200)', 'In Progress': 'var(--yellow)', 'On Hold': 'var(--red)', Completed: 'var(--green)' };
  let at = 0;
  const segs = T.length ? ['Completed', 'In Progress', 'On Hold', 'Pending'].map((s) => {
    const from = at; at += (T.filter((t) => t.status === s).length / T.length) * 360;
    return `${shades[s]} ${from}deg ${at}deg`;
  }).join(', ') : 'var(--navy-100) 0deg 360deg';
  const msg = !T.length ? 'No tasks yet' : pct === 100 ? 'Everything is done! 🎉' : pct >= 60 ? 'Great progress — keep going! 💪' : 'Let\'s get things moving 🚀';
  return `<div class="card card-pad">
    <div class="card-head"><h3>${icon('checkCircle')} Progress</h3></div>
    <div class="ring-wrap">
      <div class="ring" style="background:conic-gradient(${segs})">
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
  const waiting = T.filter((t) => needsPerson(t) && isOpen(t)).sort(byUrgency);
  const waitingCard = waiting.length ? `<div class="card card-pad needs-card">
      <div class="card-head"><h3>${icon('building')} ${me.role === 'manager' ? 'New tasks for your department' : 'Waiting for a manager to assign'}</h3>
      <button class="link-btn" data-action="stat" data-key="unassigned">See all →</button></div>
      ${me.role === 'manager' ? '<p class="muted small" style="margin:-6px 0 10px">An admin gave these to your department. Tap <b>Assign</b> and type the name of who should do it.</p>' : ''}
      ${waiting.slice(0, 6).map(taskLine).join('')}
    </div>` : '';

  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>${greeting()}, ${esc(firstName(me.name))} <span class="wave">👋</span></h1><p>${esc(sub)}</p></div>
      <div class="head-actions">
        <button class="btn" data-action="download">${icon('download')} Download progress</button>
        ${isStaff() ? `<button class="btn primary" data-action="new-task">${icon('plus')} Give a task</button>` : `<button class="btn" data-action="go" data-page="tasks">${icon('tasks')} Open my tasks</button>
        <button class="btn primary" data-action="new-task">${icon('plus')} Create task</button>`}
      </div>
    </div>
    ${broadcastBanner()}
    ${statCards(T)}
    ${waitingCard}
    <div class="dash-grid">${main}${progressCard(T)}</div>
    ${extra}`;
}

// ---- broadcasts from the admins: shown on everyone's Home page until they close it (last 14 days)
const hiddenBroadcasts = () => { try { return JSON.parse(localStorage.getItem('bc-hidden-' + state.me.id) || '[]'); } catch { return []; } };
function broadcastBanner() {
  const since = Date.now() - 14 * 864e5, hidden = hiddenBroadcasts();
  const list = (state.broadcasts || []).filter((b) => !hidden.includes(b.id) && parseSql(b.created_at) > since).slice(0, 3);
  return list.map((b) => `<div class="broadcast-banner">
      <span class="bc-ic">${icon('megaphone')}</span>
      <div class="bc-text"><div class="bc-from">Broadcast from ${esc(b.sender_name)} ${audTag(b)}<span class="muted small">· ${esc(timeAgo(b.created_at))}</span></div><div class="bc-body">${esc(b.body)}</div></div>
      <button class="icon-btn" data-action="hide-broadcast" data-id="${b.id}" title="Close" aria-label="Close this broadcast">${icon('x')}</button>
    </div>`).join('');
}
const canBroadcast = () => isAdmin() || state.me.department === 'HR';
const AUDIENCES = [['All', 'All', 'users'], ['Office', 'Office', 'office'], ['Factory', 'Factory', 'factory'], ['Marketing', 'Marketing', 'globe']];
const audTag = (b) => `<span class="aud-tag">${b.audience && b.audience !== 'All' ? `To ${esc(b.audience)}` : 'To all'}</span>`;
async function openBroadcast() {
  let list;
  try { list = await api('GET', '/api/broadcasts'); } catch (e) { return handleError(e); }
  const can = canBroadcast();
  const canRemove = (b) => isAdmin() || (can && b.created_by === state.me.id);
  openModal(`
    ${modalHead('Broadcast', can ? 'Choose who gets it: everybody, or one section. The admins always get a copy.' : 'Messages from the admins and HR.')}
    <div class="modal-body">
      ${can ? `<form id="bc-form" novalidate>
        <p class="label-sm" style="margin:0 0 8px">Send to</p>
        <div class="seg aud-seg" role="radiogroup" aria-label="Send to">${AUDIENCES.map(([v, l, ic], i) =>
          `<button type="button" role="radio" data-aud="${v}" class="${i === 0 ? 'active' : ''}" aria-checked="${i === 0}">${icon(ic, 'sm')} ${l}</button>`).join('')}</div>
        <textarea name="body" rows="4" maxlength="2000" placeholder="Type your message, e.g. The factory is closed on Friday for Diwali." aria-label="Broadcast message"></textarea>
        <p class="form-error" id="form-error"></p>
        <button type="submit" class="btn primary" id="bc-send">${icon('send', 'sm')} Send to everyone</button>
      </form>
      <p class="label-sm" style="margin-top:22px">Sent before</p>` : ''}
      <div class="bc-list">${list.length ? list.map((b) => `<div class="bc-row" data-id="${b.id}">
          <span class="bc-ic sm">${icon('megaphone', 'sm')}</span>
          <div class="bc-text"><div class="bc-body">${esc(b.body)}</div><div class="muted small">${audTag(b)} ${esc(b.sender_name)} · ${esc(timeAgo(b.created_at))}</div></div>
          ${canRemove(b) ? `<button type="button" class="btn sm ghost" data-bc="delete" title="Remove for everyone">${icon('trash', 'sm')}</button>` : ''}
        </div>`).join('') : emptyInline('No broadcasts yet.')}</div>
    </div>`, 'sm');
  const err = $('#form-error');
  let audience = 'All';
  if (can) $('#bc-form textarea').focus();
  if (can) $('.aud-seg').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-aud]'); if (!b) return;
    audience = b.dataset.aud;
    $$('.aud-seg [data-aud]').forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', String(x === b)); });
    $('#bc-send').innerHTML = `${icon('send', 'sm')} ${audience === 'All' ? 'Send to everyone' : `Send to ${audience}`}`;
  });
  if (can) $('#bc-form').addEventListener('submit', async (ev) => {
    ev.preventDefault(); err.textContent = '';
    const body = ev.target.body.value.trim();
    if (!body) { err.textContent = 'Please type a message'; return; }
    const btn = ev.target.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const r = await api('POST', '/api/broadcasts', { body, audience });
      toast(`Broadcast sent to ${(r.sent_to === 1 ? '1 person' : r.sent_to + ' people')} 📢`, 'megaphone');
      closeModal(); await refresh();
    } catch (e) { err.textContent = e.message; btn.disabled = false; }
  });
  $('.bc-list').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-bc=delete]'); if (!b) return;
    const id = b.closest('.bc-row').dataset.id;
    if (!(await confirmDialog('Remove this broadcast?', 'It disappears for everybody, including from their notifications.', 'Remove'))) return openBroadcast();
    try { await api('DELETE', `/api/broadcasts/${id}`); toast('Broadcast removed', 'check'); await refresh(); openBroadcast(); } catch (e) { handleError(e); }
  });
}

function byUrgency(a, b) {
  const pr = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
  return (a.due_date || '9999').localeCompare(b.due_date || '9999') || pr[a.priority] - pr[b.priority];
}
const sumoCheer = (title, msg) => `<div class="sumo-cheer"><img src="/sumo-sm.webp" alt="" width="240" height="374"><div><h3>${esc(title)}</h3><p class="muted">${esc(msg)}</p></div></div>`;
const emptyInline = (msg) => `<div class="empty-inline">${icon('sparkle')}<span>${esc(msg)}</span></div>`;

function sectionCards(T) {
  return `<div class="split-2 split-3">${state.meta.sections.map((s) => {
    const L = T.filter((t) => t.section === s);
    const done = L.filter((t) => !isOpen(t)).length;
    const pct = L.length ? Math.round((done / L.length) * 100) : 0;
    return `<div class="card card-pad section-card sec-card-${secClass(s).slice(4)}" data-action="section-tasks" data-section="${s}">
      <div class="big-ic ${secClass(s)}">${icon(secIcon(s), 'lg')}</div>
      <div style="flex:1">
        <h3>${s}</h3>
        <div class="mini-stats"><span><b>${L.filter(isOpen).length}</b>open</span><span><b>${done}</b>done</span><span><b>${L.filter(isOverdue).length}</b>late</span></div>
        <div class="progress ${pct === 100 ? 'full' : ''}"><i style="width:${pct}%"></i></div>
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
      <td class="hide-sm"><div class="bar-cell"><div class="progress ${pct === 100 ? 'full' : ''}"><i style="width:${pct}%"></i></div><span>${pct}%</span></div></td>
    </tr>`;
  }).join('');
  return `<div class="card">
    <div class="card-pad" style="padding-bottom:6px"><div class="card-head" style="margin:0"><h3>${icon('layers')} Departments</h3><span class="muted small">Tap a department to see its tasks</span></div></div>
    <div class="table-wrap"><table class="table">
      <thead><tr><th>Department</th><th>Office open</th><th>Factory open</th><th>Late</th><th class="hide-sm">Done</th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>${regionTable(T)}`;
}
function regionTable(T) {
  const regions = state.meta.regions || [];
  const rows = regions.map((r) => {
    const L = T.filter((t) => isRegional(t.section) && t.department === r);
    const done = L.filter((t) => !isOpen(t)).length;
    const pct = L.length ? Math.round((done / L.length) * 100) : 0;
    const m = managersOf(REGION_SECTION(), r);
    return `<tr class="clickable" data-action="dept-tasks" data-dept="${esc(r)}" data-section="${esc(REGION_SECTION())}">
      <td class="t">${esc(r)}</td><td>${m.length ? esc(m.map((x) => x.name).join(', ')) : '<span class="muted">No manager yet</span>'}</td>
      <td>${L.filter(isOpen).length}</td><td>${L.filter(isOverdue).length || '—'}</td>
      <td class="hide-sm"><div class="bar-cell"><div class="progress ${pct === 100 ? 'full' : ''}"><i style="width:${pct}%"></i></div><span>${pct}%</span></div></td>
    </tr>`;
  }).join('');
  return `<div class="card" style="margin-top:18px">
    <div class="card-pad" style="padding-bottom:6px"><div class="card-head" style="margin:0"><h3>${icon('globe')} Marketing regions</h3><button class="link-btn" data-action="regions">${regions.length ? 'Add or change regions →' : 'Add a region →'}</button></div></div>
    ${regions.length ? `<div class="table-wrap"><table class="table">
      <thead><tr><th>Region</th><th>Manager</th><th>Open</th><th>Late</th><th class="hide-sm">Done</th></tr></thead>
      <tbody>${rows}</tbody></table></div>` : `<div class="card-pad" style="padding-top:4px">${emptyInline('No regions yet. Add regions like North, South or Gujarat to split Marketing.')}</div>`}</div>`;
}

function teamCard(T) {
  const team = state.users.filter((u) => u.role === 'employee' && u.active);
  const rows = team.map((u) => {
    const L = T.filter((t) => t.assigned_to === u.id);
    return `<tr class="clickable" data-action="user-tasks" data-id="${u.id}">
      <td>${person(u.name, u.username)}</td>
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
  if (isStaff()) quick.push(['unassigned', 'Needs a person']);
  const counts = { unassigned: state.tasks.filter(needsPerson).length, '': state.tasks.length, overdue: state.tasks.filter(isOverdue).length, today: state.tasks.filter((t) => isOpen(t) && t.due_date === todayStr()).length, week: state.tasks.filter((t) => dueSoon(t, 7)).length, mine: state.tasks.filter((t) => t.assigned_to === me.id).length };

  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>${me.role === 'employee' ? 'My Tasks' : 'Tasks'}</h1><p id="task-count"></p></div>
      <div class="head-actions">
        <div class="seg sm" role="group" aria-label="View">
          <button data-action="set-view" data-view="board" class="${state.view === 'board' ? 'active' : ''}">${icon('board', 'sm')} Board</button>
          <button data-action="set-view" data-view="list" class="${state.view === 'list' ? 'active' : ''}">${icon('list', 'sm')} List</button>
        </div>
        <button class="btn" data-action="download" title="Download progress">${icon('download')}<span class="hide-xs"> Download</span></button>
        <button class="btn primary" data-action="new-task">${icon('plus')} ${isStaff() ? 'Give a task' : 'Create task'}</button>
      </div>
    </div>
    ${me.role === 'employee' && state.view === 'board' && !localStorage.getItem('tt_tip_board') ? `
      <div class="help-tip">${icon('sparkle')}<span><b>Tip:</b> tap <b>Start</b> when you begin a task and <b>Done</b> when you finish. You can also drag cards between columns.</span>
      <button class="icon-btn x" data-action="hide-tip" aria-label="Hide tip">${icon('x')}</button></div>` : ''}
    <div class="toolbar-row">
      <div class="seg" role="group" aria-label="Section">
        ${sectionTabs().map(([v, l, ic]) =>
          `<button data-action="set-section" data-value="${v}" class="${f.section === v ? 'active' : ''}">${icon(ic, 'sm')} ${l}</button>`).join('')}
      </div>
      <div class="chips">${quick.map(([v, l]) => `<button class="chip ${f.quick === v ? 'active' : ''}" data-action="set-quick" data-value="${v}">${l} <span class="n">${counts[v]}</span></button>`).join('')}</div>
    </div>
    <div class="filters">
      <label class="search">${icon('search')}<input type="search" data-filter="search" placeholder="Search tasks…" value="${esc(f.search)}" aria-label="Search tasks"></label>
      ${me.role === 'admin' ? `<select data-filter="department" aria-label="${f.section ? unitWord(f.section) : 'Department or region'}">${options(unitsOf(f.section), f.department, f.section ? `All ${isRegional(f.section) ? 'regions' : 'departments'}` : 'All departments & regions')}</select>` : ''}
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
    (f.quick !== 'mine' || t.assigned_to === state.me.id) &&
    (f.quick !== 'unassigned' || needsPerson(t)));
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
  const msg = { employee: ['No tasks yet 🎉', 'When your manager gives you a task, it will show up here. You can also create your own tasks.'],
    manager: ['No tasks yet', 'Give your first task to someone in your team.'],
    admin: ['No tasks yet', state.assignable.length ? 'Give the first task to a manager or employee.' : 'Start by adding people on the People page, then give them tasks.'] }[state.me.role];
  return `<div class="empty"><img src="/sumo-sm.webp" class="empty-sumo" alt="" width="240" height="374"><h3>${msg[0]}</h3><p>${msg[1]}</p>
    ${!isStaff() ? `<button class="btn primary" data-action="new-task">${icon('plus')} Create task</button>`
      : isManager() || state.assignable.length ? `<button class="btn primary" data-action="new-task">${icon('plus')} Give a task</button>`
      : `<button class="btn primary" data-action="go" data-page="users">${icon('users')} Add people</button>`}</div>`;
}

function taskCard(t) {
  const step = NEXT_STEP[t.status];
  const who = state.me.role === 'employee' ? person(t.assigner_name, 'gave this task') : assigneeCell(t, t.section);
  return `<article class="tcard ${isOpen(t) ? '' : 'is-done'}" draggable="true" data-action="open-task" data-id="${t.id}">
    <div class="tcard-top"><span class="badge p-${cls(t.priority)}">${icon('flag', 'sm')}${esc(t.priority)}</span>${flagTag(t)}<span class="tag">${esc(t.department)}</span></div>
    <h4>${esc(t.title)}${clipTag(t)}</h4>
    ${dueChip(t)}
    <div class="tcard-foot">${who}
      ${needsPerson(t) && canPickPerson(t) ? `<button class="quick solid" data-action="pick-person" data-id="${t.id}">${icon('user', 'sm')}Assign</button>`
        : step ? `<button class="quick ${step[0] === 'Completed' ? 'solid' : ''}" data-action="quick-status" data-id="${t.id}" data-status="${step[0]}">${icon(step[2], 'sm')}${step[1]}</button>` : ''}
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
      <td><div class="t">${esc(t.title)}${clipTag(t)}</div><div class="s">${esc(t.section)} · ${esc(t.department)}</div></td>
      <td class="hide-sm">${emp ? person(t.assigner_name, cap(t.assigner_role)) : assigneeCell(t, cap(t.assignee_role))}</td>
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
  // Show the change straight away; the server confirms it a moment later.
  if (t) {
    t.status = status;
    if (state.page === 'tasks') renderTaskResults(); else render();
    document.querySelectorAll(`.status-picker [data-id="${id}"]`).forEach((b) => b.classList.toggle('active', b.dataset.status === status));
  }
  try {
    await api('PUT', `/api/tasks/${id}`, { status });
    toast(status === 'Completed' ? 'Nice work! Task marked as done 🎉' : `Moved to “${status === 'Pending' ? 'To do' : status}”`, status === 'Completed' ? 'checkCircle' : 'check');
    await refresh();
  } catch (e) { handleError(e); refresh(); }
}

/* ================================================================ task drawer */
async function openTask(id, silent) {
  let t;
  try { t = await api('GET', `/api/tasks/${id}`); } catch (e) { return handleError(e); }
  state.openTaskId = id; state.openRequestId = null;
  const d = dueInfo(t);
  $('#drawer-panel').innerHTML = `
    <div class="drawer-top"><span class="tid">Task #${t.id}</span><button class="icon-btn" data-action="close-drawer" aria-label="Close">${icon('x')}</button></div>
    <div class="drawer-body">
      <h2>${esc(t.title)}</h2>
      <div class="badge-row">
        <span class="badge p-${cls(t.priority)}">${icon('flag', 'sm')}${esc(t.priority)} priority</span>
        <span class="tag ${secClass(t.section)}">${icon(secIcon(t.section), 'sm')}${esc(t.section)}</span>
        <span class="tag">${esc(t.department)}</span>
      </div>
      <p class="label-sm">Status — tap to change</p>
      <div class="status-picker">${state.meta.statuses.map((s) =>
        `<button class="${t.status === s ? 'active' : ''}" data-action="drawer-status" data-id="${t.id}" data-status="${esc(s)}">${icon(STATUS_ICON[s])}${esc(s === 'Pending' ? 'To do' : s)}</button>`).join('')}</div>
      <div class="info-list">
        <div><div class="k">${icon('user', 'sm')} Given to</div><div class="v">${needsPerson(t) ? `${needsBadge()}<br><span class="muted small">Sent to the ${esc(t.department)} department — its manager picks the person.</span>` : person(t.assignee_name, cap(t.assignee_role) + (t.router_name ? ` · picked by ${t.router_name}` : ''))}</div></div>
        <div><div class="k">${icon('send', 'sm')} Given by</div><div class="v">${person(t.assigner_name, cap(t.assigner_role))}</div></div>
        <div><div class="k">${icon('calendar', 'sm')} Due date</div><div class="v">${fmtDate(t.due_date)} ${t.due_date && isOpen(t) ? `<br><span class="due ${d.cls}">${esc(d.text)}</span>` : ''}</div></div>
        <div><div class="k">${icon('clock', 'sm')} Created</div><div class="v">${esc(timeAgo(t.created_at))}</div></div>
      </div>
      <p class="label-sm">Details</p>
      ${t.description ? `<div class="desc">${esc(t.description)}</div>` : `<p class="muted" style="margin:0 0 22px">No extra details were added.</p>`}
      <div class="files-head"><p class="label-sm">${icon('clip', 'sm')} Files</p>
        <label class="btn sm" id="file-add-btn">${icon('plus', 'sm')} Attach a file<input type="file" id="file-input" multiple hidden></label></div>
      <div class="file-list">${t.files.length ? t.files.map((f) => `<div class="file-row">
          <span class="file-ic">${icon(/pdf/.test(f.type) ? 'pdf' : /sheet|excel|csv/.test(f.type) ? 'sheet' : 'clip', 'sm')}</span>
          <div class="file-info"><a href="/api/files/${f.id}" download="${esc(f.name)}" class="file-name">${esc(f.name)}</a>
            <div class="muted small">${esc(fileSize(f.size))} · ${esc(f.uploaded_by_name)} · ${esc(timeAgo(f.created_at))}</div></div>
          <a class="btn sm ghost" href="/api/files/${f.id}" download="${esc(f.name)}" title="Download">${icon('download', 'sm')}</a>
          ${f.can_remove ? `<button class="btn sm ghost" data-action="remove-file" data-id="${f.id}" data-task="${t.id}" data-name="${esc(f.name)}" title="Remove">${icon('trash', 'sm')}</button>` : ''}
        </div>`).join('') : `<p class="muted small file-empty">No files yet. Attach drawings, photos, PDFs or sheets for this task (up to ${MAX_FILE_MB} MB each) — everyone on the task can download them here.</p>`}</div>
      <p class="label-sm">Updates &amp; comments</p>
      <div class="timeline">${t.comments.length ? t.comments.map((c) => {
        const sys = /^(Status changed:|Assigned to |Given to the |📎 Shared a file: |Removed the file: )/.test(c.body);
        return `<div class="tl-item ${sys ? 'system' : ''}">${avatar(c.user_name, 'sm')}<div class="bubble">
          <div class="meta"><b>${esc(c.user_name)}</b> · ${esc(timeAgo(c.created_at))}</div><div class="body">${esc(c.body)}</div></div></div>`;
      }).join('') : `<p class="muted" style="margin:0">No updates yet. Write the first one below.</p>`}</div>
      <form class="comment-box" id="comment-form">
        <textarea name="body" maxlength="2000" required placeholder="Write an update…" aria-label="Write an update"></textarea>
        <button class="btn primary" type="submit" aria-label="Send">${icon('send')}</button>
      </form>
    </div>
    ${t.can_manage ? `<div class="drawer-foot">
      <button class="btn ghost" data-action="delete-task" data-id="${t.id}">${icon('trash')} Delete</button>
      ${needsPerson(t) ? `<button class="btn" data-action="edit-task" data-id="${t.id}">${icon('edit')} Edit</button>
        <button class="btn primary" data-action="pick-person" data-id="${t.id}">${icon('user')} Assign</button>`
        : `<button class="btn" data-action="edit-task" data-id="${t.id}">${icon('edit')} Edit / reassign</button>`}
    </div>` : t.can_assign ? `<div class="drawer-foot">
      <button class="btn primary" data-action="pick-person" data-id="${t.id}">${icon('user')} ${needsPerson(t) ? 'Assign to someone' : 'Change person'}</button>
    </div>` : ''}`;
  state.drawerTask = t;
  if ($('#drawer').classList.contains('hidden')) {
    $('#drawer').classList.remove('hidden');
    $('#drawer').setAttribute('aria-hidden', 'false');
  }
  if (!silent) $('.drawer-top .icon-btn').focus();
  $('#file-input').addEventListener('change', async (ev) => {
    const files = [...ev.target.files]; if (!files.length) return;
    const lbl = $('#file-add-btn'); lbl.classList.add('busy'); lbl.textContent = `Sharing ${plural(files.length, 'file')}…`;
    const n = await uploadFiles(t.id, files);
    if (n) toast(`${plural(n, 'file')} shared 📎`, 'check');
    openTask(t.id, true); refresh();
  });
  $('#comment-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const body = new FormData(ev.target).get('body');
    try { await api('POST', `/api/tasks/${t.id}/comments`, { body }); toast('Update posted', 'message'); openTask(t.id, true); }
    catch (e) { handleError(e); }
  });
}
function closeDrawer() { $('#drawer').classList.add('hidden'); $('#drawer').setAttribute('aria-hidden', 'true'); state.openTaskId = null; state.openRequestId = null; }

/* ================================================================ modals */
function openModal(html, size = '') {
  const box = $('#modal-box');
  box.className = 'modal-box ' + size;
  box.innerHTML = html;
  $('#modal').classList.remove('hidden');
  const first = box.querySelector('input:not([type=hidden]):not([disabled]), select, textarea');
  if (first) setTimeout(() => { if (!box.contains(document.activeElement)) first.focus(); }, 30);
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

/* ---- type-a-name person picker */
// list: people to choose from. Returns nothing; writes the chosen id into the hidden input.
function pickerHtml(id, { placeholder = 'Type a name…', value = '', selId = '', name = 'assigned_to', allowEmpty = false } = {}) {
  return `<div class="combo" id="${id}" data-allow-empty="${allowEmpty ? 1 : 0}">
    <span class="combo-ic">${icon('search', 'sm')}</span>
    <input type="text" class="combo-input" placeholder="${esc(placeholder)}" value="${esc(value)}" autocomplete="off" spellcheck="false"
      role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" aria-label="${esc(placeholder)}">
    <button type="button" class="combo-clear ${value ? '' : 'hidden'}" aria-label="Clear">${icon('x', 'sm')}</button>
    <input type="hidden" name="${name}" value="${esc(selId)}">
    <ul class="combo-list hidden" id="${id}-list" role="listbox"></ul>
  </div>`;
}
const personSub = (u) => [u.role === 'manager' ? 'Manager' : u.role === 'employee' ? 'Employee' : '', u.section, u.department].filter(Boolean).join(' · ');
function highlight(text, words) {
  let out = esc(text);
  for (const w of words) if (w) out = out.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>');
  return out;
}
function mountPicker(id, list, onPick = () => {}) {
  const root = $('#' + id); if (!root) return;
  const input = $('.combo-input', root); const hidden = $('input[type=hidden]', root);
  const ul = $('.combo-list', root); const clear = $('.combo-clear', root);
  let matches = []; let active = 0;
  const words = () => input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const find = () => {
    const w = words();
    return list.filter((u) => { const hay = `${u.name} ${u.username || ''} ${u.department || ''} ${u.section || ''}`.toLowerCase(); return w.every((x) => hay.includes(x)); })
      .sort((a, b) => (w[0] && a.name.toLowerCase().startsWith(w[0]) ? 0 : 1) - (w[0] && b.name.toLowerCase().startsWith(w[0]) ? 0 : 1) || a.name.localeCompare(b.name));
  };
  const draw = () => {
    matches = find().slice(0, 50); active = Math.min(active, Math.max(matches.length - 1, 0));
    const w = words();
    ul.innerHTML = matches.length ? matches.map((u, i) => `<li role="option" class="${i === active ? 'on' : ''}" data-i="${i}" aria-selected="${i === active}">
        ${avatar(u.name, 'sm')}<span><span class="n">${highlight(u.name, w)}</span><span class="r">${esc(personSub(u))}</span></span></li>`).join('')
      : `<li class="none">${list.length ? 'Nobody with that name. Try fewer letters.' : 'Nobody to choose yet.'}</li>`;
    ul.classList.remove('hidden'); input.setAttribute('aria-expanded', 'true');
    const on = $('li.on', ul); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const close = () => { ul.classList.add('hidden'); input.setAttribute('aria-expanded', 'false'); };
  const choose = (u) => {
    hidden.value = u ? u.id : ''; input.value = u ? u.name : '';
    clear.classList.toggle('hidden', !u); root.classList.toggle('chosen', !!u);
    close(); onPick(u || null);
  };
  root.pick = choose;
  root.matchTyped = () => { // used on submit when someone typed a name but did not click it
    if (hidden.value) return list.find((u) => String(u.id) === hidden.value) || null;
    const m = find(); const exact = m.filter((u) => u.name.toLowerCase() === input.value.trim().toLowerCase());
    const u = exact.length === 1 ? exact[0] : input.value.trim() && m.length === 1 ? m[0] : null;
    if (u) choose(u);
    return u;
  };
  if (hidden.value) root.classList.add('chosen');
  input.addEventListener('focus', () => { if (!hidden.value) draw(); });
  input.addEventListener('click', () => { if (ul.classList.contains('hidden')) draw(); });
  input.addEventListener('input', () => {
    if (hidden.value) { hidden.value = ''; root.classList.remove('chosen'); onPick(null); }
    clear.classList.toggle('hidden', !input.value); active = 0; draw();
  });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault(); if (ul.classList.contains('hidden')) return draw();
      active = (active + (ev.key === 'ArrowDown' ? 1 : -1) + matches.length) % Math.max(matches.length, 1); draw();
    } else if (ev.key === 'Enter') {
      if (!ul.classList.contains('hidden') && matches[active]) { ev.preventDefault(); choose(matches[active]); }
    } else if (ev.key === 'Escape') {
      if (!ul.classList.contains('hidden')) { ev.stopPropagation(); close(); }
    }
  });
  ul.addEventListener('mousedown', (ev) => ev.preventDefault()); // keep focus in the input
  ul.addEventListener('click', (ev) => { const li = ev.target.closest('li[data-i]'); if (li) choose(matches[Number(li.dataset.i)]); });
  clear.addEventListener('click', () => { choose(null); input.focus(); });
  input.addEventListener('blur', () => setTimeout(close, 120));
}

/* ---- task form */
function openTaskForm(task, presetUserId) {
  if (task && task.assigned_to && !state.assignable.some((u) => u.id === task.assigned_to)) {
    state.assignable = [...state.assignable, { id: task.assigned_to, name: task.assignee_name, role: task.assignee_role, section: task.section, department: task.department }];
  }
  const t = task || { priority: 'Medium', assigned_to: presetUserId || null };
  const admin = isAdmin();
  const selfOnly = state.me.role === 'employee';   // employees create tasks for themselves
  // Managers can also put a task on their own list.
  const people = isManager() && !state.assignable.some((u) => u.id === state.me.id)
    ? [{ ...state.me, name: `${state.me.name} (me)` }, ...state.assignable] : state.assignable;
  let mode = task ? (needsPerson(task) ? 'dept' : 'person') : 'person';
  const sel = people.find((u) => u.id === t.assigned_to);
  const none = !people.length && !admin && !selfOnly;
  openModal(`
    ${modalHead(task ? 'Edit task' : selfOnly ? 'Create a task' : 'Give a new task',
      selfOnly ? 'Add something you need to do. It goes on your own task list.' : task ? 'Change the details or give it to someone else.' : 'Fill in what needs to be done and who should do it.')}
    <form id="task-form" novalidate>
      <div class="modal-body">
        ${none ? `<div class="form-error">${isManager() ? 'There are no employees in your department yet. Ask an admin to add them.' : 'There is nobody to give tasks to yet. Add people first on the People page.'}</div>` : ''}
        <label class="field">What needs to be done?<input name="title" maxlength="150" required placeholder="Write the task in a few words" value="${esc(t.title || '')}"></label>
        <label class="field">More details <span class="hint">optional</span><textarea name="description" maxlength="4000" placeholder="Any instructions, quantities, or notes…">${esc(t.description || '')}</textarea></label>
        ${task ? '' : `<label class="field">${icon('clip', 'sm')} Attach files <span class="hint">optional · drawings, photos, PDFs, sheets · up to ${MAX_FILE_MB} MB each</span>
          <input type="file" name="files" id="task-files" multiple class="file-pick"></label>`}
        ${admin ? `<div class="field">Give it to
          <div class="seg give-to" role="group" aria-label="Give it to">
            <button type="button" data-mode="person" class="${mode === 'person' ? 'active' : ''}">${icon('user', 'sm')} A person</button>
            <button type="button" data-mode="dept" class="${mode === 'dept' ? 'active' : ''}">${icon('building', 'sm')} A department</button>
          </div></div>` : ''}
        <div id="mode-person" class="${mode === 'person' && !selfOnly ? '' : 'hidden'}">
          <div class="field">Who should do it? <span class="hint">type their name</span>
            ${pickerHtml('assign-picker', { placeholder: isManager() ? 'Type the name of someone in your team…' : 'Type a name…', value: sel ? sel.name : '', selId: sel ? sel.id : '' })}
          </div>
        </div>
        ${admin ? `<div id="mode-dept" class="${mode === 'dept' ? '' : 'hidden'}">
          <div class="field">Section
            <div class="pills">${state.meta.sections.map((s) => `<label class="pill"><input type="radio" name="section" value="${s}" ${(t.section || 'Office') === s ? 'checked' : ''}><span>${icon(secIcon(s), 'sm')}${s}</span></label>`).join('')}</div>
          </div>
          <label class="field"><span id="dept-word">${unitWord(t.section || 'Office')}</span><select name="department" id="dept-select">${unitOptions(t.section || 'Office', needsPerson(t) ? t.department : '')}</select></label>
          <label class="field">Who in it should do it? <span class="hint">optional</span><select name="dept_person" id="dept-person"></select></label>
        </div>` : ''}
        ${selfOnly ? `<div class="assign-hint">${icon('user', 'sm')}<span>This task will be on <b>your</b> list.</span></div>` : '<div class="assign-hint" id="assign-hint"></div>'}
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
        <button type="submit" class="btn primary" ${none ? 'disabled' : ''}>${icon(task ? 'check' : selfOnly ? 'plus' : 'send')} ${task ? 'Save changes' : selfOnly ? 'Create task' : 'Give task'}</button>
      </div>
    </form>`);
  const form = $('#task-form');
  const hint = () => updateAssignHint(mode);
  mountPicker('assign-picker', people, hint);
  $$('.give-to button', form).forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('.give-to button', form).forEach((x) => x.classList.toggle('active', x === b));
    $('#mode-person').classList.toggle('hidden', mode !== 'person');
    $('#mode-dept').classList.toggle('hidden', mode !== 'dept');
    hint();
  }));
  if (admin) linkUnits(form, () => ($('#task-form [name=section]:checked') || {}).value, $('#dept-select'), $('#dept-word'));
  // Admins giving a task to a department can also pick the employee in it straight away.
  const fillDeptPeople = () => {
    const sel = $('#dept-person'); if (!sel) return;
    const sec = ($('#task-form [name=section]:checked') || {}).value; const dept = $('#dept-select').value;
    const inDept = state.assignable.filter((u) => u.section === sec && u.department === dept)
      .sort((x, y) => (x.role === y.role ? x.name.localeCompare(y.name) : x.role === 'employee' ? -1 : 1));
    const keep = sel.value;
    sel.innerHTML = `<option value="">${dept ? 'Let the manager choose' : 'Choose a department first'}</option>` +
      inDept.map((u) => `<option value="${u.id}" ${String(u.id) === keep ? 'selected' : ''}>${esc(u.name)}${u.role === 'manager' ? ' (manager)' : ''}</option>`).join('');
    sel.disabled = !dept || !inDept.length;
    if (dept && !inDept.length) sel.innerHTML = '<option value="">Nobody in it yet</option>';
  };
  fillDeptPeople();
  form.addEventListener('change', (ev) => {
    if (ev.target.name === 'section' || ev.target.name === 'department') fillDeptPeople();
    if (['section', 'department', 'dept_person'].includes(ev.target.name)) hint();
  });
  hint();
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const err = $('#form-error'); err.textContent = '';
    const fd = Object.fromEntries(new FormData(form));
    const body = { title: fd.title, description: fd.description, priority: fd.priority, due_date: fd.due_date || null };
    if (!body.title.trim()) { err.textContent = 'Please write what needs to be done'; return; }
    let who = '';
    if (mode === 'dept') {
      if (!fd.department) { err.textContent = `Please choose a ${unitWord(fd.section).toLowerCase()}`; return; }
      const direct = fd.dept_person && state.assignable.find((u) => String(u.id) === fd.dept_person);
      if (direct) { body.assigned_to = direct.id; who = firstName(direct.name); }
      else { Object.assign(body, { to_department: true, section: fd.section, department: fd.department }); who = `${fd.department} (${fd.section})`; }
    } else if (selfOnly) {
      body.assigned_to = state.me.id; who = 'you';
    } else {
      const u = $('#assign-picker').matchTyped();
      if (!u) { err.textContent = 'Please type a name and pick the person from the list'; $('#assign-picker .combo-input').focus(); return; }
      body.assigned_to = u.id; who = firstName(u.name);
    }
    if (task && mode === 'person' && body.assigned_to === task.assigned_to) delete body.assigned_to;
    try {
      const picked = task ? [] : [...($('#task-files') || { files: [] }).files];
      if (task) await api('PUT', `/api/tasks/${task.id}`, body);
      else {
        const made = await api('POST', '/api/tasks', body);
        if (picked.length) { err.textContent = ''; $('#task-form button[type=submit]').textContent = `Sharing ${plural(picked.length, 'file')}…`; await uploadFiles(made.id, picked); }
      }
      closeModal();
      toast(task ? 'Task updated' : who === 'you' || body.assigned_to === state.me.id ? 'Task added to your list 👍' : `Task given to ${who} 👍`, 'send');
      await refresh();
    } catch (e) { err.textContent = e.message; }
  });
}
function managersOf(section, department) {
  return state.users.filter((u) => u.role === 'manager' && u.active && u.section === section && u.department === department);
}
function updateAssignHint(mode) {
  const hint = $('#assign-hint'); if (!hint) return;
  if (mode === 'dept') {
    const section = ($('#task-form [name=section]:checked') || {}).value; const dept = $('#dept-select').value;
    if (!dept) { hint.innerHTML = ''; return; }
    const pid = ($('#dept-person') || {}).value;
    const direct = pid && state.assignable.find((u) => String(u.id) === pid);
    if (direct) { hint.classList.remove('warn'); hint.innerHTML = `${icon('user', 'sm')}<span>Goes straight to <b>${esc(direct.name)}</b> in ${esc(section)} · ${esc(dept)}.</span>`; return; }
    const m = managersOf(section, dept);
    hint.innerHTML = m.length
      ? `${icon('building', 'sm')}<span><b>${esc(m.map((x) => x.name).join(', '))}</b> (${esc(section)} · ${esc(dept)} manager) will pick who does it.</span>`
      : `${icon('alert', 'sm')}<span><b>${esc(section)} · ${esc(dept)}</b> has no manager yet. Pick the person above, or add a manager on the People page.</span>`;
    hint.classList.toggle('warn', !m.length);
    return;
  }
  hint.classList.remove('warn');
  const id = $('#assign-picker input[type=hidden]').value;
  const u = state.assignable.find((x) => String(x.id) === id);
  hint.innerHTML = u ? `${icon(secIcon(u.section), 'sm')} This task will appear in <b>${esc(u.section)}</b> · <b>${esc(u.department)}</b>` : '';
}

/* ---- manager (or admin) picks the person for a department task */
async function openPickPerson(id) {
  let t;
  try { [t] = await Promise.all([api('GET', `/api/tasks/${id}`), loadData()]); } catch (e) { return handleError(e); }
  const list = state.assignable.filter((u) => isAdmin() || (u.section === t.section && u.department === t.department));
  const cur = list.find((u) => u.id === t.assigned_to);
  openModal(`
    ${modalHead(needsPerson(t) ? 'Who should do this?' : 'Change the person', `“${esc(t.title)}” · ${esc(t.section)} · ${esc(t.department)}`)}
    <form id="pick-form" novalidate>
      <div class="modal-body">
        ${list.length ? '' : `<div class="form-error">There is nobody in ${esc(t.section)} · ${esc(t.department)} to give this to yet. Ask an admin to add people.</div>`}
        <div class="field">Type their name
          ${pickerHtml('pick-picker', { placeholder: 'Start typing a name…', value: cur ? cur.name : '', selId: cur ? cur.id : '' })}
        </div>
        <p class="form-error" id="form-error"></p>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary" ${list.length ? '' : 'disabled'}>${icon('send')} Assign</button>
      </div>
    </form>`, 'sm');
  mountPicker('pick-picker', list);
  setTimeout(() => $('#pick-picker .combo-input').focus(), 40);
  $('#pick-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const u = $('#pick-picker').matchTyped();
    if (!u) { $('#form-error').textContent = 'Please type a name and pick the person from the list'; return; }
    try {
      await api('PUT', `/api/tasks/${t.id}`, { assigned_to: u.id });
      closeModal(); toast(`Assigned to ${firstName(u.name)} 👍`, 'send');
      await refresh();
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}

/* ---- download progress (PDF / Google Sheets) */
function openDownload() {
  const me = state.me; const admin = isAdmin(); const mgr = isManager();
  const dl = { scope: admin ? 'all' : 'me', period: 'all', format: 'pdf', section: '', department: '', person: '' };
  const people = admin ? state.users.filter((u) => u.role !== 'admin') : state.users.filter((u) => u.role === 'employee');
  const periods = [['all', 'All time'], ['month', 'This month'], ['last_month', 'Last month'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['custom', 'Custom dates']];
  openModal(`
    ${modalHead('Download progress', admin ? 'Get a report for everyone, a section, a department or one person.' : mgr ? 'Get your own progress or your team\'s.' : 'Get a report of your tasks and how you are doing.')}
    <form id="dl-form" novalidate>
      <div class="modal-body">
        ${mgr ? `<div class="field">Whose progress?
          <div class="seg dl-scope" role="group" aria-label="Whose progress">
            <button type="button" data-scope="me" class="active">${icon('user', 'sm')} Mine</button>
            <button type="button" data-scope="team">${icon('users', 'sm')} My team</button>
          </div></div>` : ''}
        ${admin ? `<div class="grid-2">
          <label class="field">Section<select name="section">${options(state.meta.sections, '', 'All sections')}</select></label>
          <label class="field"><span id="dl-dept-word">Department / region</span><select name="department">${options(unitsOf(''), '', 'All departments & regions')}</select></label>
        </div>` : ''}
        ${admin || mgr ? `<div class="field ${mgr ? 'hidden' : ''}" id="dl-person">One person only? <span class="hint">optional — leave empty for everyone</span>
          ${pickerHtml('dl-picker', { placeholder: 'Type a name…', name: 'person' })}</div>` : ''}
        <div class="field">Time period
          <div class="pills">${periods.map(([v, l]) => `<label class="pill"><input type="radio" name="period" value="${v}" ${v === 'all' ? 'checked' : ''}><span>${v === 'custom' ? icon('calendar', 'sm') : ''}${l}</span></label>`).join('')}</div>
        </div>
        <div class="grid-2 hidden" id="dl-custom">
          <label class="field">From<input type="date" name="from" id="dl-from" max="${todayStr()}" value="${plusDays(-30)}"></label>
          <label class="field">To<input type="date" name="to" id="dl-to" max="${todayStr()}" value="${todayStr()}"></label>
        </div>
        <p class="muted small dl-period-note">Tasks are counted by the day they were created.</p>
        <div class="field">File type
          <div class="fmt-cards">
            <label class="fmt"><input type="radio" name="format" value="pdf" checked><span>${icon('pdf', 'lg')}<b>PDF</b><small>Ready to print or share on WhatsApp</small></span></label>
            <label class="fmt"><input type="radio" name="format" value="xlsx"><span>${icon('sheet', 'lg')}<b>Google Sheets</b><small>Spreadsheet (.xlsx) — also opens in Excel</small></span></label>
          </div>
        </div>
        <p class="form-error" id="form-error"></p>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary" id="dl-go">${icon('download')} Download</button>
      </div>
    </form>`);
  mountPicker('dl-picker', people);
  const form = $('#dl-form');
  if (admin) linkUnits(form, () => form.section.value, form.department, $('#dl-dept-word'), { blankAll: 'All departments & regions' });
  form.addEventListener('change', (ev) => {
    if (ev.target.name !== 'period') return;
    $('#dl-custom').classList.toggle('hidden', ev.target.value !== 'custom');
    if (ev.target.value === 'custom') $('#dl-from').focus();
  });
  $$('.dl-scope button', form).forEach((b) => b.addEventListener('click', () => {
    dl.scope = b.dataset.scope;
    $$('.dl-scope button', form).forEach((x) => x.classList.toggle('active', x === b));
    $('#dl-person').classList.toggle('hidden', dl.scope !== 'team');
  }));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = Object.fromEntries(new FormData(form));
    const picker = $('#dl-picker');
    if (picker && !$('#dl-person').classList.contains('hidden') && $('.combo-input', picker).value.trim() && !picker.matchTyped()) {
      $('#form-error').textContent = 'Pick the person from the list, or clear the name to include everyone'; return;
    }
    if (fd.period === 'custom') {
      if (!fd.from || !fd.to) { $('#form-error').textContent = 'Please choose both a start date and an end date'; return; }
      if (fd.from > fd.to) { $('#form-error').textContent = 'The start date must be before the end date'; return; }
    }
    const q = new URLSearchParams({ scope: dl.scope, period: fd.period, format: fd.format });
    if (fd.period === 'custom') { q.set('from', fd.from); q.set('to', fd.to); }
    if (admin) { if (fd.section) q.set('section', fd.section); if (fd.department) q.set('department', fd.department); }
    const pid = picker ? $('input[type=hidden]', picker).value : '';
    if (pid && dl.scope !== 'me') q.set('person', pid);
    const btn = $('#dl-go'); btn.disabled = true; btn.innerHTML = `${icon('clock')} Preparing…`;
    try {
      const res = await fetch(`/api/export?${q}`, { credentials: 'same-origin', headers: IS_MOBILE ? { 'X-Client-Mobile': '1' } : {} });
      if (!res.ok) { const data = await res.json().catch(() => ({})); const e = new Error(data.error || 'Could not make the report'); e.status = res.status; throw e; }
      const blob = await res.blob();
      const name = (/filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '') || [])[1] || `thermodrain-progress.${fd.format}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (fd.format === 'xlsx') showSheetsHelp(name); else { closeModal(); toast('PDF downloaded', 'download'); }
    } catch (e) {
      if (e.status === 401) return handleError(e);
      $('#form-error').textContent = e.message;
    } finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = `${icon('download')} Download`; } }
  });
}
async function openLoginList() {
  let st = { enabled: false };
  try { st = await api('GET', '/api/logins/status'); } catch (e) { return handleError(e); }
  openModal(`
    ${modalHead('Login list for admins', 'Every account\'s login email, role and starting password, ready for Google Sheets.')}
    <div class="modal-body">
      <div class="cred-box" style="font-size:14px">
        <div>${icon('shield', 'sm')} <b>Starting passwords</b> (the ones you set) are shown until the person logs in and chooses their own.</div>
        <div>${icon('key', 'sm')} Passwords people choose themselves are stored scrambled and <b>can't be shown to anyone</b>. If someone forgets theirs, reset it and the new one appears in the list.</div>
      </div>
      <p class="label-sm">Live Google Sheet</p>
      ${st.enabled
        ? `<p style="margin:0 0 6px">${icon(st.ok === false ? 'alert' : 'checkCircle', 'sm')} <b>Connected.</b> The sheet updates by itself whenever someone is added, changed or logs in.</p>
           <p class="muted small" style="margin:0">${st.at ? `Last update ${esc(timeAgo(st.at.replace('T', ' ').slice(0, 19)))}${st.ok === false ? ` — failed: ${esc(st.error || '')}` : ''}` : 'No update sent yet.'}</p>`
        : `<p class="muted" style="margin:0">Not connected yet. The README has a 5-minute setup that keeps a Google Sheet updated by itself. Until then, download the file and import it.</p>`}
      <p class="form-error" id="form-error"></p>
    </div>
    <div class="modal-foot">
      ${st.enabled ? `<button class="btn" data-action="sync-sheet">${icon('refresh')} Update sheet now</button>` : ''}
      <button class="btn primary" data-action="download-logins">${icon('download')} Download for Google Sheets</button>
    </div>`, 'sm');
}
async function downloadLogins() {
  try {
    const res = await fetch('/api/logins/export', { credentials: 'same-origin', headers: IS_MOBILE ? { 'X-Client-Mobile': '1' } : {} });
    if (!res.ok) { const d = await res.json().catch(() => ({})); const e = new Error(d.error || 'Could not make the list'); e.status = res.status; throw e; }
    const name = (/filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '') || [])[1] || 'thermodrain-logins.xlsx';
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showSheetsHelp(name, true);
  } catch (e) { if (e.status === 401) handleError(e); else toast(e.message, 'alert'); }
}
function showSheetsHelp(name, secret) {
  openModal(`
    ${modalHead('Downloaded ✅', `Your file <b>${esc(name)}</b> is in your Downloads folder.`)}
    <div class="modal-body">
      <p style="margin-top:0"><b>To open it in Google Sheets:</b></p>
      <ol class="steps">
        <li>Go to <a href="https://sheets.google.com" target="_blank" rel="noopener noreferrer">sheets.google.com</a></li>
        <li>Click <b>Blank spreadsheet</b>, then <b>File → Import → Upload</b></li>
        <li>Choose the downloaded file and click <b>Import data</b></li>
      </ol>
      <p class="muted small">Or upload it to Google Drive and double-click it. It also opens straight away in Excel.</p>
      ${secret ? `<div class="form-error" style="margin-top:10px">This file has passwords in it. In Google Sheets click <b>Share</b> and add only Miten, Atul and Dhruv. Then delete the file from your Downloads folder.</div>` : ''}
    </div>
    <div class="modal-foot"><button class="btn primary" data-action="close-modal">Got it</button></div>`, 'sm');
}

/* ================================================================ Marketing regions (admins) */
// People an admin can make the manager of a region: anyone active and approved who isn't already one.
const regionCandidates = (region) => state.users
  .filter((u) => u.role !== 'admin' && u.active && u.approved !== false && !(u.role === 'manager' && u.section === REGION_SECTION() && u.department === region))
  .sort((a, b) => ((b.section === REGION_SECTION() && b.department === region) - (a.section === REGION_SECTION() && a.department === region)) || a.name.localeCompare(b.name));
async function openRegions(focusName) {
  let list;
  try { list = await api('GET', '/api/regions'); } catch (e) { return handleError(e); }
  const used = (r) => [r.people && `${r.people} ${r.people === 1 ? 'person' : 'people'}`, r.tasks && `${r.tasks} ${r.tasks === 1 ? 'task' : 'tasks'}`].filter(Boolean).join(' · ') || 'Nobody here yet';
  openModal(`
    ${modalHead('Marketing regions', 'Type a region and save it, then add its manager. A region can have more than one manager.')}
    <div class="modal-body">
      <form id="region-add" novalidate>
        <span class="input-with-btn">
          <input name="name" maxlength="40" placeholder="Type a region name" aria-label="New region name" autocomplete="off">
          <button type="submit" class="btn primary">${icon('plus', 'sm')} Add region</button>
        </span>
      </form>
      <p class="form-error" id="form-error"></p>
      <div class="region-list">${list.length ? list.map((r) => `
        <div class="region-row" data-id="${r.id}" data-name="${esc(r.name)}">
          <span class="dept-ic">${icon('globe')}</span>
          <div class="region-info"><b>${esc(r.name)}</b><div class="muted small">${esc(used(r))}</div>
            <div class="region-mgrs">${managersOf(REGION_SECTION(), r.name).map((m) => `<span class="chip static">${icon('users', 'sm')} ${esc(m.name)}
              <button type="button" class="chip-x" data-region="unmanage" data-uid="${m.id}" title="Stop ${esc(m.name)} managing ${esc(r.name)}" aria-label="Remove ${esc(m.name)} as manager">${icon('x', 'sm')}</button></span>`).join('')}
              <button type="button" class="link-btn" data-region="add-mgr">${icon('plus', 'sm')} Add manager</button></div>
            <div class="region-pick hidden"><span class="input-with-btn">
              <select aria-label="Choose the manager of ${esc(r.name)}"><option value="">Choose a person…</option>${regionCandidates(r.name).map((u) => `<option value="${u.id}">${esc(u.name)}${u.section === REGION_SECTION() && u.department === r.name ? '' : ` — now ${esc(u.section || '')} · ${esc(u.department || '')}`}</option>`).join('')}</select>
              <button type="button" class="btn sm primary" data-region="save-mgr">${icon('check', 'sm')} Save</button></span>
              <p class="muted small" style="margin:6px 0 0">${regionCandidates(r.name).length ? `They become a manager of ${esc(r.name)}. Someone from another section moves to Marketing · ${esc(r.name)}.` : 'Nobody to choose yet. Add people on the People page first.'}</p></div>
          </div>
          <button type="button" class="btn sm ghost" data-region="rename" title="Rename">${icon('edit', 'sm')}</button>
          <button type="button" class="btn sm ghost" data-region="delete" title="Remove">${icon('trash', 'sm')}</button>
        </div>`).join('') : emptyInline('No regions yet. Type the first one above.')}</div>
    </div>
    <div class="modal-foot"><button class="btn primary" data-action="close-modal">Done</button></div>`, 'sm');
  const err = $('#form-error');
  const after = async (msg, focus) => { toast(msg, 'check'); await reloadMeta(); await refresh(); openRegions(focus); };
  const openPick = (row) => {
    row.querySelector('.region-pick').classList.remove('hidden');
    row.querySelector('[data-region=add-mgr]').classList.add('hidden');
    row.querySelector('.region-pick select').focus();
  };
  if (focusName) { const row = [...$$('.region-row')].find((x) => x.dataset.name === focusName); if (row) { openPick(row); row.scrollIntoView({ block: 'nearest' }); } }
  $('#region-add').addEventListener('submit', async (ev) => {
    ev.preventDefault(); err.textContent = '';
    const name = ev.target.name.value.trim();
    if (!name) { err.textContent = 'Please type a region name'; return; }
    try { const r = await api('POST', '/api/regions', { name }); await after(`${r.name} saved 👍 Now choose its manager.`, r.name); } catch (e) { err.textContent = e.message; }
  });
  $('.region-list').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-region]'); if (!b) return;
    const row = b.closest('.region-row'); const id = row.dataset.id; const old = row.dataset.name;
    err.textContent = '';
    if (b.dataset.region === 'add-mgr') { openPick(row); return; }
    if (b.dataset.region === 'save-mgr') {
      const uid = row.querySelector('.region-pick select').value;
      if (!uid) { err.textContent = 'Please choose a person'; return; }
      const u = state.users.find((x) => String(x.id) === uid);
      try {
        await api('PUT', `/api/users/${uid}`, { role: 'manager', section: REGION_SECTION(), department: old });
        await after(`${firstName(u.name)} is now a manager of ${old} 👍`);
      } catch (e) { err.textContent = e.message; }
      return;
    }
    if (b.dataset.region === 'unmanage') {
      const u = state.users.find((x) => String(x.id) === b.dataset.uid);
      try { await api('PUT', `/api/users/${b.dataset.uid}`, { role: 'employee' }); await after(`${firstName(u.name)} is no longer a manager of ${old}`); } catch (e) { err.textContent = e.message; }
      return;
    }
    if (b.dataset.region === 'delete') {
      try { await api('DELETE', `/api/regions/${id}`); await after(`${old} removed`); } catch (e) { err.textContent = e.message; }
    } else if (b.dataset.region === 'rename') {
      row.innerHTML = `<span class="dept-ic">${icon('globe')}</span>
        <span class="input-with-btn region-info"><input value="${esc(old)}" maxlength="40" aria-label="Region name"><button type="button" class="btn sm primary" data-region="save">${icon('check', 'sm')} Save</button></span>`;
      const inp = row.querySelector('input'); inp.focus(); inp.select();
      inp.addEventListener('keydown', (k) => { if (k.key === 'Enter') { k.preventDefault(); row.querySelector('[data-region=save]').click(); } });
    } else if (b.dataset.region === 'save') {
      const name = row.querySelector('input').value.trim();
      if (!name || name === old) { openRegions(); return; }
      try { await api('PUT', `/api/regions/${id}`, { name }); await after(`Renamed to ${name}`); } catch (e) { err.textContent = e.message; }
    }
  });
}

/* ================================================================ users page */
function renderUsersPage() {
  const admin = isAdmin();
  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>${admin ? 'People' : 'My Team'}</h1><p id="user-count"></p></div>
      <div class="head-actions">${admin ? `<button class="btn" data-action="login-list">${icon('sheet')} Login list</button>
        <button class="btn primary" data-action="new-user">${icon('plus')} Add person</button>` : ''}</div>
    </div>
    <div class="toolbar-row">
      ${admin ? `<div class="seg" role="group" aria-label="Section">${sectionTabs().map(([v, l, ic]) =>
        `<button data-action="set-usection" data-value="${v}" class="${state.uf.section === v ? 'active' : ''}">${icon(ic, 'sm')} ${l}</button>`).join('')}</div>` : ''}
      ${admin ? `<div class="chips">${[['', 'Everyone'], ['manager', 'Managers'], ['employee', 'Employees'], ['admin', 'Admins']].map(([v, l]) =>
        `<button class="chip ${state.uf.role === v ? 'active' : ''}" data-action="set-urole" data-value="${v}">${l}</button>`).join('')}</div>` : ''}
    </div>
    <div class="filters"><label class="search">${icon('search')}<input type="search" data-ufilter="search" placeholder="Search by name, email or department…" value="${esc(state.uf.search)}" aria-label="Search people"></label></div>
    <div id="user-results"></div>`;
  renderUserResults();
}

function renderUserResults() {
  const box = $('#user-results'); if (!box) return;
  const uf = state.uf; const q = uf.search.trim().toLowerCase();
  const list = state.users.filter((u) => u.approved !== false || isAdmin()).filter((u) =>
    (!uf.section || u.section === uf.section) && (!uf.role || u.role === uf.role) &&
    (!q || [u.name, u.username, u.department].some((v) => (v || '').toLowerCase().includes(q))));
  list.sort((a, b) => (a.approved === false ? 0 : 1) - (b.approved === false ? 0 : 1));
  $('#user-count').textContent = `${plural(list.length, 'person')}`.replace('persons', 'people');
  if (!list.length) {
    box.innerHTML = `<div class="empty"><div class="empty-ic">${icon('users')}</div><h3>No one here yet</h3><p>${isAdmin() ? 'Add managers and employees so you can give them tasks.' : 'Ask an admin to add employees to your department.'}</p>${isAdmin() ? `<button class="btn primary" data-action="new-user">${icon('plus')} Add person</button>` : ''}</div>`;
    return;
  }
  const rows = list.map((u) => {
    const L = state.tasks.filter((t) => t.assigned_to === u.id);
    const canTasks = u.role !== 'admin';
    return `<tr class="${canTasks ? 'clickable' : ''}" ${canTasks ? `data-action="user-tasks" data-id="${u.id}"` : ''}>
      <td>${person(u.name, u.username, '')}${u.id === state.me.id ? ' <span class="muted small">(you)</span>' : ''}${u.role !== 'admin' && !isCompanyEmail(u.username) ? ` <span class="badge off" title="Cannot log in until a company email is set">Needs company email</span>` : ''}</td>
      <td><span class="badge r-${u.role}">${esc(cap(u.role))}</span></td>
      <td class="hide-sm">${esc(u.section || 'All')}</td>
      <td class="hide-sm">${esc(u.role === 'admin' ? 'All' : unitName(u.section, u.department))}</td>
      <td>${canTasks ? `${L.filter(isOpen).length} open${L.filter(isOverdue).length ? ` · <b>${L.filter(isOverdue).length} late</b>` : ''}` : '—'}</td>
      <td class="hide-sm">${u.approved === false ? '<span class="badge wait">Waiting for approval</span>' : u.active ? 'Active' : '<span class="badge off">Switched off</span>'}</td>
      <td style="text-align:right;white-space:nowrap">
        ${isAdmin() && u.approved === false ? `<button class="btn sm primary" data-action="approve-user" data-id="${u.id}">${icon('check', 'sm')} Approve</button>
          <button class="btn sm ghost" data-action="reject-user" data-id="${u.id}" title="Turn down">${icon('x', 'sm')}</button>` : ''}
        ${canTasks && u.active && u.approved !== false ? `<button class="btn sm" data-action="assign-to" data-id="${u.id}" title="Give a task">${icon('plus', 'sm')} Task</button>` : ''}
        ${isAdmin() && u.role !== 'admin' && u.approved !== false ? `<button class="btn sm ${u.role === 'manager' ? 'ghost' : ''}" data-action="toggle-manager" data-id="${u.id}" title="${u.role === 'manager' ? 'Make an employee again' : `Make a manager of ${esc(u.section)} · ${esc(u.department)}`}">${icon(u.role === 'manager' ? 'user' : 'users', 'sm')} ${u.role === 'manager' ? 'Make employee' : 'Make manager'}</button>` : ''}
        ${isAdmin() && u.role !== 'admin' ? `<button class="btn sm ghost" data-action="edit-user" data-id="${u.id}" title="Edit">${icon('edit', 'sm')}</button>` : ''}
      </td>
    </tr>`;
  }).join('');
  box.innerHTML = `<div class="card"><div class="table-wrap"><table class="table">
    <thead><tr><th>Name</th><th>Role</th><th class="hide-sm">Section</th><th class="hide-sm">Department / region</th><th>Tasks</th><th class="hide-sm">Account</th><th></th></tr></thead>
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
    ${modalHead(user ? `Edit ${esc(user.name)}` : 'Add a person', user ? 'Change their details, reset their password, or switch the account off.' : `They will log in from a computer with their @${esc(COMPANY())} email and the password you set here.`)}
    <form id="user-form" autocomplete="off">
      <div class="modal-body">
        <label class="field">Full name<input name="name" maxlength="80" required placeholder="First and last name" value="${esc(u.name || '')}"></label>
        <label class="field">Company email <span class="hint">used to log in</span>
          <input name="username" type="email" maxlength="80" required placeholder="name@${esc(COMPANY())}" value="${esc(u.username || '')}" autocapitalize="none" spellcheck="false"></label>
        ${user && !isCompanyEmail(user.username) ? `<div class="form-error" style="margin:-6px 0 14px">This login is not a @${esc(COMPANY())} email, so ${esc(firstName(user.name))} cannot log in. Please type their company email above.</div>` : ''}
        <div class="field">Role
          <div class="pills">
            <label class="pill"><input type="radio" name="role" value="employee" ${u.role === 'employee' ? 'checked' : ''}><span>${icon('user', 'sm')}Employee</span></label>
            <label class="pill"><input type="radio" name="role" value="manager" ${u.role === 'manager' ? 'checked' : ''}><span>${icon('users', 'sm')}Manager</span></label>
          </div>
        </div>
        <div class="field">Section
          <div class="pills">${state.meta.sections.map((s) => `<label class="pill"><input type="radio" name="section" value="${s}" ${u.section === s ? 'checked' : ''}><span>${icon(secIcon(s), 'sm')}${s}</span></label>`).join('')}</div>
        </div>
        <label class="field"><span id="user-dept-word">${unitWord(u.section || 'Office')}</span><select name="department" required>${unitOptions(u.section || 'Office', u.department)}</select></label>
        <label class="field">${user ? 'New password <span class="hint">leave empty to keep the current one</span>' : 'Starting password <span class="hint">they will change it at first login</span>'}
          <span class="input-with-btn">
            <input name="password" type="text" minlength="8" ${user ? '' : 'required'} autocomplete="new-password" spellcheck="false" placeholder="8+ characters, letters and numbers">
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
  linkUnits(form, () => (form.querySelector('[name=section]:checked') || {}).value, form.department, $('#user-dept-word'));
  let touched = !!user;
  form.username.addEventListener('input', () => { touched = true; });
  form.name.addEventListener('input', () => { if (!touched) { const sl = slug(form.name.value); form.username.value = sl ? `${sl}@${COMPANY()}` : ''; } });
  if (!user) form.password.value = genPassword();

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form); const body = Object.fromEntries(fd);
    if (!body.password) delete body.password;
    if (!body.section) { $('#form-error').textContent = 'Please choose a section'; return; }
    if (!body.department) { $('#form-error').textContent = `Please choose a ${unitWord(body.section).toLowerCase()}`; return; }
    try {
      if (user) {
        body.active = body.active === '1';
        await api('PUT', `/api/users/${user.id}`, body);
        closeModal(); toast('Saved');
        if (body.password) showCredentials(body.name || user.name, body.username || user.username, body.password, true);
      } else {
        await api('POST', '/api/users', body);
        showCredentials(body.name, body.username, body.password, false);
      }
      await refresh();
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}

function showCredentials(name, username, password, reset) {
  const text = `Thermodrain Task Tracker\nLink: ${location.origin}\nEmail: ${username}\nPassword: ${password}\n(Please log in from a computer. You will be asked to choose your own password when you first log in.)`;
  openModal(`
    ${modalHead(reset ? 'Password reset ✅' : `${esc(firstName(name))} has been added 🎉`, 'Share these login details with them:')}
    <div class="modal-body">
      <div class="cred-box">
        <div>Link: <code>${esc(location.origin)}</code></div>
        <div>Email: <code>${esc(username)}</code></div>
        <div>Password: <code>${esc(password)}</code></div>
      </div>
      <p class="muted small">They log in from a computer and choose their own password the first time.</p>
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

/* ================================================================ requests between departments */
function reqStatusBadge(r) { return `<span class="badge ${r.status === 'Open' ? 'st-open' : 'st-done'}">${r.status === 'Open' ? icon('circle', 'sm') : icon('checkCircle', 'sm')}${esc(r.status)}</span>`; }
const fromLine = (r) => [r.from_section, r.from_department].filter(Boolean).join(' · ') || 'Admin';

async function renderRequestsPage() {
  const me = state.me; const mgr = isManager();
  try { state.requests = await api('GET', '/api/requests'); } catch (e) { return handleError(e); }
  const admin = isAdmin();
  const R = state.requests;
  const tab = state.reqTab = (mgr ? (['inbox', 'sent'].includes(state.reqTab) ? state.reqTab : 'inbox') : admin ? (['all', 'sent'].includes(state.reqTab) ? state.reqTab : 'all') : 'sent');
  const list = R.filter((r) => (tab === 'all' ? true : tab === 'inbox' ? r.to_me : r.mine));
  const openIn = R.filter((r) => r.to_me && r.status === 'Open').length;
  $('#page').innerHTML = `
    <div class="page-head">
      <div><h1>Requests</h1><p>${admin ? 'Every request between departments. You can read, reply and resolve any of them.' : 'Ask any department for help. Only you, that department\'s manager and the admins can see your request.'}</p></div>
      <div class="head-actions"><button class="btn primary" data-action="new-request">${icon('plus')} Raise a request</button></div>
    </div>
    ${mgr ? `<div class="toolbar-row"><div class="seg" role="group" aria-label="Requests">
      <button data-action="req-tab" data-tab="inbox" class="${tab === 'inbox' ? 'active' : ''}">${icon('inbox', 'sm')} To ${esc(me.department)}${openIn ? ` <span class="n-dot">${openIn}</span>` : ''}</button>
      <button data-action="req-tab" data-tab="sent" class="${tab === 'sent' ? 'active' : ''}">${icon('send', 'sm')} Sent by me</button>
    </div></div>` : ''}
    ${admin ? `<div class="toolbar-row"><div class="seg" role="group" aria-label="Requests">
      <button data-action="req-tab" data-tab="all" class="${tab === 'all' ? 'active' : ''}">${icon('layers', 'sm')} All requests${R.filter((r) => r.status === 'Open').length ? ` <span class="n-dot">${R.filter((r) => r.status === 'Open').length}</span>` : ''}</button>
      <button data-action="req-tab" data-tab="sent" class="${tab === 'sent' ? 'active' : ''}">${icon('send', 'sm')} Sent by me</button>
    </div></div>` : ''}
    ${list.length ? `<div class="req-list">${list.map((r) => `
      <button class="req-item card" data-action="open-request" data-id="${r.id}">
        <span class="req-ic">${icon(r.to_me ? 'inbox' : r.mine ? 'send' : 'message')}</span>
        <span class="req-main">
          <span class="req-title">${esc(r.title)}</span>
          <span class="req-sub">${r.to_me ? `From <b>${esc(r.from_name)}</b> · ${esc(fromLine(r))}` : r.mine ? `To <b>${esc(r.to_department)}</b> · ${esc(r.to_section)}`
            : `<b>${esc(r.from_name)}</b> (${esc(fromLine(r))}) → <b>${esc(r.to_department)}</b> · ${esc(r.to_section)}`}</span>
          ${r.last_message ? `<span class="req-last">${esc(r.last_by)}: ${esc(r.last_message.slice(0, 120))}</span>` : ''}
        </span>
        <span class="req-meta">${reqStatusBadge(r)}<span class="muted small">${esc(timeAgo(r.updated_at))} · ${icon('message', 'sm')} ${r.message_count}</span></span>
      </button>`).join('')}</div>`
    : `<div class="empty"><div class="empty-ic">${icon(tab === 'inbox' ? 'inbox' : 'message')}</div>
        <h3>${tab === 'inbox' ? 'No requests for your department' : tab === 'all' ? 'No requests between departments yet' : 'No requests yet'}</h3>
        <p>${tab === 'inbox' ? 'When someone needs help from your department, it shows up here.' : 'Need something from Store, Purchase, HR or another department? Raise a request.'}</p>
        <button class="btn primary" data-action="new-request">${icon('plus')} Raise a request</button></div>`}`;
}

async function openNewRequest() {
  let managers = [];
  try { managers = await api('GET', '/api/requests/managers'); } catch (e) { return handleError(e); }
  const me = state.me;
  openModal(`
    ${modalHead('Raise a request', 'Send it to a department. Only that department\'s manager, the admins and you will see it.')}
    <form id="req-form" novalidate>
      <div class="modal-body">
        <div class="field">Section
          <div class="pills">${state.meta.sections.map((s) => `<label class="pill"><input type="radio" name="section" value="${s}" ${(me.section || 'Office') === s ? 'checked' : ''}><span>${icon(secIcon(s), 'sm')}${s}</span></label>`).join('')}</div>
        </div>
        <label class="field">Send to <span id="req-dept-word">${unitWord(me.section || 'Office').toLowerCase()}</span><select name="department" id="req-dept">${unitOptions(me.section || 'Office', '')}</select></label>
        <div class="assign-hint" id="req-hint"></div>
        <label class="field">Subject<input name="title" maxlength="150" required placeholder="What do you need, in a few words"></label>
        <label class="field">Message<textarea name="body" maxlength="4000" required placeholder="Explain what you need, how much, and by when…"></textarea></label>
        <p class="form-error" id="form-error"></p>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary">${icon('send')} Send request</button>
      </div>
    </form>`);
  const form = $('#req-form');
  const hint = () => {
    const section = form.section.value; const dept = form.department.value; const h = $('#req-hint');
    if (!dept) { h.innerHTML = ''; h.classList.remove('warn'); return; }
    const m = managers.filter((x) => x.section === section && x.department === dept);
    h.classList.toggle('warn', !m.length);
    h.innerHTML = m.length ? `${icon('shield', 'sm')}<span>Only <b>${esc(m.map((x) => x.name).join(', '))}</b> (${esc(section)} · ${esc(dept)} manager), the admins and you will see this.</span>`
      : `${icon('alert', 'sm')}<span><b>${esc(section)} · ${esc(dept)}</b> has no manager yet, so nobody can answer. Choose another or ask an admin.</span>`;
  };
  linkUnits(form, () => form.section.value, form.department, null);
  form.addEventListener('change', (ev) => { if (ev.target.name === 'section') $('#req-dept-word').textContent = unitWord(form.section.value).toLowerCase(); hint(); });
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (!f.department) { $('#form-error').textContent = `Please choose a ${unitWord(f.section).toLowerCase()}`; return; }
    try {
      const r = await api('POST', '/api/requests', f);
      closeModal(); toast(`Request sent to ${f.department} 👍`, 'send');
      state.reqTab = 'sent';
      if (state.page === 'requests') await renderRequestsPage();
      openRequest(r.id);
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}

async function openRequest(id, silent) {
  let r;
  try { r = await api('GET', `/api/requests/${id}`); } catch (e) { return handleError(e); }
  state.openTaskId = null; state.openRequestId = id;
  $('#drawer-panel').innerHTML = `
    <div class="drawer-top"><span class="tid">Request #${r.id}</span><button class="icon-btn" data-action="close-drawer" aria-label="Close">${icon('x')}</button></div>
    <div class="drawer-body">
      <h2>${esc(r.title)}</h2>
      <div class="badge-row">${reqStatusBadge(r)}<span class="tag">${icon('send', 'sm')}To ${esc(r.to_section)} · ${esc(r.to_department)}</span></div>
      <div class="info-list">
        <div><div class="k">${icon('user', 'sm')} Raised by</div><div class="v">${person(r.from_name, fromLine(r))}</div></div>
        <div><div class="k">${icon('shield', 'sm')} Who can see this</div><div class="v small">${esc(r.from_name)}, ${r.managers.length ? esc(r.managers.join(', ')) : 'the department manager'} and the admins</div></div>
      </div>
      <p class="label-sm">Conversation</p>
      <div class="chat">${r.messages.map((m) => {
        const sys = /^(Marked as resolved|Opened again)$/.test(m.body);
        if (sys) return `<div class="chat-sys">${esc(m.user_name)} · ${esc(m.body.toLowerCase())} · ${esc(timeAgo(m.created_at))}</div>`;
        const mine = m.user_id === state.me.id;
        return `<div class="msg ${mine ? 'me' : ''}">${mine ? '' : avatar(m.user_name, 'sm')}<div class="msg-bubble">
          <div class="meta"><b>${esc(mine ? 'You' : m.user_name)}</b> · ${esc(timeAgo(m.created_at))}</div><div class="body">${esc(m.body)}</div></div></div>`;
      }).join('')}</div>
      <form class="comment-box" id="req-reply">
        <textarea name="body" maxlength="4000" required placeholder="${r.status === 'Open' ? 'Write a reply…' : 'Write a reply (this will stay resolved)…'}" aria-label="Write a reply"></textarea>
        <button class="btn primary" type="submit" aria-label="Send">${icon('send')}</button>
      </form>
    </div>
    <div class="drawer-foot">
      ${r.status === 'Open'
        ? `<button class="btn primary" data-action="request-status" data-id="${r.id}" data-status="Resolved">${icon('checkCircle')} Mark as resolved</button>`
        : `<button class="btn" data-action="request-status" data-id="${r.id}" data-status="Open">${icon('refresh')} Open again</button>`}
    </div>`;
  if ($('#drawer').classList.contains('hidden')) { $('#drawer').classList.remove('hidden'); $('#drawer').setAttribute('aria-hidden', 'false'); }
  const chat = $('.chat'); if (chat) chat.lastElementChild?.scrollIntoView({ block: 'nearest' });
  if (!silent) $('#req-reply textarea').focus();
  $('#req-reply').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try { await api('POST', `/api/requests/${r.id}/messages`, { body: new FormData(ev.target).get('body') }); await openRequest(r.id, true); if (state.page === 'requests') renderRequestsPage(); }
    catch (e) { handleError(e); }
  });
  pollNotifications();
}

/* ================================================================ notifications */
let lastUnread = null;
// When someone else changes something, show it without a manual refresh.
// Anything the person is in the middle of typing is left alone.
const typingIn = (sel) => { const box = document.querySelector(sel); const a = document.activeElement; return !!(box && a && box.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
let liveBusy = false;
async function liveRefresh() {
  if (liveBusy || !state.me) return;
  liveBusy = true;
  try {
    if (isAdmin()) await reloadMeta();
    await loadData();
    let held = false;   // something was left alone because the person is typing: catch up on a later check
    if (state.page === 'tasks') renderTaskResults();
    else if (typingIn('#page')) held = true;
    else if (state.page === 'requests') await renderRequestsPage();
    else render();
    const drawerOpen = !document.querySelector('#drawer').classList.contains('hidden');
    const draft = (sel) => { const f = document.querySelector(sel); return f && (f.querySelector('textarea').value.trim() || typingIn(sel)); };
    if (drawerOpen && state.openTaskId) { if (draft('#comment-form')) held = true; else await openTask(state.openTaskId, true); }
    else if (drawerOpen && state.openRequestId) { if (draft('#req-reply')) held = true; else await openRequest(state.openRequestId, true); }
    state.liveHeld = held;
  } finally { liveBusy = false; }
}
async function pollNotifications(showToast) {
  if (!state.me || state.me.must_change_password) return;
  try {
    const n = await api('GET', '/api/notifications');
    state.notifs = n;
    if (showToast && state.rev !== undefined && (n.rev !== state.rev || state.liveHeld)) { state.rev = n.rev; liveRefresh(); }
    state.rev = n.rev;
    const badge = n.unread ? `<span class="bell-n">${n.unread > 99 ? '99+' : n.unread}</span>` : '';
    $('#mobile-bell').innerHTML = icon('bell') + badge;
    const side = $('#side-bell'); if (side) side.innerHTML = `${icon('bell')}<span>Notifications</span><span class="count">${n.unread || ''}</span>`;
    if (showToast && lastUnread !== null && n.unread > lastUnread && n.items[0] && !n.items[0].read_at) toast(n.items[0].body, notifIcon(n.items[0].kind));
    lastUnread = n.unread;
  } catch (e) { if (e.status === 401) handleError(e); }
}
// Check for changes every 10 seconds while the page is on screen, and straight away when someone comes back to it.
setInterval(() => { if (document.visibilityState === 'visible') pollNotifications(true); }, 10000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pollNotifications(true); });
window.addEventListener('focus', () => pollNotifications(true));

async function openNotifications() {
  await pollNotifications();
  const n = state.notifs || { items: [] };
  openModal(`
    ${modalHead('Notifications', isAdmin() ? 'New logins and every new request appear here.' : 'Replies and requests appear here.')}
    <div class="modal-body notif-list">
      ${n.items.length ? n.items.map((x) => `<button class="notif ${x.read_at ? '' : 'unread'}" data-action="open-notif" data-id="${x.id}" data-kind="${esc(x.kind)}" data-ref="${x.ref_id || ''}">
        <span class="notif-ic ${x.kind === 'stale' || x.kind === 'broadcast' ? x.kind : ''}">${icon(notifIcon(x.kind))}</span>
        <span><span class="notif-body">${esc(x.body)}</span><span class="muted small">${esc(timeAgo(x.created_at))}</span></span></button>`).join('')
      : emptyInline('Nothing new. You are all caught up.')}
    </div>
    <div class="modal-foot">
      ${n.unread ? `<button class="btn" data-action="read-all">${icon('check')} Mark all as read</button>` : ''}
      <button class="btn primary" data-action="close-modal">Close</button>
    </div>`, 'sm');
}

/* ================================================================ account & password */
function openAccount() {
  const me = state.me;
  openModal(`
    ${modalHead('My account')}
    <div class="modal-body">
      <div class="person" style="margin:10px 0 6px">${avatar(me.name, 'lg')}<span><span class="n" style="font-size:18px">${esc(me.name)}</span><br><span class="r">${esc(me.username)} · ${esc(roleLine(me))}</span></span></div>
    </div>
    <div class="modal-foot" style="flex-direction:column">
      <button class="btn block" data-action="broadcast">${icon('megaphone')} Broadcast</button>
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
        <label class="field">New password <span class="hint">8+ characters with letters and numbers</span><input name="new_password" type="password" minlength="8" required autocomplete="new-password"></label>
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
  } catch (e) { $('#login-error').textContent = e.status === 401 ? 'That email or password is not right. Please try again.' : e.message; }
  finally { btn.disabled = false; btn.textContent = 'Log in'; }
});

$('#signup-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const err = $('#signup-error'); err.textContent = '';
  const d = Object.fromEntries(new FormData(ev.target));
  d.username = String(d.username || '').trim().toLowerCase();
  if (!d.name.trim()) { err.textContent = 'Please type your full name.'; return; }
  if (!isCompanyEmail(d.username)) { err.textContent = `Please use your company email ending in @${COMPANY()}.`; return; }
  if (!d.section || !d.department) { err.textContent = 'Please choose your section and department.'; return; }
  if (d.password.length < 8 || !/[A-Za-z]/.test(d.password) || !/[0-9]/.test(d.password)) { err.textContent = 'Password needs at least 8 characters, with a letter and a number.'; return; }
  if (d.password !== d.confirm_password) { err.textContent = 'The two passwords do not match.'; return; }
  const btn = ev.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Creating…';
  try {
    await api('POST', '/api/signup', d);
    $('#login-username').value = d.username;
    ev.target.reset();
    showAuth('signup-done');
  } catch (e) { err.textContent = e.message; }
  finally { btn.disabled = false; btn.textContent = 'Create account'; }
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
  'new-task': async () => { await loadData(); openTaskForm(null); },
  'assign-to': async (el) => { await loadData(); openTaskForm(null, Number(el.dataset.id)); },
  'open-task': (el) => openTask(Number(el.dataset.id)),
  'quick-status': (el) => setStatus(Number(el.dataset.id), el.dataset.status),
  'drawer-status': (el) => setStatus(Number(el.dataset.id), el.dataset.status),
  'edit-task': async () => { await loadData(); openTaskForm(state.drawerTask); },
  'notifications': () => openNotifications(),
  'broadcast': () => openBroadcast(),
  'hide-broadcast': (el) => {
    const h = hiddenBroadcasts(); h.push(Number(el.dataset.id));
    localStorage.setItem('bc-hidden-' + state.me.id, JSON.stringify(h.slice(-50)));
    el.closest('.broadcast-banner').remove();
  },
  'login-list': () => openLoginList(),
  'show-signup': () => { $('#login-error').textContent = ''; showAuth('signup-form'); },
  'show-login': () => { $('#signup-error').textContent = ''; showAuth('login-form'); },
  'approve-user': async (el) => {
    try {
      await api('PUT', `/api/users/${el.dataset.id}`, { approved: true });
      toast('Approved. They can log in now.', 'check');
      await loadData(); renderUserResults();
    } catch (e) { handleError(e); }
  },
  'reject-user': async (el) => {
    const u = state.users.find((x) => x.id === Number(el.dataset.id)); if (!u) return;
    if (!(await confirmDialog('Turn down this account?', `${u.name} (${u.username}) will not be able to log in, and the account will be removed.`, 'Turn down'))) return;
    try { await api('DELETE', `/api/users/${u.id}`); toast('Account removed', 'check'); await loadData(); renderUserResults(); }
    catch (e) { handleError(e); }
  },
  'download-logins': () => downloadLogins(),
  'sync-sheet': async () => { try { await api('POST', '/api/logins/sync', {}); toast('Sending the list to Google Sheets…', 'sheet'); setTimeout(() => { if (!$('#modal').classList.contains('hidden')) openLoginList(); }, 6000); } catch (e) { handleError(e); } },
  'read-all': async () => { await api('POST', '/api/notifications/read', {}).catch(() => {}); closeModal(); pollNotifications(); },
  'open-notif': async (el) => {
    await api('POST', '/api/notifications/read', { id: Number(el.dataset.id) }).catch(() => {});
    closeModal(); pollNotifications();
    if (el.dataset.kind === 'request' && el.dataset.ref) openRequest(Number(el.dataset.ref));
    else if ((el.dataset.kind === 'login' || el.dataset.kind === 'signup') && isAdmin()) go('users');
    else if ((el.dataset.kind === 'file' || el.dataset.kind === 'stale') && el.dataset.ref) openTask(Number(el.dataset.ref));
    else if (el.dataset.kind === 'broadcast') go('dashboard');
  },
  'new-request': () => openNewRequest(),
  'remove-file': async (el) => {
    if (!(await confirmDialog('Remove this file?', `“${el.dataset.name}” will be removed from the task for everyone.`, 'Remove'))) { openTask(Number(el.dataset.task), true); return; }
    try { await api('DELETE', `/api/files/${el.dataset.id}`); toast('File removed', 'trash'); } catch (e) { handleError(e); }
    openTask(Number(el.dataset.task), true); refresh();
  },
  'open-request': (el) => openRequest(Number(el.dataset.id)),
  'req-tab': (el) => { state.reqTab = el.dataset.tab; renderRequestsPage(); },
  'request-status': async (el) => {
    try {
      await api('PUT', `/api/requests/${el.dataset.id}`, { status: el.dataset.status });
      toast(el.dataset.status === 'Resolved' ? 'Request resolved ✅' : 'Request opened again', 'check');
      await openRequest(Number(el.dataset.id), true);
      if (state.page === 'requests') renderRequestsPage();
    } catch (e) { handleError(e); }
  },
  'pick-person': (el) => openPickPerson(Number(el.dataset.id)),
  'download': async () => { if (isStaff()) await loadData(); openDownload(); },
  'delete-task': async (el) => {
    if (!(await confirmDialog('Delete this task?', `“${state.drawerTask.title}” and its updates will be removed for good.`, 'Delete'))) return;
    try { await api('DELETE', `/api/tasks/${el.dataset.id}`); closeDrawer(); toast('Task deleted', 'trash'); await refresh(); } catch (e) { handleError(e); }
  },
  'set-view': (el) => { state.view = el.dataset.view; localStorage.setItem('tt_view', state.view); renderTasksPage(); },
  'set-section': (el) => { state.f.section = el.dataset.value; if (!unitsOf(state.f.section).includes(state.f.department)) state.f.department = ''; renderTasksPage(); },
  'set-quick': (el) => { state.f.quick = el.dataset.value; renderTasksPage(); },
  'clear-filters': () => { state.f = { section: '', quick: '', search: '', department: '', priority: '', status: '', assignee: '' }; renderTasksPage(); },
  'hide-tip': () => { localStorage.setItem('tt_tip_board', '1'); renderTasksPage(); },
  'stat': (el) => {
    const k = el.dataset.key;
    state.f = { section: '', quick: ['overdue', 'unassigned'].includes(k) ? k : '', search: '', department: '', priority: '', status: '', assignee: '' };
    if (['Pending', 'In Progress', 'Completed'].includes(k)) { state.f.status = k; state.view = 'list'; localStorage.setItem('tt_view', 'list'); }
    go('tasks');
  },
  'section-tasks': (el) => { state.f = { ...state.f, section: el.dataset.section, quick: '', department: '', status: '', assignee: '' }; go('tasks'); },
  'set-dsection': (el) => { state.df.section = el.dataset.value; renderDeptPage(); },
  'dept-open': (el) => { state.f = { section: el.dataset.section, quick: '', search: '', department: el.dataset.dept, priority: '', status: '', assignee: '' }; go('tasks'); },
  'dept-tasks': (el) => { state.f = { ...state.f, department: el.dataset.dept, section: el.dataset.section || '', quick: '', status: '', assignee: '' }; go('tasks'); },
  'user-tasks': (el) => { state.f = { section: '', quick: '', search: '', department: '', priority: '', status: '', assignee: el.dataset.id }; go('tasks'); },
  'set-usection': (el) => { state.uf.section = el.dataset.value; renderUsersPage(); },
  'set-urole': (el) => { state.uf.role = el.dataset.value; renderUsersPage(); },
  'new-user': () => openUserForm(null),
  'regions': () => openRegions(),
  'toggle-manager': async (el) => {
    const u = state.users.find((x) => x.id === Number(el.dataset.id)); if (!u) return;
    const to = u.role === 'manager' ? 'employee' : 'manager';
    if (to === 'employee' && !(await confirmDialog(`Make ${u.name} an employee?`, `They will stop managing ${u.section} · ${u.department}. Their own tasks stay as they are.`, 'Make employee'))) return;
    try {
      await api('PUT', `/api/users/${u.id}`, { role: to });
      toast(to === 'manager' ? `${firstName(u.name)} is now a manager of ${u.section} · ${u.department} 👍` : `${firstName(u.name)} is now an employee`, 'check');
      await refresh();
    } catch (e) { handleError(e); }
  },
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
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && ev.defaultPrevented) return;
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
