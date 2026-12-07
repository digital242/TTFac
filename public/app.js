'use strict';

const state = {
  me: null,
  meta: null,
  page: 'tasks',
  section: '',
  userSection: '',
  overdueOnly: false,
  tasks: [],
  users: [],
  assignable: [],
};

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cls = (s) => String(s).replace(/\s+/g, '-');
const todayStr = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const isOverdue = (t) => t.status !== 'Completed' && t.due_date && t.due_date < todayStr();
const fmtDate = (d) => (d ? new Date(d + (d.length === 10 ? 'T00:00:00' : 'Z')).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const fmtDateTime = (d) => (d ? new Date(d.replace(' ', 'T') + 'Z').toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const options = (list, selected, blank) =>
  (blank ? `<option value="">${esc(blank)}</option>` : '') +
  list.map((v) => `<option value="${esc(v)}" ${v === selected ? 'selected' : ''}>${esc(v)}</option>`).join('');

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body !== undefined || method !== 'GET' ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : method !== 'GET' ? '{}' : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function show(view) {
  for (const id of ['login-view', 'pw-view', 'app-view']) $('#' + id).classList.toggle('hidden', id !== view);
}

function openModal(html) { $('#modal-body').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); $('#modal-body').innerHTML = ''; }

// ------------------------------------------------------------------ boot
async function boot() {
  state.meta = await api('GET', '/api/meta');
  $('#f-department').innerHTML = options(state.meta.departments, '', 'All departments');
  $('#f-status').innerHTML = options(state.meta.statuses, '', 'All statuses');
  $('#f-priority').innerHTML = options(state.meta.priorities, '', 'All priorities');
  try {
    const { user } = await api('GET', '/api/me');
    afterLogin(user);
  } catch {
    show('login-view');
  }
}

function afterLogin(user) {
  state.me = user;
  if (user.must_change_password) { show('pw-view'); return; }
  show('app-view');
  $('#who-name').textContent = user.name;
  $('#who-meta').textContent = user.role === 'admin'
    ? 'Admin · All sections'
    : `${cap(user.role)} · ${user.section} · ${user.department}`;

  const nav = [['tasks', user.role === 'employee' ? 'My Tasks' : 'Tasks']];
  if (user.role === 'admin') nav.push(['users', 'Users']);
  if (user.role === 'manager') nav.push(['users', 'My Team']);
  $('#main-nav').innerHTML = nav.map(([k, l]) => `<button data-page="${k}">${l}</button>`).join('');

  const canAssign = user.role !== 'employee';
  $('#new-task-btn').classList.toggle('hidden', !canAssign);
  $('#f-assignee').classList.toggle('hidden', !canAssign);
  $('#new-user-btn').classList.toggle('hidden', user.role !== 'admin');
  $('#users-title').textContent = user.role === 'admin' ? 'Users' : 'My Team';
  // Managers belong to one section; the section tabs still help admins and anyone assigned across sections.
  setPage('tasks');
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function setPage(page) {
  state.page = page;
  document.querySelectorAll('#main-nav button').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
  $('#tasks-page').classList.toggle('hidden', page !== 'tasks');
  $('#users-page').classList.toggle('hidden', page !== 'users');
  if (page === 'tasks') loadTasks();
  else loadUsers();
}

// ------------------------------------------------------------------ tasks
async function loadAssignable() {
  if (state.me.role === 'employee') return;
  state.assignable = await api('GET', '/api/assignable');
  const sel = $('#f-assignee');
  const cur = sel.value;
  sel.innerHTML = `<option value="">All people</option>` +
    state.assignable.map((u) => `<option value="${u.id}">${esc(u.name)} (${esc(u.department)})</option>`).join('');
  sel.value = cur;
}

async function loadTasks() {
  await loadAssignable().catch(() => {});
  const p = new URLSearchParams();
  if (state.section) p.set('section', state.section);
  for (const [id, key] of [['#f-department', 'department'], ['#f-priority', 'priority'], ['#f-assignee', 'assigned_to']]) {
    if ($(id).value) p.set(key, $(id).value);
  }
  if ($('#f-search').value.trim()) p.set('search', $('#f-search').value.trim());
  try {
    const all = await api('GET', '/api/tasks?' + p);
    state.allForStats = all;
    const status = $('#f-status').value;
    state.tasks = all.filter((t) => (!status || t.status === status) && (!state.overdueOnly || isOverdue(t)));
    renderStats();
    renderTasks();
  } catch (e) { handleError(e); }
}

function renderStats() {
  const all = state.allForStats || [];
  const count = (s) => all.filter((t) => t.status === s).length;
  const status = $('#f-status').value;
  const items = [
    ['', 'Total tasks', all.length, true],
    ['Pending', 'Pending', count('Pending')],
    ['In Progress', 'In progress', count('In Progress')],
    ['Completed', 'Completed', count('Completed')],
    ['__overdue', 'Overdue', all.filter(isOverdue).length],
  ];
  $('#stats').innerHTML = items.map(([key, label, n, dark]) => {
    const active = key === '__overdue' ? state.overdueOnly : !state.overdueOnly && key === status;
    return `<button class="stat ${dark ? 'dark' : ''} ${active && key ? 'active' : ''}" data-stat="${esc(key)}">
      <div class="num">${n}</div><div class="lbl">${label}</div></button>`;
  }).join('');
}

function renderTasks() {
  const rows = state.tasks.map((t) => `
    <tr class="clickable" data-task="${t.id}">
      <td><div class="title">${esc(t.title)}</div>${t.description ? `<div class="sub">${esc(t.description.slice(0, 80))}${t.description.length > 80 ? '…' : ''}</div>` : ''}</td>
      <td>${esc(t.section)}</td>
      <td>${esc(t.department)}</td>
      <td>${esc(t.assignee_name)}<div class="sub">${esc(cap(t.assignee_role))}</div></td>
      <td>${esc(t.assigner_name)}<div class="sub">${esc(cap(t.assigner_role))}</div></td>
      <td><span class="badge p-${cls(t.priority)}">${esc(t.priority)}</span></td>
      <td style="white-space:nowrap">${fmtDate(t.due_date)}${isOverdue(t) ? '<span class="badge overdue">Overdue</span>' : ''}</td>
      <td><span class="badge s-${cls(t.status)}">${esc(t.status)}</span></td>
    </tr>`).join('');
  $('#task-rows').innerHTML = rows;
  $('#task-empty').classList.toggle('hidden', state.tasks.length > 0);
}

function assigneeOptions(selectedId) {
  const groups = {};
  for (const u of state.assignable) {
    const g = state.me.role === 'admin' ? `${u.section} — ${u.department}` : 'Employees';
    (groups[g] ||= []).push(u);
  }
  return `<option value="">Select person…</option>` + Object.keys(groups).sort().map((g) =>
    `<optgroup label="${esc(g)}">${groups[g].map((u) =>
      `<option value="${u.id}" ${u.id === selectedId ? 'selected' : ''}>${esc(u.name)} (${esc(cap(u.role))})</option>`).join('')}</optgroup>`).join('');
}

function taskForm(task) {
  const t = task || { priority: 'Medium' };
  const noPeople = state.assignable.length === 0;
  return `
    <h2>${task ? 'Edit task' : 'New task'}</h2>
    ${noPeople ? `<p class="muted">${state.me.role === 'manager'
      ? 'There are no active employees in your section and department yet. Ask an admin to add them.'
      : 'There are no managers or employees yet. Add users first from the Users page.'}</p>` : ''}
    <form id="task-form">
      <label>Title<input name="title" maxlength="150" required value="${esc(t.title || '')}"></label>
      <label>Description<textarea name="description" maxlength="4000">${esc(t.description || '')}</textarea></label>
      <div class="form-grid">
        <label class="span-2">Assign to<select name="assigned_to" required>${assigneeOptions(t.assigned_to)}</select></label>
        <label>Priority<select name="priority">${options(state.meta.priorities, t.priority)}</select></label>
        <label>Due date<input name="due_date" type="date" value="${esc(t.due_date || '')}"></label>
      </div>
      <p class="muted" style="margin-top:8px">Section and department are taken from the person the task is assigned to.</p>
      <p class="error" id="form-error"></p>
      <div class="modal-actions">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary" ${noPeople ? 'disabled' : ''}>${task ? 'Save changes' : 'Assign task'}</button>
      </div>
    </form>`;
}

function openTaskForm(task) {
  openModal(taskForm(task));
  $('#task-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target));
    f.assigned_to = Number(f.assigned_to);
    f.due_date = f.due_date || null;
    try {
      if (task) await api('PUT', `/api/tasks/${task.id}`, f);
      else await api('POST', '/api/tasks', f);
      closeModal();
      toast(task ? 'Task updated' : 'Task assigned');
      loadTasks();
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}

async function openTask(id) {
  let t;
  try { t = await api('GET', `/api/tasks/${id}`); } catch (e) { return handleError(e); }
  openModal(`
    <h2>${esc(t.title)}</h2>
    <div>
      <span class="badge s-${cls(t.status)}">${esc(t.status)}</span>
      <span class="badge p-${cls(t.priority)}">${esc(t.priority)} priority</span>
      ${isOverdue(t) ? '<span class="badge overdue">Overdue</span>' : ''}
    </div>
    <div class="detail-grid">
      <div><div class="k">Section</div><div class="v">${esc(t.section)}</div></div>
      <div><div class="k">Department</div><div class="v">${esc(t.department)}</div></div>
      <div><div class="k">Due date</div><div class="v">${fmtDate(t.due_date)}</div></div>
      <div><div class="k">Assigned to</div><div class="v">${esc(t.assignee_name)}</div></div>
      <div><div class="k">Assigned by</div><div class="v">${esc(t.assigner_name)} (${esc(cap(t.assigner_role))})</div></div>
      <div><div class="k">Created</div><div class="v">${fmtDateTime(t.created_at)}</div></div>
    </div>
    ${t.description ? `<div class="desc">${esc(t.description)}</div>` : '<p class="muted">No description.</p>'}
    <div class="inline-row">
      <label>Update status<select id="status-select">${options(state.meta.statuses, t.status)}</select></label>
      <button class="btn primary" id="status-save">Update</button>
    </div>
    <div class="comments">
      <h3>Updates &amp; comments</h3>
      ${t.comments.length ? t.comments.map((c) => `
        <div class="comment"><div class="meta"><strong>${esc(c.user_name)}</strong> · ${esc(cap(c.user_role))} · ${fmtDateTime(c.created_at)}</div>
        <div class="body">${esc(c.body)}</div></div>`).join('') : '<p class="muted">No updates yet.</p>'}
      <form id="comment-form" class="inline-row">
        <label>Add a comment<input name="body" maxlength="2000" required placeholder="Write an update…"></label>
        <button class="btn" type="submit">Post</button>
      </form>
    </div>
    <p class="error" id="form-error"></p>
    ${t.can_manage ? `<div class="modal-actions">
      <button class="btn left" id="task-delete">Delete task</button>
      <button class="btn primary" id="task-edit">Edit / reassign</button>
    </div>` : ''}
  `);

  $('#status-save').addEventListener('click', async () => {
    try {
      await api('PUT', `/api/tasks/${t.id}`, { status: $('#status-select').value });
      toast('Status updated');
      loadTasks();
      openTask(t.id);
    } catch (e) { $('#form-error').textContent = e.message; }
  });
  $('#comment-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      await api('POST', `/api/tasks/${t.id}/comments`, { body: new FormData(ev.target).get('body') });
      openTask(t.id);
    } catch (e) { $('#form-error').textContent = e.message; }
  });
  if (t.can_manage) {
    $('#task-edit').addEventListener('click', async () => { await loadAssignable(); ensureAssigneeListed(t); openTaskForm(t); });
    $('#task-delete').addEventListener('click', async () => {
      if (!confirm(`Delete the task "${t.title}"? This cannot be undone.`)) return;
      try { await api('DELETE', `/api/tasks/${t.id}`); closeModal(); toast('Task deleted'); loadTasks(); }
      catch (e) { $('#form-error').textContent = e.message; }
    });
  }
}

// Keep the current assignee selectable in the edit form even if they're no longer in the assignable list.
function ensureAssigneeListed(t) {
  if (!state.assignable.some((u) => u.id === t.assigned_to)) {
    state.assignable = [...state.assignable, { id: t.assigned_to, name: t.assignee_name, role: t.assignee_role, section: t.section, department: t.department }];
  }
}

// ------------------------------------------------------------------ users
async function loadUsers() {
  try {
    state.users = await api('GET', '/api/users');
    renderUsers();
  } catch (e) { handleError(e); }
}

function renderUsers() {
  const isAdmin = state.me.role === 'admin';
  const list = state.users.filter((u) => !state.userSection || u.section === state.userSection);
  $('#user-rows').innerHTML = list.map((u) => `
    <tr>
      <td><strong>${esc(u.name)}</strong>${u.id === state.me.id ? ' <span class="sub">(you)</span>' : ''}</td>
      <td>${esc(u.username)}</td>
      <td><span class="badge role r-${u.role}">${esc(u.role)}</span></td>
      <td>${esc(u.section || 'All')}</td>
      <td>${esc(u.department || 'All')}</td>
      <td>${u.active ? 'Active' : '<span class="badge inactive">Inactive</span>'}</td>
      <td style="text-align:right">${isAdmin && u.role !== 'admin' ? `<button class="btn small" data-edit-user="${u.id}">Edit</button>` : ''}</td>
    </tr>`).join('') || `<tr><td colspan="7" class="empty">No users to show.</td></tr>`;
}

function openUserForm(user) {
  const u = user || { role: 'employee', section: state.userSection || 'Office', active: true };
  openModal(`
    <h2>${user ? 'Edit user' : 'Add user'}</h2>
    <form id="user-form">
      <div class="form-grid">
        <label class="span-2">Full name<input name="name" maxlength="80" required value="${esc(u.name || '')}"></label>
        <label>Username<input name="username" maxlength="40" required pattern="[A-Za-z0-9._\\-]+" value="${esc(u.username || '')}" ${user ? 'disabled' : ''}></label>
        <label>Role<select name="role">
          <option value="employee" ${u.role === 'employee' ? 'selected' : ''}>Employee</option>
          <option value="manager" ${u.role === 'manager' ? 'selected' : ''}>Manager</option>
        </select></label>
        <label>Section<select name="section">${options(state.meta.sections, u.section)}</select></label>
        <label>Department<select name="department">${options(state.meta.departments, u.department)}</select></label>
        <label class="span-2">${user ? 'Reset password (leave blank to keep current)' : 'Temporary password (min 8 characters)'}
          <input name="password" type="text" minlength="8" ${user ? '' : 'required'} autocomplete="new-password"></label>
        ${user ? `<label class="span-2"><input type="checkbox" name="active" ${u.active ? 'checked' : ''} style="display:inline;width:auto;margin-right:6px">Account active</label>` : ''}
      </div>
      <p class="muted" style="margin-top:8px">The user will be asked to change this password at first login.</p>
      <p class="error" id="form-error"></p>
      <div class="modal-actions">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn primary">${user ? 'Save' : 'Add user'}</button>
      </div>
    </form>`);
  $('#user-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const body = Object.fromEntries(fd);
    if (!body.password) delete body.password;
    try {
      if (user) {
        body.active = fd.get('active') === 'on';
        delete body.username;
        await api('PUT', `/api/users/${user.id}`, body);
      } else {
        await api('POST', '/api/users', body);
      }
      closeModal();
      toast(user ? 'User updated' : 'User added');
      loadUsers();
    } catch (e) { $('#form-error').textContent = e.message; }
  });
}

// ------------------------------------------------------------------ password
function openPasswordModal() {
  openModal(`
    <h2>Change password</h2>
    <form id="pw-modal-form">
      <label>Current password<input name="current_password" type="password" required></label>
      <label>New password (min 8 characters)<input name="new_password" type="password" minlength="8" required></label>
      <label>Confirm new password<input name="confirm" type="password" minlength="8" required></label>
      <p class="error" id="form-error"></p>
      <div class="modal-actions">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button class="btn primary" type="submit">Save</button>
      </div>
    </form>`);
  $('#pw-modal-form').addEventListener('submit', (ev) => submitPassword(ev, '#form-error', () => { closeModal(); toast('Password changed'); }));
}

async function submitPassword(ev, errSel, done) {
  ev.preventDefault();
  const f = Object.fromEntries(new FormData(ev.target));
  if (f.new_password !== f.confirm) { $(errSel).textContent = 'New passwords do not match'; return; }
  try {
    await api('POST', '/api/me/password', { current_password: f.current_password, new_password: f.new_password });
    done();
  } catch (e) { $(errSel).textContent = e.message; }
}

// ------------------------------------------------------------------ events
function handleError(e) {
  if (e.status === 401) { state.me = null; show('login-view'); return; }
  toast(e.message);
}

$('#login-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  $('#login-error').textContent = '';
  const f = Object.fromEntries(new FormData(ev.target));
  try {
    const { user } = await api('POST', '/api/login', f);
    ev.target.reset();
    afterLogin(user);
  } catch (e) { $('#login-error').textContent = e.message; }
});

