// Out loud (TALK_SYSTEM.md §10, step 4 of the build order): speech above people's heads, without the dialogue box.
//
// Floating lines (barks). Walk within BARK_RANGE of someone who isn't busy with you or the story, and they may say a
// short line from their `barks` (or their current beat's `bark`). Each person barks at most once every BARK_GAP
// real seconds, and only one bark is on screen at a time.
//
// Exchanges (`_exchanges.js`). When the people an exchange needs are all standing at its spot, its `when` holds
// for them, and you are within EX_RANGE, they talk to each other: one line at a time over the speaker's head. At
// most one exchange per pair a day; each exchange has its own cooldown (default 5 days). Walk away and it fades
// but goes on; talk to one of them and it stops, and your conversation starts as usual.
//
// Nothing here pauses the game. While the game is paused (a dialogue, a menu) the speech hides and waits.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { EXCHANGES } from '../data/talk/index.js';
import { Talk, talkId } from './talk.js';
import { talkSave } from './memory.js';
import { passes, specificity } from './talk_schema.js';
import { REMARKS } from '../data/townsfolk.js';
import { npcShortName } from '../data/npcs.js';
import { Scenes } from './scenes.js';

const BARK_RANGE = 2.5, BARK_GAP = 90, BARK_LIFE = 3.2;
const EX_RANGE = 6, EX_COOLDOWN = 5, EX_CHECK = 1.5, AT_SPOT = 2.2, HEAD = 2.35;
const V = new THREE.Vector3();
const lineTime = (text) => Math.min(4.5, 1.7 + text.length * 0.035); // long lines stay up longer

let layer = null;
function bubble(text) {
  if (!layer) { layer = document.createElement('div'); layer.className = 'says'; document.getElementById('ui')?.prepend(layer); } // under the dialogue box
  const d = document.createElement('div'); d.className = 'say'; d.textContent = text; layer.appendChild(d); return d;
}

// The townsfolk on this map who could speak: drawn, not in a scene, a conversation or a seat at your table.
function free(e) {
  return e.kind === 'npc' && e.visibleNow !== false && e.group.visible && !e.staged && !e.talking && !e.seat && !e.forestSable && (e.unnamed ? !!e.def.lines?.length : Talk.has(talkId(e.id)));
}
const dist = (a, x, z) => Math.hypot(a.pos.x - x, a.pos.z - z);

// The unnamed's remark on what they can see, or null (data/townsfolk.js REMARKS; the cast's are talk/_remarks.js).
function remarkFor(npc) {
  const s = G.save, f = Talk.facts('_'), h = f['time.hour'], kid = npc.def.lively;
  const pool = (k) => REMARKS[k]?.filter((l) => !l.kid || kid) || [];
  const keys = [];
  if (f['you.hpPct'] < 0.35) keys.push('hurt');
  if (h >= 21 || h < 5) keys.push('late');
  if (f['you.newWeapon']) keys.push('weapon');
  if (f['you.company']) keys.push('company');
  if (f['you.pet']) keys.push('pet_' + f['you.pet']);
  if (s.time.weather === 'rain') keys.push('rain');
  for (const k of keys) { const p = pool(k); if (p.length) return p[Math.floor(Math.random() * p.length)].say.replace('{who}', npcShortName(f['you.company']) || ''); }
  return null;
}

