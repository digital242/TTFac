'use strict';
// Minimal PDF writer (no dependencies): A4 pages, Helvetica / Helvetica-Bold, rectangles, lines and one JPEG image.
// Coordinates are in points from the TOP-LEFT corner of the page.

const fs = require('node:fs');
const path = require('node:path');

const WIDTHS = JSON.parse(fs.readFileSync(path.join(__dirname, 'helvetica-widths.json'), 'utf8'));
const PAGE_W = 595.28;
const PAGE_H = 841.89;

// Map text to Windows-1252 bytes (what the standard PDF fonts understand).
const CP1252_EXTRA = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e,
  '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f };
const REPLACE = { '→': '->', '←': '<-', '✓': 'v', '₹': 'Rs.', '\t': ' ' };
function toBytes(str) {
  const out = [];
  for (const ch of String(str ?? '').normalize('NFC')) {
    if (REPLACE[ch]) { for (const c of REPLACE[ch]) out.push(c.charCodeAt(0)); continue; }
    const cp = ch.codePointAt(0);
    if (cp >= 32 && cp < 127) out.push(cp);
    else if (cp >= 160 && cp <= 255) out.push(cp);
    else if (CP1252_EXTRA[ch]) out.push(CP1252_EXTRA[ch]);
    else if (cp === 10 || cp === 13) out.push(32);
    else if (cp >= 0x1f000 || (cp >= 0x2600 && cp <= 0x27bf) || cp === 0xfe0f || cp === 0x200d) continue; // emoji
    else out.push(63); // '?'
  }
  return out;
}
const hex = (bytes) => '<' + bytes.map((b) => b.toString(16).padStart(2, '0')).join('') + '>';
const num = (n) => (Math.round(n * 100) / 100).toString();
function rgb(c) {
  const h = c.replace('#', '');
  return [0, 2, 4].map((i) => num(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
}

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  throw new Error('Not a JPEG');
}

class PDF {
  constructor() {
    this.pages = [];
    this.images = [];
    this.W = PAGE_W;
    this.H = PAGE_H;
    this.addPage();
  }
  addPage() { this.page = []; this.pages.push(this.page); return this; }

  width(str, size = 10, bold = false) {
    const w = WIDTHS[bold ? 'Helvetica-Bold' : 'Helvetica'];
    return toBytes(str).reduce((s, b) => s + (w[b - 32] || 556), 0) * size / 1000;
  }

  // Break text into lines no wider than maxW (breaks long words too).
  wrap(str, maxW, size = 10, bold = false) {
    const lines = [];
    for (const para of String(str ?? '').split(/\r?\n/)) {
      let line = '';
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const test = line ? line + ' ' + word : word;
        if (this.width(test, size, bold) <= maxW) { line = test; continue; }
        if (line) lines.push(line);
        if (this.width(word, size, bold) <= maxW) { line = word; continue; }
        let chunk = '';
        for (const ch of word) {
          if (this.width(chunk + ch, size, bold) > maxW && chunk) { lines.push(chunk); chunk = ''; }
          chunk += ch;
        }
        line = chunk;
      }
      lines.push(line);
    }
    return lines.length ? lines : [''];
  }

  // Cut text with "..." so it fits in maxW.
  fit(str, maxW, size = 10, bold = false) {
    let s = String(str ?? '');
    if (this.width(s, size, bold) <= maxW) return s;
    while (s.length && this.width(s + '...', size, bold) > maxW) s = s.slice(0, -1);
    return s + '...';
  }

  text(x, y, str, { size = 10, bold = false, color = '#0b1a3c', align = 'left', maxW } = {}) {
    let s = maxW ? this.fit(str, maxW, size, bold) : String(str ?? '');
    let tx = x;
    if (align !== 'left') {
      const w = this.width(s, size, bold);
      tx = align === 'right' ? x - w : x - w / 2;
    }
    const baseline = this.H - y - size * 0.8;
    this.page.push(`BT /${bold ? 'F2' : 'F1'} ${num(size)} Tf ${rgb(color)} rg ${num(tx)} ${num(baseline)} Td ${hex(toBytes(s))} Tj ET`);
    return this;
  }

  rect(x, y, w, h, { fill, stroke, lineWidth = 0.75, radius = 0 } = {}) {
    const ops = [];
    if (fill) ops.push(`${rgb(fill)} rg`);
    if (stroke) ops.push(`${rgb(stroke)} RG ${num(lineWidth)} w`);
    const X = x, Y = this.H - y - h;
    if (radius > 0) {
      const r = Math.min(radius, w / 2, h / 2), k = r * 0.5523;
      ops.push(`${num(X + r)} ${num(Y)} m ${num(X + w - r)} ${num(Y)} l ${num(X + w - r + k)} ${num(Y)} ${num(X + w)} ${num(Y + r - k)} ${num(X + w)} ${num(Y + r)} c`
        + ` ${num(X + w)} ${num(Y + h - r)} l ${num(X + w)} ${num(Y + h - r + k)} ${num(X + w - r + k)} ${num(Y + h)} ${num(X + w - r)} ${num(Y + h)} c`
        + ` ${num(X + r)} ${num(Y + h)} l ${num(X + r - k)} ${num(Y + h)} ${num(X)} ${num(Y + h - r + k)} ${num(X)} ${num(Y + h - r)} c`
        + ` ${num(X)} ${num(Y + r)} l ${num(X)} ${num(Y + r - k)} ${num(X + r - k)} ${num(Y)} ${num(X + r)} ${num(Y)} c h`);
    } else {
      ops.push(`${num(X)} ${num(Y)} ${num(w)} ${num(h)} re`);
    }
    ops.push(fill && stroke ? 'B' : fill ? 'f' : 'S');
    this.page.push(ops.join(' '));
    return this;
  }

  line(x1, y1, x2, y2, { color = '#dfe5f1', lineWidth = 0.75 } = {}) {
    this.page.push(`${rgb(color)} RG ${num(lineWidth)} w ${num(x1)} ${num(this.H - y1)} m ${num(x2)} ${num(this.H - y2)} l S`);
    return this;
  }

  // Register a JPEG once, then draw it with image(name, ...).
  addJpeg(name, buffer) {
    const { width, height } = jpegSize(buffer);
    this.images.push({ name, buffer, width, height });
    return { width, height };
  }
  image(name, x, y, w, h) {
    this.page.push(`q ${num(w)} 0 0 ${num(h)} ${num(x)} ${num(this.H - y - h)} cm /${name} Do Q`);
    return this;
  }

  build() {
    const objects = [];
    const add = (body) => { objects.push(body); return objects.length; };
    const catalogId = add(null);
    const pagesId = add(null);
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const imgRefs = this.images.map((im) => {
      const id = add({ stream: im.buffer, dict: `/Type /XObject /Subtype /Image /Width ${im.width} /Height ${im.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode` });
      return `/${im.name} ${id} 0 R`;
    }).join(' ');
    const resources = `<< /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${imgRefs ? ` /XObject << ${imgRefs} >>` : ''} >>`;
    const pageIds = this.pages.map((ops) => {
      const content = add({ stream: Buffer.from(ops.join('\n'), 'latin1'), dict: '' });
      return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${num(this.W)} ${num(this.H)}] /Resources ${resources} /Contents ${content} 0 R >>`);
    });
    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((i) => `${i} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    const chunks = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
    let offset = chunks[0].length;
    const offsets = [];
    objects.forEach((obj, i) => {
      offsets.push(offset);
      let buf;
      if (typeof obj === 'string') buf = Buffer.from(`${i + 1} 0 obj\n${obj}\nendobj\n`, 'latin1');
      else {
        buf = Buffer.concat([
          Buffer.from(`${i + 1} 0 obj\n<< ${obj.dict} /Length ${obj.stream.length} >>\nstream\n`, 'latin1'),
          obj.stream,
          Buffer.from('\nendstream\nendobj\n', 'latin1'),
        ]);
      }
      chunks.push(buf);
      offset += buf.length;
    });
    const xref = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`, ...offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`)].join('');
    chunks.push(Buffer.from(`${xref}trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${offset}\n%%EOF\n`, 'latin1'));
    return Buffer.concat(chunks);
  }
}

module.exports = { PDF };