$('#pw-form').addEventListener('submit', (ev) => submitPassword(ev, '#pw-error', async () => {
  ev.target.reset();
  const { user } = await api('GET', '/api/me');
  afterLogin(user);
  toast('Password changed');
}));

document.addEventListener('click', async (ev) => {
  const t = ev.target.closest('[data-action],[data-page],[data-section],[data-stat],[data-task],[data-edit-user]');
  if (!t) {
    if (ev.target === $('#modal')) closeModal();
    return;
  }
  if (t.dataset.action === 'logout') {
    await api('POST', '/api/logout').catch(() => {});
    state.me = null; closeModal(); show('login-view');
  } else if (t.dataset.action === 'close-modal') closeModal();
  else if (t.dataset.action === 'change-password') openPasswordModal();
  else if (t.dataset.page) setPage(t.dataset.page);
  else if (t.dataset.section !== undefined) {
    const group = t.parentElement;
    group.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === t));
    if (group.id === 'section-tabs') { state.section = t.dataset.section; loadTasks(); }
    else { state.userSection = t.dataset.section; renderUsers(); }
  } else if (t.dataset.stat !== undefined) {
    if (t.dataset.stat === '__overdue') { state.overdueOnly = !state.overdueOnly; $('#f-status').value = ''; }
    else { state.overdueOnly = false; $('#f-status').value = t.dataset.stat; }
    loadTasks();
  } else if (t.dataset.task) openTask(Number(t.dataset.task));
  else if (t.dataset.editUser) openUserForm(state.users.find((u) => u.id === Number(t.dataset.editUser)));
});

document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeModal(); });

for (const id of ['#f-department', '#f-status', '#f-priority', '#f-assignee']) {
  $(id).addEventListener('change', () => { if (id === '#f-status') state.overdueOnly = false; loadTasks(); });
}
let searchTimer;
$('#f-search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadTasks, 250); });
$('#new-task-btn').addEventListener('click', async () => { await loadAssignable(); openTaskForm(null); });
$('#new-user-btn').addEventListener('click', () => openUserForm(null));

boot();
