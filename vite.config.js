import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';

// Cloud sync (src/systems/sync.js) talks to /api on the game's own address. On the hosted game that is
// server/server.mjs. Here, the dev server and `npm run phone` pass /api on to the hosted server, so the game
// on this computer shares saves with the hosted one. HM_SYNC points it elsewhere (a server run locally).
const sync = { '/api': { target: process.env.HM_SYNC || 'https://hearthmark.techpal.store', changeOrigin: true } };

// A build ships the drawn sprites as lossless WebP: the same pixels in about 40% of the size. The PNGs in
// public/sprites stay the originals, which the art tools read and write. The converter is cwebp (Homebrew's `webp`,
// Alpine's `libwebp-tools`, which the Dockerfile adds). Without it the build still works and ships the PNGs.
const cwebp = (() => { try { execFileSync('cwebp', ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } })();
async function webpSprites(out) {
  if (!cwebp) return console.warn('sprites: cwebp was not found, so they ship as PNG (install webp to make the download smaller)');
  const dir = path.join(out, 'sprites'); if (!fs.existsSync(dir)) return;
  const todo = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.png')).map((f) => path.join(dir, f)), n = todo.length;
  let was = 0, now = 0;
  const worker = async () => {
    for (let png; (png = todo.pop());) {
      const webp = png.replace(/\.png$/, '.webp');
      await promisify(execFile)('cwebp', ['-quiet', '-lossless', '-exact', '-m', '4', png, '-o', webp]); // a failure stops the build: the game would ask for a file that is not there
      was += fs.statSync(png).size; now += fs.statSync(webp).size; fs.unlinkSync(png);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  if (n) console.log(`sprites: ${n} as WebP, ${(was / 1e6).toFixed(1)} MB down to ${(now / 1e6).toFixed(1)} MB`);
}

// Offline play: once the build is written, list every file in it with a hash of its contents and write
// dist/sw.js from the template src/sw.js with that list filled in. The service worker keeps exactly those
// files on the device. Builds only; the dev server has no service worker.
const SKIP = /(^|\/)(sw\.js|\.DS_Store)$|\.(map|woff)$/; // .woff: every browser that can run this takes the .woff2 beside it
function offline() {
  let out = 'dist';
  return {
    name: 'hearthmark-offline',
    apply: 'build',
    configResolved(c) { out = path.resolve(c.root, c.build.outDir); },
    async closeBundle() {
      if (!fs.existsSync(path.join(out, 'index.html'))) return; // the build failed; nothing to list
      await webpSprites(out); // first: the list below is of the files as they ship
      const files = [];
      const walk = (dir, rel) => {
        for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
          const r = rel ? rel + '/' + d.name : d.name;
          if (d.isDirectory()) walk(path.join(dir, d.name), r);
          else if (d.isFile() && !SKIP.test(r)) files.push([r, crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, d.name))).digest('hex').slice(0, 16)]);
        }
      };
      walk(out, '');
      files.sort((a, b) => (a[0] < b[0] ? -1 : 1));
      const version = crypto.createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 12);
      const tpl = fs.readFileSync(path.resolve(import.meta.dirname, 'src/sw.js'), 'utf8');
      if (!tpl.includes('/*__FILES__*/[]') || !tpl.includes('__VERSION__')) throw new Error('src/sw.js has lost its __FILES__ or __VERSION__ marker');
      fs.writeFileSync(path.join(out, 'sw.js'), tpl.replace('/*__FILES__*/[]', () => JSON.stringify(files)).replace('__VERSION__', () => version));
      console.log(`offline: sw.js lists ${files.length} files, build ${version}`);
    },
  };
}

export default defineConfig(({ command }) => ({
  define: { __SPRITE_EXT__: JSON.stringify(command === 'build' && cwebp ? '.webp' : '.png') }, // src/art/spriteUrl.js
  base: './', // relative asset paths so dist/ can be opened from any folder or static host
  plugins: [offline()],
  server: { port: 5199, proxy: sync },
  preview: { proxy: sync },
  build: {
    // Three.js alone is ~600 kB minified; one bundle is fine for a local game.
    chunkSizeWarningLimit: 1200,
  },
}));
