// Bootstrap: engine, systems, UI, title screen, and the frame loop (with hit-stop).
import * as THREE from 'three';
import { G } from './core/state.js';
import { Input } from './core/input.js';
import { preloadInterface } from './core/effects.js';
import { createEngine } from './core/engine.js';
import { Game } from './systems/game.js';
import { SaveSys } from './systems/save.js';
import { Sync } from './systems/sync.js';
import { Offline } from './systems/offline.js';
import { createUI } from './ui/ui.js';
import { Touch } from './ui/touch.js';
import { VO_INDEX } from './data/vo_index.js';
import { Title } from './ui/title.js';
import { preloadSheets } from './art/characters.js';
import { preloadHeroIdle } from './art/heroIdle.js';
import { preloadWorkSheets } from './art/workSheets.js';
import { preloadFlora, preloadMonsters, preloadBubbles } from './art/sprites.js';
import { preloadFountain } from './world/fountain.js';
import { preloadFlowers } from './world/flowers.js';
import { preloadStalls, preloadCart } from './world/stalls.js';
import { preloadBureau } from './world/bureau.js';
import { preloadForge } from './world/forge.js';
import { preloadHouse, preloadResidences } from './world/house.js';
import { preloadTavernGuests } from './world/tavernInterior.js';
import { preloadHomeInteriors } from './world/homeInterior.js';
import { preloadWestPlaza } from './world/westPlaza.js';
import { preloadMillCave } from './world/millCave.js';
import { preloadWilderness } from './world/wilderness.js';
import { preloadMill } from './world/mill.js';
import { preloadEmberKnight } from './world/emberKnight.js';
import { preloadRiftGate } from './world/riftGate.js';
import { preloadTextures } from './art/textures.js';
import { NPCS, VILLAGERS, PASSERS } from './data/npcs.js';
import { TOWNSFOLK } from './data/townsfolk.js';
import { HEROES } from './data/heroes.js';

try { Object.assign(G.settings, JSON.parse(localStorage.getItem('hearthmark.settings') || '{}')); } catch { /* defaults */ }

preloadInterface();
const modelsReady = Promise.all([preloadFlowers(), preloadCart(), preloadWestPlaza()]);

// Drawn character sheets (public/sprites/*.png) must be in memory before any character is built.
await Promise.all([
  preloadSheets([...HEROES.map((h) => ({ sheet: h.id })), ...[...Object.values(NPCS), ...VILLAGERS, ...Object.values(PASSERS)].map((n) => n.look), ...TOWNSFOLK.map((t) => ({ sheet: t.sheet }))]),
  preloadWorkSheets(HEROES),
  preloadHeroIdle(),
  preloadBubbles(), preloadTavernGuests(),
]);
await Promise.all([
  modelsReady.then(([flowers, cart, westPlaza]) => {
    const skip = flowers ? ['flower', 'flowerbed', 'urn'] : [];
    if (cart) skip.push('cart');
    if (westPlaza) skip.push('noticeboard', 'waypoint');
    return preloadFlora(skip);
  }),
  preloadMonsters(), preloadWilderness(), preloadMillCave(), preloadMill(), preloadEmberKnight(), preloadFountain(), preloadRiftGate(),
  preloadBureau(), preloadStalls(), preloadForge(), preloadHouse(), preloadResidences(), preloadHomeInteriors(),
]);
await preloadTextures();

Touch.detect(); // phone or desktop, decided before anything is laid out
G.engine = createEngine(document.getElementById('game'));
G.game = Game; Game.init();
G.ui = createUI(); Touch.install(G.ui);
G.ui.dialogue.voiceResolver = (speaker, text) => VO_INDEX[`${speaker}:${text}`] ?? null;
Sync.init();
Title.show();

const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const realDt = Math.min(clock.getDelta(), 1 / 20);
  // The opening draws on its own clock and covers the entire title scene.
  if (Title.playingIntro) { Input.endFrame(); return; }
  if (G.engine.preparing) return; // a new place is getting its shaders ready: the last picture stays, and time waits
  G.elapsed += realDt;
  let dt = realDt;
  if (G.hitstop > 0) { G.hitstop -= realDt; dt = 0; }
  if (G.slowT > 0) { G.slowT -= realDt; dt *= G.slowScale; if (G.slowT <= 0) G.slowScale = 1; } // slow motion (core/state.js slowmo)
  Touch.frame(realDt);
  Game.update(dt, realDt);
  if (!G.started) Title.update(realDt);
  G.engine.update(realDt);
  Title.gateShot?.(realDt);
  G.engine.render();
  G.ui.update(realDt);
  Input.endFrame();
}
frame();

const saveOnLeave = () => { if (G.started && !Game.bossActive && !Game.busyFlow) SaveSys.save(); Sync.flush(); };
window.addEventListener('beforeunload', saveOnLeave);
// Offline play: only now, with the game up, so keeping a copy of its files does not slow the first load.
// A new build takes over by itself while the title menu is up and nothing is being typed there.
const onTitleMenu = () => !G.started && !Title.playingIntro && Title.scr?.isConnected && Title.scr.style.display !== 'none'
  && !document.activeElement?.matches?.('input, textarea, select');
Offline.init({ beforeReload: saveOnLeave, idle: onTitleMenu });
// A phone rarely fires beforeunload: it drops a page left in the background. Save as the page is hidden instead.
document.addEventListener('visibilitychange', () => {
  if (G.touch && document.hidden && G.started && !Game.bossActive && !Game.busyFlow) SaveSys.save();
  if (document.hidden) Sync.flush(); else Sync.wake(); // cloud sync: send what is unsent; on return, see if another device played
});
// Debug handle for the browser console (dev builds only).
if (import.meta.env.DEV) {
  // Prototype only. T and the map button are independent of learned Arts.
  import('./systems/townPortal.js').then((m) => { Game.castTownPortal = m.castTownPortal; });
  import('./ui/talk_debug.js').then((m) => m.install()); // F8: why someone says what they say
  import('./systems/kindle.js').then((m) => { window.HM.Kindle = m.Kindle; }); // the same copies the game uses (an import from the console can get a second one)
  import('./systems/callings.js').then((m) => { window.HM.Callings = m.Callings; });
  import('./systems/romance.js').then((m) => { window.HM.Romance = m.Romance; }); // step 4g
  import('./systems/bonds.js').then((m) => { window.HM.Bonds = m.Bonds; });
  import('./systems/rank.js').then((m) => { window.HM.Rank = m.Rank; }); // hook step 1
  import('./systems/quests.js').then((m) => { window.HM.Quests = m.Quests; });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  window.HM = {
    G, Game, sleep,
    async press(code, ms = 80) { window.dispatchEvent(new KeyboardEvent('keydown', { code })); await sleep(ms); window.dispatchEvent(new KeyboardEvent('keyup', { code })); await sleep(60); },
    tp(x, z, f = 'up') { const p = G.player; p.pos.set(x, 0, z); p.sync(0, true); p.faceToward(...({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] })[f]); },
    async talkThrough(max = 80) { for (let i = 0; i < max && G.ui.dialogue.active; i++) { await this.press('KeyE'); await sleep(80); } },
    async cont() { await sleep(300); [...document.querySelectorAll('.title-menu button')].find((b) => b.textContent === 'Continue')?.click(); await sleep(2500); },
  };
}
