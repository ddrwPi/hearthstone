// Hearthmark's service worker: keeps a copy of the whole built game on the device, so it opens and plays with
// no connection. This file is a template: `vite build` (the plugin in vite.config.js) fills in the list of the
// build's files and writes it out as dist/sw.js. The page's side is src/systems/offline.js.
//
// Every file is kept under its path plus a hash of its contents, in one cache. A new build is a new list:
// installing it downloads only the files whose hash changed, and it takes over (dropping what the old build
// alone used) at once if the title menu is up, else when the player reloads from the "new version" notice or every
// open copy of the game has closed. Until then the running game keeps getting the files it started with.
//
// /api (save sync) and anything else not in the list is left to the network, exactly as without this file.
const VERSION = '__VERSION__';
const FILES = new Map(/*__FILES__*/[]); // path within the build -> first 16 hex digits of its SHA-256
const CACHE = 'hearthmark-files-1';
const BASE = new URL('./', self.location).pathname; // the folder the game is served from
const TYPES = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json',
  webmanifest: 'application/manifest+json', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf',
};
const urlOf = (rel) => new URL(rel.split('/').map(encodeURIComponent).join('/'), self.location).href;
const keyOf = (rel, hash) => urlOf(rel) + '?v=' + hash;

async function tell(msg) {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage(msg);
}

// Download one file and keep it, but only if it is exactly the file this build was made with: a sign-in page
// from hotel wifi, or a file from a deploy that landed halfway through, must never be saved in its place.
async function keep(cache, rel, hash) {
  const res = await fetch(urlOf(rel), { cache: 'no-cache', credentials: 'same-origin' }); // no-cache: reuse what the page just loaded, after checking it is current
  if (!res.ok) throw new Error(rel + ': ' + res.status);
  const buf = await res.arrayBuffer();
  const hex = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (!hex.startsWith(hash)) throw new Error(rel + ': not the file this build expects');
  const ext = rel.slice(rel.lastIndexOf('.') + 1).toLowerCase();
  await cache.put(keyOf(rel, hash), new Response(buf, { headers: { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Content-Length': String(buf.byteLength), 'Accept-Ranges': 'bytes' } }));
}

async function install() {
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const todo = [...FILES].filter(([rel, hash]) => !have.has(keyOf(rel, hash)));
  const total = FILES.size; let done = total - todo.length, failed = null, said = 0;
  const say = (force) => { const now = Date.now(); if (force || now - said > 200) { said = now; tell({ type: 'progress', done, total, version: VERSION }); } };
  say(true);
  // A few at a time. What has arrived stays in the cache, so an install cut short picks up where it stopped.
  const worker = async () => {
    for (let job; !failed && (job = todo.pop());) {
      try { await keep(cache, ...job); } catch { try { await keep(cache, ...job); } catch (err) { failed = err; return; } } // one more try for a dropped connection
      done++; say(false);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  if (failed) throw failed; // not installed: the browser tries again on a later visit
  say(true);
}

self.addEventListener('install', (e) => e.waitUntil(install()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const keepers = new Set([...FILES].map(([rel, hash]) => keyOf(rel, hash)));
  for (const req of await cache.keys()) if (!keepers.has(req.url)) await cache.delete(req); // files only an older build used
  await self.clients.claim(); // a first visit: serve the open page from here on, without a reload
})()));

// The page asks for this when the player chooses to reload into a build that is downloaded and waiting.
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'apply') self.skipWaiting(); });

// Safari plays sound by asking for byte ranges, and wants a ranged answer.
async function ranged(res, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!m || (!m[1] && !m[2])) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const start = m[1] ? +m[1] : Math.max(0, size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type'), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

async function serve(req, rel, hash) {
  const hit = await (await caches.open(CACHE)).match(keyOf(rel, hash));
  if (!hit) return fetch(req); // not kept (the browser cleared its storage): the network, as before
  const range = req.headers.get('range');
  return range ? ranged(hit, range) : hit;
}

self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  let rel; try { rel = decodeURIComponent(url.pathname.slice(BASE.length)); } catch { return; }
  if (rel === '') rel = 'index.html'; // the game's address itself, whatever follows the "?"
  const hash = FILES.get(rel);
  if (hash) e.respondWith(serve(req, rel, hash));
});
