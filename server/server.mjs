// Hearthmark's server: hands out the built game (dist/) and keeps each player's save in step across their devices.
// No dependencies; Node 20 or newer. It is meant to sit behind nginx, bound to the loopback (see deploy/).
//
// Sync is by code, not by account. A device asks for a profile and gets a 12-character code; any device that
// sends that code as a Bearer token reads and writes that profile's one save. The server keeps a revision number:
// a save is accepted only from a device that has seen the current revision, so two devices cannot silently
// overwrite each other. The game's side is src/systems/sync.js.
//
//   POST /api/profile            -> { code }                        a new, empty profile
//   GET  /api/save               -> { rev, at, device, stamp, save }    save is null until one is sent
//   PUT  /api/save  { base, device, stamp, save }
//                                -> 200 { rev, at }                 base was the current revision
//                                -> 409 { rev, at, device, stamp, line }   someone else saved since `base`
//   GET  /api/health             -> { ok: true }
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = +(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const DIST = path.resolve(process.env.DIST_DIR || path.join(HERE, '..', 'dist'));
const DATA = path.resolve(process.env.DATA_DIR || path.join(HERE, '..', 'data'));
const MAX_BODY = 1024 * 1024; // a late-game save is tens of kB
const MAX_PROFILES = +(process.env.MAX_PROFILES || 500);
const TRUST_PROXY = process.env.TRUST_PROXY === '1'; // behind nginx: the caller's address is in X-Real-IP

fs.mkdirSync(DATA, { recursive: true });

// ---------- small helpers ----------
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O or U to misread
const newCode = () => [...crypto.randomBytes(12)].map((b) => ABC[b & 31]).join(''); // 60 bits
function tidyCode(s) {
  const t = String(s || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  return t.length === 12 && [...t].every((c) => ABC.includes(c)) ? t : null;
}
// The file is named by a hash of the code, so the data folder alone does not give anyone a working code.
const fileOf = (code) => path.join(DATA, 'p_' + crypto.createHash('sha256').update(code).digest('hex').slice(0, 40) + '.json');
const readJSON = (fp) => { try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { return null; } };
const writeJSON = (fp, obj) => { fs.writeFileSync(fp + '.tmp', JSON.stringify(obj)); fs.renameSync(fp + '.tmp', fp); }; // never half a file
const validSave = (s) => !!s && s.version === 1 && typeof s.name === 'string' && s.name.length <= 40 && !!s.time && typeof s.time.day === 'number' && Array.isArray(s.inv) && !!s.bonds && !!s.quests;
const num = (n) => (Number.isFinite(+n) ? +n : 0);
const lineOf = (s) => (s ? { name: String(s.name).slice(0, 40), level: num(s.level), day: num(s.time?.day), gold: num(s.gold) } : null);
const ipOf = (req) => (TRUST_PROXY && req.headers['x-real-ip']) || req.socket.remoteAddress || '?';

// Fixed-window limiter: at most `max` hits per `ms` for a key.
const hits = new Map();
function allow(key, max, ms) {
  const now = Date.now(); let h = hits.get(key);
  if (!h || now > h.until) { h = { n: 0, until: now + ms }; hits.set(key, h); }
  return ++h.n <= max;
}
setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (now > h.until) hits.delete(k); }, 60_000).unref();

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    const chunks = []; let size = 0, over = false;
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) over = true; else chunks.push(c); });
    req.on('end', () => { if (over) return resolve({ over: true }); try { resolve({ body: JSON.parse(Buffer.concat(chunks).toString('utf8')) }); } catch { resolve({ body: null }); } });
    req.on('error', () => resolve({ body: null }));
  });
}

