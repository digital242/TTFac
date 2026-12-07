// Thermodrain Task Tracker on Netlify: every /api/* request runs here.
//
// The tracker keeps its data in one SQLite file. On Netlify that file lives in Netlify Blobs
// (Netlify's built-in storage, kept across deploys and restarts):
//   1. load the newest copy of the database into /tmp (re-used while it is still the newest)
//   2. run the request with exactly the same code as the normal server (lib/app.js)
//   3. if anything changed, save the file back — only if nobody else saved in the meantime;
//      if someone did, load their copy and run the request again, so no change is ever lost.
import fs from 'node:fs';
import { Readable } from 'node:stream';
import { getStore } from '@netlify/blobs';
import app from '../../lib/app.js';
import sec from '../../lib/security.js';
import logins from '../../lib/logins.js';
import assistant from '../../lib/assistant.js';
import Anthropic from '@anthropic-ai/sdk';   // imported here so Netlify packs it with the function

assistant.useSdk(Anthropic);

sec.setHttps(true);          // Netlify always serves HTTPS: secure cookies + HSTS
logins.setServerless(true);  // send the Google Sheet update after the reply instead of on a timer

const DIR = process.env.TT_TMP_DIR || '/tmp/thermodrain';
const FILE = `${DIR}/tracker.db`;
const KEY = 'tracker.db';
let etag = null;             // version of the database currently open here

function openLocal(bytes) {
  app.closeDatabase();
  fs.mkdirSync(DIR, { recursive: true });
  for (const f of [FILE, `${FILE}-journal`]) fs.rmSync(f, { force: true });
  if (bytes) fs.writeFileSync(FILE, bytes);
  app.openDatabase(FILE, { wal: false });
}

async function load(store, force) {
  if (!force && etag) {
    const meta = await store.getMetadata(KEY);
    if (meta && meta.etag === etag) return;          // our copy is still the newest
  }
  const got = await store.getWithMetadata(KEY, { type: 'arrayBuffer' });
  if (!got) {                                        // very first run: create the database
    openLocal(null);
    const r = await store.set(KEY, fs.readFileSync(FILE), { onlyIfNew: true });
    if (r.modified) { etag = r.etag; return; }
    return load(store, true);                        // another request created it first
  }
  openLocal(Buffer.from(got.data));
  etag = got.etag;
}

// Run lib/app.js's Node-style handler with a Web Request, collecting the reply.
function run(request, body, ip) {
  return new Promise((resolve, reject) => {
    const url = new URL(request.url);
    const req = Readable.from(body && body.length ? [body] : []);
    req.method = request.method;
    req.url = url.pathname + url.search;
    req.headers = Object.fromEntries(request.headers);
    if (!req.headers.host) req.headers.host = url.host;
    req.socket = { remoteAddress: ip || '' };
    const res = {
      statusCode: 200, headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      writeHead(status, headers = {}) { this.statusCode = status; for (const [k, v] of Object.entries(headers)) this.setHeader(k, v); return this; },
      end(data) { resolve({ status: this.statusCode, headers: this.headers, body: data }); return this; },
      onLater(later) { resolve({ later }); },   // e.g. Ask Claude: answered after the database is saved
    };
    Promise.resolve(app.handle(req, res)).catch(reject);
  });
}

// One request at a time per machine: they share the open database file.
let queue = Promise.resolve();
function exclusive(fn) {
  const next = queue.then(fn, fn);
  queue = next.catch(() => {});
  return next;
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export default async (request, context) => {
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  const body = hasBody ? Buffer.from(await request.arrayBuffer()) : null;
  if (body && body.length > 1e6) return Response.json({ error: 'Request too large' }, { status: 413 });
  const out = await exclusive(() => handle(request, body, context));
  if (out instanceof Response) return out;
  // Slow work that does not touch the database (Ask Claude) runs outside the queue.
  const done = await app.finishLater(out.later);
  return new Response(JSON.stringify(done.body), { status: done.status, headers: app.laterHeaders() });
};

async function handle(request, body, context) {
  const store = getStore({ name: 'thermodrain', consistency: 'strong' });
  for (let attempt = 0; attempt < 8; attempt++) {
    if (attempt) await pause(40 * attempt + Math.random() * 120);
    await load(store, attempt > 0);
    const before = app.changeCount();
    const out = await run(request, body, context.ip);
    let saved = app.changeCount() === before;
    if (!saved) {
      const r = await store.set(KEY, fs.readFileSync(FILE), { onlyIfMatch: etag });
      if (r.modified) { etag = r.etag; saved = true; }
    }
    if (saved) {
      const sync = logins.takePendingSync();
      if (sync) { if (context.waitUntil) context.waitUntil(sync()); else await sync(); }
      if (out.later) return out;
      const headers = new Headers();
      for (const [k, v] of Object.entries(out.headers)) headers.set(k, String(v));
      return new Response(request.method === 'HEAD' ? null : out.body ?? null, { status: out.status, headers });
    }
    logins.takePendingSync();
    etag = null;                                     // someone saved first: reload and run again
  }
  return Response.json({ error: 'The tracker is busy. Please try again.' }, { status: 503 });
}

export const config = { path: '/api/*' };
