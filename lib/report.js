'use strict';
// Progress reports (PDF and .xlsx for Google Sheets / Excel).

const { PDF } = require('./pdf');
const { buildXlsx } = require('./xlsx');

const LOGO = require('./report-logo');
// Brand colours from the Thermodrain logo: navy, yellow and red.
const C = { navy: '#2c4474', navy900: '#17233f', navy500: '#4e6799', navy200: '#cbd3e6', navy100: '#e8ecf5', navy50: '#f5f7fb', text: '#17233f', muted: '#5b6b8c', border: '#dfe5f1', white: '#ffffff',
  yellow: '#fecb00', yellow100: '#fff3c2', orange: '#f39a12', red: '#e83c25', red100: '#fde3de', green: '#1f9d55' };

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (s) => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const fmtShort = (s) => { if (!s) return '-'; const [y, m, d] = s.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${String(y).slice(2)}`; };
const utcToLocalDate = (s) => (s ? ymd(new Date(String(s).replace(' ', 'T') + 'Z')) : null);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'report';

const PERIODS = {
  all: 'All time',
  month: 'This month',
  last_month: 'Last month',
  '7': 'Last 7 days',
  '30': 'Last 30 days',
  custom: 'Custom dates',
};
// A date typed by the person (YYYY-MM-DD) that really exists.
const validDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && ymd(new Date(`${v}T12:00:00`)) === v;
function periodRange(p) {
  const now = new Date();
  const today = ymd(now);
  if (p === 'month') return [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), today];
  if (p === 'last_month') return [ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)), ymd(new Date(now.getFullYear(), now.getMonth(), 0))];
  if (p === '7' || p === '30') { const d = new Date(now); d.setDate(d.getDate() - (Number(p) - 1)); return [ymd(d), today]; }
  return null;
}

function stats(list, today) {
  const s = { total: list.length, done: 0, inProgress: 0, pending: 0, onHold: 0, overdue: 0, onTime: 0, doneLate: 0 };
  for (const t of list) {
    if (t.status === 'Completed') {
      s.done++;
      if (t.due_date) { if (t.completed_local && t.completed_local > t.due_date) s.doneLate++; else s.onTime++; }
    } else {
      if (t.status === 'In Progress') s.inProgress++;
      if (t.status === 'Pending') s.pending++;
      if (t.status === 'On Hold') s.onHold++;
      if (t.due_date && t.due_date < today) s.overdue++;
    }
  }
  s.pct = s.total ? s.done / s.total : 0;
  return s;
}

/**
 * Collects the tasks a user may export.
 * q: { scope: me|team|all, person, section, department, period }
 * fail(status, message) throws.
 */
function collect(db, user, q, fail, { SECTIONS, DEPARTMENTS, REGIONS = [] }) {
  const scope = q.get('scope') || (user.role === 'admin' ? 'all' : 'me');
  const period = PERIODS[q.get('period')] ? q.get('period') : 'all';
  const personId = /^\d+$/.test(q.get('person') || '') ? Number(q.get('person')) : null;
  const where = [];
  const args = [];
  let title; let subject;
  let person = null;
  if (personId) {
    person = db.prepare(`SELECT id, name, role, section, department FROM users WHERE id=?`).get(personId);
    if (!person) fail(404, 'Person not found');
  }

  if (scope === 'me') {
    if (user.role === 'admin') fail(400, 'Admins have no tasks of their own. Choose "Everyone".');
    where.push('t.assigned_to = ?'); args.push(user.id);
    title = 'My progress';
    subject = `${user.name} · ${cap(user.role)} · ${user.section} · ${user.department}`;
  } else if (scope === 'team') {
    if (user.role !== 'manager') fail(403, 'Only managers can download team progress');
    where.push('(t.assigned_by = ? OR (t.section = ? AND t.department = ?))', '(t.assigned_to IS NULL OR t.assigned_to != ?)');
    args.push(user.id, user.section, user.department, user.id);
    if (person) {
      where.push('t.assigned_to = ?'); args.push(person.id);
      title = 'Team member progress';
      subject = `${person.name} · ${cap(person.role)} · ${person.section} · ${person.department}`;
    } else {
      title = 'Team progress';
      subject = `${user.section} · ${user.department} team · managed by ${user.name}`;
    }
  } else if (scope === 'all') {
    if (user.role !== 'admin') fail(403, 'Only admins can download everyone\'s progress');
    const section = SECTIONS.includes(q.get('section')) ? q.get('section') : '';
    const department = DEPARTMENTS.includes(q.get('department')) || REGIONS.includes(q.get('department')) ? q.get('department') : '';
    if (section) { where.push('t.section = ?'); args.push(section); }
    if (department) { where.push('t.department = ?'); args.push(department); }
    if (person) {
      where.push('t.assigned_to = ?'); args.push(person.id);
      title = 'Progress report';
      subject = `${person.name} · ${cap(person.role)} · ${person.section} · ${person.department}`;
    } else {
      title = 'Company progress';
      subject = `Everyone · ${section || 'All sections'} · ${department || 'All departments'}`;
    }
  } else {
    fail(400, 'Unknown report type');
  }

  let range = periodRange(period);
  if (period === 'custom') {
    const from = q.get('from'), to = q.get('to');
    if (!validDay(from) || !validDay(to)) fail(400, 'Please choose both a start date and an end date');
    if (from > to) fail(400, 'The start date must be before the end date');
    range = [from, to];
  }
  if (range) { where.push(`date(t.created_at, 'localtime') BETWEEN ? AND ?`); args.push(range[0], range[1]); }

  const rows = db.prepare(`
    SELECT t.*, COALESCE(a.name, 'Not assigned yet') AS assignee_name, COALESCE(a.role, '') AS assignee_role, b.name AS assigner_name,
           (SELECT MAX(created_at) FROM comments c WHERE c.task_id = t.id) AS last_update
    FROM tasks t LEFT JOIN users a ON a.id = t.assigned_to JOIN users b ON b.id = t.assigned_by
    WHERE ${where.length ? where.join(' AND ') : '1=1'}
    ORDER BY CASE t.status WHEN 'Completed' THEN 1 ELSE 0 END, COALESCE(t.due_date, '9999-12-31'), t.id`).all(...args);
  for (const r of rows) r.completed_local = utcToLocalDate(r.completed_at);

  const today = ymd(new Date());
  const periodText = period === 'custom' ? `${fmtDate(range[0])} - ${fmtDate(range[1])}`
    : range ? `${PERIODS[period]} (${fmtDate(range[0])} - ${fmtDate(range[1])})` : PERIODS[period];

  // Per-person and per-department breakdowns
  const byPerson = new Map();
  for (const t of rows) {
    const key = t.assigned_to ?? 'none';
    if (!byPerson.has(key)) byPerson.set(key, { name: t.assignee_name, role: t.assignee_role, section: t.section, department: t.department, list: [] });
    byPerson.get(key).list.push(t);
  }
  const people = [...byPerson.values()].map((p) => ({ ...p, s: stats(p.list, today) })).sort((a, b) => a.name.localeCompare(b.name));
  // One row per section + department (Marketing: per region).
  const depts = [];
  for (const section of SECTIONS) {
    for (const d of section === 'Marketing' ? REGIONS : DEPARTMENTS) {
      const list = rows.filter((t) => t.section === section && t.department === d);
      if (list.length) depts.push({ name: d, section, list, s: stats(list, today), open: list.filter((t) => t.status !== 'Completed').length });
    }
  }

  const multiPerson = scope !== 'me' && !person;
  return {
    scope, title, subject, periodText, today, rows, people, depts,
    s: stats(rows, today),
    showPeople: multiPerson && people.length > 0,
    showDepts: scope === 'all' && !person && !q.get('department') && depts.length > 1,
    showAssignee: multiPerson,
    generatedBy: user.name,
    generatedAt: new Date(),
    fileBase: `thermodrain-${slug(scope === 'me' ? user.name : person ? person.name : title)}-${today}`,
  };
}

/* ------------------------------------------------------------------ PDF */
function renderPdf(R) {
  const pdf = new PDF();
  const M = 40;
  const W = pdf.W;
  const CW = W - 2 * M;
  const BOTTOM = pdf.H - 56;
  const logo = pdf.addJpeg('Logo', LOGO);
  let y = 0;

  const genText = `${R.generatedAt.getDate()} ${MONTHS[R.generatedAt.getMonth()]} ${R.generatedAt.getFullYear()}, ${pad(R.generatedAt.getHours())}:${pad(R.generatedAt.getMinutes())}`;

  // ---- first page header
  const lw = 150; const lh = lw * logo.height / logo.width;
  pdf.image('Logo', M, 34, lw, lh);
  pdf.text(W - M, 34, 'TASK TRACKER REPORT', { size: 8.5, bold: true, color: C.muted, align: 'right' });
  pdf.text(W - M, 48, R.title, { size: 20, bold: true, color: C.navy, align: 'right' });
  pdf.rect(M, 84, CW * 0.7, 3, { fill: C.navy });
  pdf.rect(M + CW * 0.7, 84, CW * 0.1, 3, { fill: C.yellow });
  pdf.rect(M + CW * 0.8, 84, CW * 0.1, 3, { fill: C.orange });
  pdf.rect(M + CW * 0.9, 84, CW * 0.1, 3, { fill: C.red });
  pdf.text(M, 98, R.subject, { size: 12, bold: true, color: C.navy, maxW: CW });
  pdf.text(M, 116, `Period: ${R.periodText}   ·   Generated ${genText} by ${R.generatedBy}`, { size: 9, color: C.muted, maxW: CW });
  y = 140;

  // ---- stat cards
  const cards = [['Total tasks', R.s.total], ['Done', R.s.done], ['In progress', R.s.inProgress], ['To do', R.s.pending], ['On hold', R.s.onHold], ['Late (open)', R.s.overdue]];
  const gap = 8; const cw = (CW - gap * (cards.length - 1)) / cards.length; const ch = 56;
  cards.forEach(([label, val], i) => {
    const x = M + i * (cw + gap);
    const dark = i === 0 || (i === 5 && val > 0);
    const warm = i === 2 && val > 0;
    const good = i === 1 && val > 0;
    const box = i === 0 ? { fill: C.navy, radius: 8 } : dark ? { fill: C.red, radius: 8 } : good ? { fill: C.green, radius: 8 } : warm ? { fill: C.yellow, radius: 8 } : { fill: C.navy50, stroke: C.border, radius: 8 };
    pdf.rect(x, y, cw, ch, box);
    if (i === 0) pdf.rect(x, y + ch - 3, cw, 3, { fill: C.yellow });
    pdf.text(x + 12, y + 11, String(val), { size: 20, bold: true, color: dark || good ? C.white : C.navy });
    pdf.text(x + 12, y + 37, label, { size: 8.5, bold: true, color: dark ? (i === 0 ? '#d6def0' : '#fff2ee') : good ? '#e6f7ec' : warm ? C.navy900 : C.muted });
  });
  y += ch + 18;

  // ---- completion bar
  const pct = Math.round(R.s.pct * 100);
  pdf.text(M, y, 'Completion', { size: 10, bold: true, color: C.navy });
  pdf.text(W - M, y, `${pct}% done`, { size: 10, bold: true, color: C.navy, align: 'right' });
  y += 16;
  pdf.rect(M, y, CW, 9, { fill: C.navy100, radius: 4.5 });
  if (pct > 0) pdf.rect(M, y, Math.max(9, CW * R.s.pct), 9, { fill: C.green, radius: 4.5 });
  y += 18;
  pdf.text(M, y, `Done on time: ${R.s.onTime}    ·    Done late: ${R.s.doneLate}    ·    Late and still open: ${R.s.overdue}`, { size: 9, color: C.muted });
  y += 26;

  const newPage = () => {
    pdf.addPage();
    pdf.image('Logo', M, 26, 90, 90 * logo.height / logo.width);
    pdf.text(W - M, 30, `${R.title} · ${R.subject}`, { size: 8.5, color: C.muted, align: 'right', maxW: CW - 110 });
    pdf.line(M, 54, W - M, 54, { color: C.border });
    y = 70;
  };
  const ensure = (h) => { if (y + h > BOTTOM) newPage(); };
  const heading = (txt, note) => {
    ensure(60);
    pdf.text(M, y, txt, { size: 13, bold: true, color: C.navy });
    pdf.rect(M, y + 17, 26, 2.5, { fill: C.yellow });
    if (note) pdf.text(W - M, y + 3, note, { size: 8.5, color: C.muted, align: 'right' });
    y += 22;
  };

  // cols: [{ label, w, align, get(row) => string | string[], bold?(row) }]
  const table = (cols, rows) => {
    const PAD = 6; const LH = 11; const FS = 8.8;
    const head = () => {
      pdf.rect(M, y, CW, 20, { fill: C.navy });
      let x = M;
      for (const c of cols) {
        const tx = c.align === 'right' ? x + c.w - PAD : x + PAD;
        pdf.text(tx, y + 6, c.label, { size: 8, bold: true, color: C.white, align: c.align === 'right' ? 'right' : 'left', maxW: c.w - 2 * PAD });
        x += c.w;
      }
      y += 20;
    };
    ensure(46); head();
    rows.forEach((row, ri) => {
      const cells = cols.map((c) => {
        const v = c.get(row);
        const bold = c.bold ? c.bold(row) : false;
        const lines = Array.isArray(v) ? v : c.wrap ? pdf.wrap(v, c.w - 2 * PAD, FS, bold) : [v];
        return { lines, bold };
      });
      const h = Math.max(...cells.map((c) => c.lines.length)) * LH + 10;
      if (y + h > BOTTOM) { newPage(); head(); }
      if (ri % 2 === 1) pdf.rect(M, y, CW, h, { fill: C.navy50 });
      let x = M;
      cols.forEach((c, i) => {
        cells[i].lines.forEach((ln, li) => {
          const isFlag = ln === 'LATE';
          const tx = c.align === 'right' ? x + c.w - PAD : x + PAD;
          if (isFlag) {
            const fw = pdf.width('LATE', 7, true) + 8;
            pdf.rect(x + PAD, y + 5 + li * LH, fw, 10, { fill: C.red, radius: 5 });
            pdf.text(x + PAD + 4, y + 7 + li * LH, 'LATE', { size: 7, bold: true, color: C.white });
          } else {
            pdf.text(tx, y + 5 + li * LH, ln, { size: FS, bold: cells[i].bold || (c.firstBold && li === 0), color: c.firstBold && li === 0 ? C.navy : C.text,
              align: c.align === 'right' ? 'right' : 'left', maxW: c.wrap ? undefined : c.w - 2 * PAD });
          }
        });
        x += c.w;
      });
      y += h;
      pdf.line(M, y, W - M, y, { color: C.border, lineWidth: 0.5 });
    });
    y += 22;
  };

  const pctText = (s) => `${Math.round(s.pct * 100)}%`;

  if (R.showPeople) {
    heading('Progress by person', `${R.people.length} ${R.people.length === 1 ? 'person' : 'people'}`);
    table([
      { label: 'Name', w: 126, get: (p) => p.name, firstBold: true },
      { label: 'Role', w: 60, get: (p) => cap(p.role) },
      { label: 'Section', w: 58, get: (p) => p.section },
      { label: 'Department', w: 87, get: (p) => p.department },
      { label: 'Total', w: 34, align: 'right', get: (p) => String(p.s.total) },
      { label: 'Done', w: 34, align: 'right', get: (p) => String(p.s.done) },
      { label: 'Open', w: 34, align: 'right', get: (p) => String(p.s.total - p.s.done) },
      { label: 'Late', w: 32, align: 'right', get: (p) => String(p.s.overdue), bold: (p) => p.s.overdue > 0 },
      { label: 'Done %', w: 50, align: 'right', get: (p) => pctText(p.s), bold: () => true },
    ], R.people);
  }

  if (R.showDepts) {
    heading('Progress by department and region');
    table([
      { label: 'Department / region', w: 155, get: (d) => d.name, firstBold: true },
      { label: 'Section', w: 80, get: (d) => d.section },
      { label: 'Open', w: 60, align: 'right', get: (d) => String(d.open) },
      { label: 'Total', w: 55, align: 'right', get: (d) => String(d.s.total) },
      { label: 'Done', w: 55, align: 'right', get: (d) => String(d.s.done) },
      { label: 'Late', w: 50, align: 'right', get: (d) => String(d.s.overdue), bold: (d) => d.s.overdue > 0 },
      { label: 'Done %', w: 60, align: 'right', get: (d) => pctText(d.s), bold: () => true },
    ], R.depts);
  }

  heading('Task details', `${R.rows.length} ${R.rows.length === 1 ? 'task' : 'tasks'}`);
  if (!R.rows.length) {
    pdf.rect(M, y, CW, 50, { fill: C.navy50, stroke: C.border, radius: 8 });
    pdf.text(M + CW / 2, y + 19, 'No tasks in this period.', { size: 11, bold: true, color: C.navy, align: 'center' });
    y += 60;
  } else {
    const who = R.showAssignee
      ? { label: 'Assigned to', w: 82, get: (t) => [t.assignee_name] }
      : { label: 'Given by', w: 82, get: (t) => [t.assigner_name] };
    table([
      { label: 'Task', w: 150, wrap: true, get: (t) => t.title, firstBold: true },
      who,
      { label: 'Department', w: 72, get: (t) => [t.department, t.section] },
      { label: 'Priority', w: 46, get: (t) => t.priority, bold: (t) => t.priority === 'Urgent' },
      { label: 'Status', w: 61, get: (t) => (t.status !== 'Completed' && t.due_date && t.due_date < R.today ? [t.status, 'LATE'] : [t.status]) },
      { label: 'Due', w: 52, get: (t) => fmtShort(t.due_date) },
      { label: 'Done on', w: 52, get: (t) => (t.completed_local ? fmtShort(t.completed_local) : '-') },
    ], R.rows);
  }

  // ---- footers
  const total = pdf.pages.length;
  pdf.pages.forEach((p, i) => {
    pdf.page = p;
    pdf.line(M, pdf.H - 38, W - M, pdf.H - 38, { color: C.border });
    pdf.text(M, pdf.H - 30, 'Thermodrain Task Tracker', { size: 8, bold: true, color: C.navy });
    pdf.text(W - M, pdf.H - 30, `Page ${i + 1} of ${total}`, { size: 8, color: C.muted, align: 'right' });
  });
  return pdf.build();
}

/* ------------------------------------------------------------------ XLSX */
function renderXlsx(R) {
  const H = (v) => ({ v, style: 'header' });
  const pctCell = (s) => ({ v: Math.round(s.pct * 1000) / 1000, style: 'percent' });
  const gen = `${ymd(R.generatedAt)} ${pad(R.generatedAt.getHours())}:${pad(R.generatedAt.getMinutes())}`;
  const sheets = [];

  sheets.push({
    name: 'Summary',
    columns: [{ width: 26 }, { width: 54 }],
    rows: [
      [{ v: `Thermodrain · ${R.title}`, style: 'title' }],
      [{ v: R.subject, style: 'bold' }],
      [{ v: `Period: ${R.periodText}`, style: 'muted' }],
      [{ v: `Generated ${gen} by ${R.generatedBy}`, style: 'muted' }],
      [],
      [H('Measure'), H('Value')],
      ['Total tasks', R.s.total],
      ['Done', R.s.done],
      ['In progress', R.s.inProgress],
      ['To do', R.s.pending],
      ['On hold', R.s.onHold],
      ['Late and still open', R.s.overdue],
      ['Done on time', R.s.onTime],
      ['Done late', R.s.doneLate],
      [{ v: 'Completion', style: 'bold' }, pctCell(R.s)],
    ],
  });

  if (R.showPeople) {
    sheets.push({
      name: 'By person',
      headerRow: 1,
      columns: [{ width: 24 }, { width: 11 }, { width: 10 }, { width: 18 }, { width: 8 }, { width: 8 }, { width: 8 }, { width: 8 }, { width: 10 }, { width: 10 }],
      rows: [
        ['Name', 'Role', 'Section', 'Department', 'Total', 'Done', 'Open', 'Late', 'On time', 'Done %'].map(H),
        ...R.people.map((p) => [p.name, cap(p.role), p.section, p.department, p.s.total, p.s.done, p.s.total - p.s.done, p.s.overdue, p.s.onTime, pctCell(p.s)]),
      ],
    });
  }
  if (R.showDepts) {
    sheets.push({
      name: 'By department',
      headerRow: 1,
      columns: [{ width: 20 }, { width: 12 }, { width: 12 }, { width: 8 }, { width: 8 }, { width: 8 }, { width: 10 }],
      rows: [
        ['Department / region', 'Section', 'Open', 'Total', 'Done', 'Late', 'Done %'].map(H),
        ...R.depts.map((d) => [d.name, d.section, d.open, d.s.total, d.s.done, d.s.overdue, pctCell(d.s)]),
      ],
    });
  }
  sheets.push({
    name: 'Tasks',
    headerRow: 1,
    columns: [{ width: 7 }, { width: 38 }, { width: 44 }, { width: 9 }, { width: 17 }, { width: 20 }, { width: 10 }, { width: 18 }, { width: 9 }, { width: 12 }, { width: 7 }, { width: 11 }, { width: 11 }, { width: 11 }, { width: 11 }],
    rows: [
      ['Task #', 'Task', 'Details', 'Section', 'Department', 'Assigned to', 'Role', 'Given by', 'Priority', 'Status', 'Late?', 'Due date', 'Created', 'Completed', 'Last update'].map(H),
      ...R.rows.map((t) => [
        t.id, t.title, t.description || '', t.section, t.department, t.assignee_name, cap(t.assignee_role), t.assigner_name,
        t.priority, t.status,
        t.status !== 'Completed' && t.due_date && t.due_date < R.today ? 'Yes' : (t.status === 'Completed' && t.due_date && t.completed_local > t.due_date ? 'Done late' : 'No'),
        t.due_date || '', utcToLocalDate(t.created_at) || '', t.completed_local || '', utcToLocalDate(t.last_update) || '',
      ]),
    ],
  });
  return buildXlsx(sheets);
}

function buildReport(db, user, q, fail, consts) {
  const format = q.get('format') === 'xlsx' ? 'xlsx' : 'pdf';
  const R0 = collect(db, user, q, fail, consts);
  const R = consts.polish ? { ...consts.polish(R0), s: R0.s } : R0;
  if (format === 'pdf') return { buffer: renderPdf(R), type: 'application/pdf', filename: `${R.fileBase}.pdf` };
  return { buffer: renderXlsx(R), type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', filename: `${R.fileBase}.xlsx` };
}

module.exports = { buildReport, PERIODS };