// ---------- the sync API ----------
async function api(req, res, route) {
  const ip = ipOf(req);
  if (route === '/health') return send(res, 200, { ok: true });
  if (!allow('all:' + ip, 240, 60_000)) return send(res, 429, { error: 'slow down' });

  if (route === '/profile') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method' });
    if (!allow('new:' + ip, 6, 3_600_000)) return send(res, 429, { error: 'too many new profiles' });
    if (fs.readdirSync(DATA).filter((f) => /^p_[0-9a-f]+\.json$/.test(f)).length >= MAX_PROFILES) return send(res, 507, { error: 'full' });
    const code = newCode();
    writeJSON(fileOf(code), { created: Date.now(), rev: 0, at: 0, device: null, stamp: null, save: null });
    return send(res, 200, { code });
  }

  if (route === '/save') {
    const code = tidyCode((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
    const fp = code && fileOf(code), cur = fp && readJSON(fp);
    if (!cur) { // a wrong code: count it, so codes cannot be guessed at speed
      if (!allow('bad:' + ip, 30, 600_000)) return send(res, 429, { error: 'too many wrong codes' });
      return send(res, 401, { error: 'unknown code' });
    }
    if (req.method === 'GET') return send(res, 200, { rev: cur.rev, at: cur.at, device: cur.device, stamp: cur.stamp, save: cur.save });
    if (req.method !== 'PUT') return send(res, 405, { error: 'method' });
    if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'type' });
    const { body, over } = await readBody(req);
    if (over) return send(res, 413, { error: 'too large' });
    if (!body || !validSave(body.save)) return send(res, 400, { error: 'not a save' });
    const now = readJSON(fp) || cur; // read again: the body took a moment to arrive
    if (body.base !== now.rev) return send(res, 409, { rev: now.rev, at: now.at, device: now.device, stamp: now.stamp, line: lineOf(now.save) });
    if (now.save) writeJSON(fp.replace(/\.json$/, '.prev.json'), now); // one step of undo, kept on the server only
    const next = { created: now.created, rev: now.rev + 1, at: Date.now(), device: body.device === 'phone' ? 'phone' : 'computer', stamp: typeof body.stamp === 'string' ? body.stamp.slice(0, 40) : null, save: body.save };
    try { writeJSON(fp, next); } catch { return send(res, 500, { error: 'write' }); }
    return send(res, 200, { rev: next.rev, at: next.at });
  }
  send(res, 404, { error: 'no such route' });
}

// ---------- the game's files ----------
const TYPES = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json',
  webmanifest: 'application/manifest+json', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8', map: 'application/json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', glb: 'model/gltf-binary',
};
const SQUASH = new Set(['html', 'js', 'css', 'json', 'webmanifest', 'svg', 'txt', 'map', 'glb']); // the models go down to about 40% of their size
const gz = new Map(); // path -> { tag, buf }: each of those files, gzipped once and kept (about 18 MB in all)
// Off the main thread, so a save going through is never held up. `buf` is a promise of the gzipped bytes.
function gzipped(fp, tag) {
  let z = gz.get(fp);
  if (!z || z.tag !== tag) {
    z = { tag, buf: fs.promises.readFile(fp).then((b) => new Promise((ok, no) => zlib.gzip(b, (err, out) => (err ? no(err) : ok(out))))) };
    gz.set(fp, z); z.buf.catch(() => { if (gz.get(fp) === z) gz.delete(fp); }); // try again next time
  }
  return z.buf;
}

const tagOf = (st) => `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;

function file(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let rel; try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400); return res.end(); }
  if (rel.endsWith('/')) rel += 'index.html';
  const fp = path.join(DIST, rel);
  if (fp !== DIST && !fp.startsWith(DIST + path.sep)) { res.writeHead(403); return res.end(); } // nothing above dist/
  let st; try { st = fs.statSync(fp); } catch { st = null; }
  if (!st || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  const ext = path.extname(fp).slice(1).toLowerCase();
  const tag = tagOf(st);
  const head = {
    'Content-Type': TYPES[ext] || 'application/octet-stream', ETag: tag, 'X-Content-Type-Options': 'nosniff',
    // Vite names everything in assets/ by its contents, so those never change; the rest is checked on each visit.
    'Cache-Control': rel.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
  if (SQUASH.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    return gzipped(fp, tag).then((buf) => {
      res.writeHead(200, { ...head, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding', 'Content-Length': buf.length });
      res.end(req.method === 'HEAD' ? undefined : buf);
    }).catch(() => { if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'text/plain' }); res.end('Server error'); } else res.destroy(); });
  }
  head['Accept-Ranges'] = 'bytes';
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); // Safari asks for sound in ranges
  if (m && (m[1] || m[2])) {
    let start = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
    return req.method === 'HEAD' ? res.end() : fs.createReadStream(fp, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...head, 'Content-Length': st.size });
  return req.method === 'HEAD' ? res.end() : fs.createReadStream(fp).pipe(res);
}

const server = http.createServer((req, res) => {
  const pathname = (req.url || '/').split('?')[0];
  if (pathname === '/api' || pathname.startsWith('/api/')) return api(req, res, pathname.slice(4)).catch(() => { if (!res.headersSent) send(res, 500, { error: 'server' }); else res.end(); });
  file(req, res, pathname);
});
server.requestTimeout = 30_000; server.headersTimeout = 15_000;
server.listen(PORT, HOST, () => {
  console.log(`hearthmark: http://${HOST}:${PORT}  game ${DIST}  saves ${DATA}`);
  warm();
});
// Gzip the models as the server starts, one at a time, so the first player after a deploy does not wait for it.
async function warm() {
  const dir = path.join(DIST, 'models'); let names; try { names = await fs.promises.readdir(dir); } catch { return; }
  for (const n of names) if (n.endsWith('.glb')) { const fp = path.join(dir, n); try { await gzipped(fp, tagOf(await fs.promises.stat(fp))); } catch { /* made when asked for */ } }
}
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => server.close(() => process.exit(0)));
