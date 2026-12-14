const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(process.env.PIANO_DB || path.join(__dirname, 'progress.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS progress(id INTEGER PRIMARY KEY, body TEXT NOT NULL)');
db.exec(
  'CREATE TABLE IF NOT EXISTS songs(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL)'
);

const readProgress = db.prepare('SELECT body FROM progress WHERE id=1');
const putProgress = db.prepare('INSERT OR REPLACE INTO progress VALUES(1,?)');
const listSongs = db.prepare('SELECT id, name, created FROM songs ORDER BY id DESC');
const getSong = db.prepare('SELECT id, name, data, created FROM songs WHERE id=?');
const insertSong = db.prepare('INSERT INTO songs(name, data, created) VALUES(?,?,?)');
const deleteSong = db.prepare('DELETE FROM songs WHERE id=?');

const port = Number(process.env.PIANO_PORT || 3791);
const host = '127.0.0.1:' + port;
const publicDir = path.resolve(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

async function readBody(req, maxBytes = 1000000) {
  let body = '';
  req.setEncoding('utf8');
  for await (const part of req) {
    body += part;
    if (body.length > maxBytes) {
      const err = new Error('Payload too large');
      err.code = 413;
      throw err;
    }
  }
  return body;
}

const server = http.createServer(async (req, res) => {
  const send = (code, body, type = 'application/json; charset=utf-8') => {
    res.writeHead(code, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY',
    });
    res.end(body);
  };

  try {
    if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== 'http://' + host)) {
      return send(403, '{}');
    }

    const urlPath = (req.url || '/').split('?')[0];

    // Progress API
    if (urlPath === '/api/progress') {
      if (req.method === 'GET') {
        return send(200, readProgress.get()?.body || 'null');
      }
      if (req.method !== 'PUT' || req.headers['content-type'] !== 'application/json') {
        return send(405, '{}');
      }
      const body = await readBody(req, 1000000);
      const d = JSON.parse(body);
      if (
        !Array.isArray(d.done) ||
        !Number.isInteger(d.id) ||
        !Number.isFinite(d.updated) ||
        typeof d.best !== 'object' ||
        !Number.isFinite(d.xp)
      ) {
        return send(400, '{}');
      }
      const current = JSON.parse(readProgress.get()?.body || '{}');
      if (current.updated > d.updated) {
        return send(409, JSON.stringify({ error: 'conflict', serverUpdated: current.updated }));
      }
      putProgress.run(body);
      return send(200, '{"ok":true}');
    }

    // Personal MIDI Songs API
    if (urlPath === '/api/songs') {
      if (req.method === 'GET') {
        return send(200, JSON.stringify(listSongs.all()));
      }
      if (req.method === 'POST') {
        if (req.headers['content-type'] !== 'application/json') return send(405, '{}');
        const body = await readBody(req, 6000000);
        const d = JSON.parse(body);
        if (typeof d.name !== 'string' || !d.name.trim() || !d.data) return send(400, '{}');
        const info = insertSong.run(d.name.trim().slice(0, 120), JSON.stringify(d.data), Date.now());
        return send(201, JSON.stringify({ id: Number(info.lastInsertRowid), name: d.name.trim().slice(0, 120) }));
      }
      return send(405, '{}');
    }

    const songMatch = urlPath.match(/^\/api\/songs\/(\d+)$/);
    if (songMatch) {
      const songId = Number(songMatch[1]);
      if (req.method === 'GET') {
        const row = getSong.get(songId);
        if (!row) return send(404, '{}');
        return send(200, JSON.stringify({ id: row.id, name: row.name, created: row.created, data: JSON.parse(row.data) }));
      }
      if (req.method === 'DELETE') {
        deleteSong.run(songId);
        return send(200, '{"ok":true}');
      }
      return send(405, '{}');
    }

    // Static files from public/
    if (req.method !== 'GET') {
      return send(405, '{}');
    }

    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const filePath = path.resolve(publicDir, rel);
    if (!filePath.startsWith(publicDir + path.sep) && filePath !== publicDir) {
      return send(403, '{}');
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      return send(404, '{}');
    }
    const ext = path.extname(filePath).toLowerCase();
    return send(200, fs.readFileSync(filePath), MIME[ext] || 'application/octet-stream');
  } catch (err) {
    return send(err.code || 400, '{}');
  }
});

server.listen(port, '127.0.0.1', () => console.log('PianoLab http://' + host));