export const Voices = {
  bark: null,          // { npc, el, t }
  ex: null,            // { id, cast: { talkId: npc }, lines, i, t, el, spot }
  lastBark: {},        // npc entity id -> G.elapsed of their last bark
  checkT: 0,

  reset() { this.end(); this.clearBark(); this.lastBark = {}; this.checkT = 0; },
  clearBark() { this.bark?.el.remove(); this.bark = null; },
  end() {
    if (!this.ex) return;
    if (this.ex.scene) Scenes.ended(this.ex.scene); // not seen: it may start again later today
    this.ex.el?.remove(); for (const n of Object.values(this.ex.cast)) n.chatting = false; this.ex = null;
  },

  update(dt) {
    if (!G.started || !G.world || !G.player) return;
    if (this.mapId !== G.world.id) { this.reset(); this.mapId = G.world.id; } // a new map: nothing carries over
    const quiet = G.paused || G.cutscene || G.stage?.active || G.game.transitioning || G.game.busyFlow;
    this.tickBark(dt, quiet); this.tickExchange(dt, quiet);
    if (quiet) return;
    if ((this.checkT -= dt) > 0) return; this.checkT = EX_CHECK;
    if (!this.ex && !this.startScene()) this.startExchange(); // one of today's town scenes first (systems/scenes.js)
    if (!this.bark && !this.ex) this.tryBark();
  },

  // ---------------------------------------------------------------- barks
  tryBark() {
    const p = G.player.pos;
    let near = null, nd = BARK_RANGE;
    for (const e of G.entities) {
      if (!free(e) || e.chatting) continue;
      const d = dist(e, p.x, p.z); if (d >= nd) continue;
      if (G.elapsed - (this.lastBark[e.id] ?? -1e9) < BARK_GAP) continue;
      near = e; nd = d;
    }
    if (!near) return;
    this.lastBark[near.id] = G.elapsed;
    if (near.unnamed) return this.say(near);
    const c = (Math.random() < 0.75 && Talk.pick(talkId(near.id), 'remark')) || Talk.pick(talkId(near.id), 'bark'); if (!c?.line?.say) return; // a remark on what they can see, usually, if there is one
    this.bark = { npc: near, el: bubble(c.line.say), t: 0 };
  },
  // One of an unnamed person's lines over their head: as you pass, or when you talk to them (data/townsfolk.js).
  // What is plain to see comes first, now and then: you are hurt, it is late, a new weapon, an animal at your heel.
  say(npc) {
    const lines = npc.def.lines; if (!lines?.length) return;
    const seen = remarkFor(npc);
    if (seen && Math.random() < 0.6) return this.sayText(npc, seen);
    const tip = Math.random() < 0.3 && Scenes.pointer(); if (tip) return this.sayText(npc, tip); // pointing at one of today's scenes
    const k = (npc.lineK = ((npc.lineK ?? Math.floor(Math.random() * lines.length)) + 1) % lines.length); // each in turn
    this.sayText(npc, lines[k]);
  },
  // Any line over anyone's head, as a bark (a tremor, a cheer, a friend calling your name).
  sayText(npc, text) {
    if (!npc || !G.entities.includes(npc) || !npc.visibleNow) return;
    this.clearBark(); this.lastBark[npc.id] = G.elapsed;
    this.bark = { npc, el: bubble(text), t: 0, lift: npc.bubbleLift };
  },
  tickBark(dt, quiet) {
    const b = this.bark; if (!b) return;
    if (b.npc.talking || !G.entities.includes(b.npc)) return this.clearBark();
    b.el.style.display = quiet ? 'none' : '';
    if (quiet) return;
    b.t += dt; if (b.t >= BARK_LIFE) return this.clearBark();
    this.place(b.el, b.npc, b.t, BARK_LIFE, 1, b.lift);
  },

  // ---------------------------------------------------------------- exchanges
  // A town scene (data/scenes.js) whose people are all at its spot while you are near: it plays like a long exchange.
  startScene() {
    const p = G.player.pos, here = {};
    for (const e of G.entities) if (free(e) && !e.chatting) here[talkId(e.id)] = e;
    const r = Scenes.ready(here, (at) => Math.hypot(p.x - at[0], p.z - at[1]) <= EX_RANGE); if (!r) return false;
    for (const n of Object.values(r.cast)) n.chatting = true;
    const t = talkSave(), day = G.save.time.day; for (const k of pairs(Object.keys(r.cast))) t.exchanges[k] = day; // no exchange between them as well today
    this.ex = { id: r.sc.id, scene: r.sc.id, mid: Scenes.mid(r.sc), cast: r.cast, lines: r.sc.lines, i: -1, t: 0, dur: 0, el: null, spot: r.at };
    this.nextLine();
    return true;
  },
  // The exchange that can play now, if any: everyone it needs is at its spot, and you are near enough to hear.
  startExchange() {
    const t = talkSave(), day = G.save.time.day, wps = G.world.def.waypoints || {}, p = G.player.pos;
    const here = {}; for (const e of G.entities) if (free(e) && !e.chatting) here[talkId(e.id)] = e;
    const ok = [];
    for (const x of EXCHANGES) {
      const at = wps[x.where]; if (!at || Math.hypot(p.x - at[0], p.z - at[1]) > EX_RANGE) continue;
      const cast = [...new Set(x.lines.map(([who]) => who))];
      if (!cast.every((id) => here[id] && here[id].wp === x.where && dist(here[id], at[0], at[1]) < AT_SPOT)) continue;
      const last = t.exchanges[x.id]; if (last != null && day - last < (x.cooldown ?? EX_COOLDOWN)) continue;
      if (pairs(cast).some((k) => t.exchanges[k] === day)) continue;
      if (!passes(x.when, Talk.facts(cast[0]))) continue;
      ok.push({ x, cast });
    }
    if (!ok.length) return;
    // The most particular exchange wins (the one whose `when` tests the most), then the day picks among equals.
    const top = Math.max(...ok.map((o) => specificity(o.x))), best = ok.filter((o) => specificity(o.x) === top);
    const { x, cast } = best[(day * 7 + G.world.id.length) % best.length];
    t.exchanges[x.id] = day; for (const k of pairs(cast)) t.exchanges[k] = day;
    const crew = Object.fromEntries(cast.map((id) => [id, here[id]]));
    for (const n of Object.values(crew)) n.chatting = true;
    this.ex = { id: x.id, cast: crew, lines: x.lines, i: -1, t: 0, dur: 0, el: null, spot: wps[x.where] };
    this.nextLine();
  },
  nextLine() {
    const ex = this.ex; ex.el?.remove(); ex.el = null; ex.i++; ex.t = 0;
    if (ex.scene && ex.i >= ex.mid && Math.hypot(G.player.pos.x - ex.spot[0], G.player.pos.z - ex.spot[1]) <= EX_RANGE + 2) { Scenes.seen(ex.scene); ex.scene = null; } // you watched its middle: seen
    if (ex.i >= ex.lines.length) return this.end();
    const [who, text] = ex.lines[ex.i], n = ex.cast[who];
    ex.dur = lineTime(text); ex.el = bubble(text);
    // The speaker turns to whoever spoke last (or will speak next); the listener turns back.
    const other = ex.cast[(ex.lines[ex.i - 1] || ex.lines[ex.i + 1] || [])[0]];
    if (other && other !== n) { n.faceToward(other.pos.x - n.pos.x, other.pos.z - n.pos.z); other.faceToward(n.pos.x - other.pos.x, n.pos.z - other.pos.z); }
  },
  tickExchange(dt, quiet) {
    const ex = this.ex; if (!ex) return;
    const cast = Object.values(ex.cast);
    if (cast.some((n) => n.talking || !G.entities.includes(n) || n.visibleNow === false)) return this.end(); // you started talking to one of them
    if (ex.el) ex.el.style.display = quiet ? 'none' : '';
    if (quiet) return;
    ex.t += dt; if (ex.t >= ex.dur + 0.35) return this.nextLine();
    if (!ex.el) return;
    // Walking away doesn't stop them; they just get harder to hear.
    const d = Math.hypot(G.player.pos.x - ex.spot[0], G.player.pos.z - ex.spot[1]);
    const far = Math.max(0.15, Math.min(1, 1 - (d - EX_RANGE) / 8));
    this.place(ex.el, ex.cast[ex.lines[ex.i][0]], ex.t, ex.dur, far);
  },

  // Over the speaker's head, following them; in quickly, out softly.
  place(el, npc, t, life, alpha, lift = 0) {
    // Hold a greeting at the same height after the hand goes down. The speech
    // tail and Talk prompt take up screen pixels even when the camera pulls back.
    lift = Math.max(lift, npc.bubbleLift);
    const s = G.engine.worldToScreen(V.set(npc.pos.x, npc.pos.y + HEAD + lift, npc.pos.z));
    if (G.game?.focus?.npc === npc) s.y -= G.ui.els.prompt.offsetHeight + 8;
    el.style.left = s.x + 'px'; el.style.top = (s.y - (npc.moonPick ? 26 : lift ? 6 : 0)) + 'px';
    const fadeIn = Math.min(1, t / 0.18), fadeOut = t > life - 0.4 ? Math.max(0, (life - t) / 0.4) : 1;
    el.style.opacity = String(alpha * fadeIn * fadeOut);
  },
};

// 'garrick|tobin' for every pair in a cast, in a fixed order.
function pairs(cast) {
  const s = [...cast].sort(), out = [];
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) out.push(`${s[i]}|${s[j]}`);
  return out;
}
