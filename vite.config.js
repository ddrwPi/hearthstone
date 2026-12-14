import { defineConfig } from 'vite';

// Cloud sync (src/systems/sync.js) talks to /api on the game's own address. On the hosted game that is
// server/server.mjs. Here, the dev server and `npm run phone` pass /api on to the hosted server, so the game
// on this computer shares saves with the hosted one. HM_SYNC points it elsewhere (a server run locally).
const sync = { '/api': { target: process.env.HM_SYNC || 'https://hearthmark.techpal.store', changeOrigin: true } };

export default defineConfig({
  base: './', // relative asset paths so dist/ can be opened from any folder or static host
  server: { port: 5199, proxy: sync },
  preview: { proxy: sync },
  build: {
    // Three.js alone is ~600 kB minified; one bundle is fine for a local game.
    chunkSizeWarningLimit: 1200,
  },
});
