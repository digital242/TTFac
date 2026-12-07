'use strict';
// Thermodrain Task Tracker — normal Node.js server (Node 22.5+, no packages needed).
// Run: npm start   (PORT and DATA_DIR env vars are optional)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const sec = require('./lib/security');
const app = require('./lib/app');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');

fs.mkdirSync(DATA_DIR, { recursive: true });
sec.initLog(DATA_DIR);
app.openDatabase(path.join(DATA_DIR, 'tracker.db'), { wal: true, dataDir: DATA_DIR });

const server = http.createServer(app.handle);
// Drop slow or stalled connections (slowloris-style attacks).
server.headersTimeout = 15e3;
server.requestTimeout = 30e3;
server.keepAliveTimeout = 5e3;
server.maxHeadersCount = 60;
server.listen(PORT, () => console.log(`Thermodrain Task Tracker running at http://localhost:${PORT}`));
