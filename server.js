const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3001;
const DIR = __dirname;

const db = new DatabaseSync(path.join(DIR, 'submissions.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    data TEXT NOT NULL
  )
`);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsed.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (method === 'POST' && pathname === '/api/submit') {
      const body = await parseBody(req);
      const stmt = db.prepare('INSERT INTO submissions (data) VALUES (?)');
      const result = stmt.run(JSON.stringify(body));
      sendJSON(res, 200, { ok: true, id: Number(result.lastInsertRowid) });
      return;
    }

    if (method === 'GET' && pathname === '/api/submissions') {
      const rows = db.prepare('SELECT id, created_at, data FROM submissions ORDER BY id DESC').all();
      const list = rows.map(r => ({ id: r.id, created_at: r.created_at, data: JSON.parse(r.data) }));
      sendJSON(res, 200, list);
      return;
    }

    var singleMatch = pathname.match(/^\/api\/submissions\/(\\d+)$/);
    if (method === 'GET' && singleMatch) {
      const id = parseInt(singleMatch[1]);
      const row = db.prepare('SELECT id, created_at, data FROM submissions WHERE id = ?').get(id);
      if (!row) { sendJSON(res, 404, { error: 'Not found' }); return; }
      sendJSON(res, 200, { id: row.id, created_at: row.created_at, data: JSON.parse(row.data) });
      return;
    }

    if (method === 'DELETE' && singleMatch) {
      const id = parseInt(singleMatch[1]);
      db.prepare('DELETE FROM submissions WHERE id = ?').run(id);
      sendJSON(res, 200, { ok: true });
      return;
    }

    // Static files
    let filePath = path.join(DIR, pathname === '/' ? 'index.html' : pathname);
    if (pathname === '/admin') filePath = path.join(DIR, 'admin.html');

    const ext = path.extname(filePath);
    const contentType = MIME[ext] || 'application/octet-stream';

    if (!fs.existsSync(filePath)) {
      sendJSON(res, 404, { error: 'Not found' });
      return;
    }

    const content = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);

  } catch (err) {
    console.error('Server error:', err);
    sendJSON(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log('--- 装修需求采集服务 ---');
  console.log('  业主填表: http://localhost:' + PORT);
  console.log('  管理后台: http://localhost:' + PORT + '/admin');
});