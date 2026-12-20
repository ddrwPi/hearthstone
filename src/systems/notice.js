// Notice (WORLD_PLAN.md §6, layer 2; step 4c): people react to you and to the world.
//
// - Heads turn as you pass someone who is standing about.
// - Friends wave once a day when they see you (3 hearts); at 5 they call your name too.
// - Walk straight at someone standing in your way and they step aside.
// - What they say as you pass picks up what is plain to see (talk/_remarks.js; the unnamed's pool below): you are
//   hurt, it is late, you have a new weapon, an animal walks with you.
// - The town reacts together: a tremor stops everyone and turns them north-west; a trial in the ring draws a few
//   to watch and they cheer a win; carried home after a fall, you find something left on your step in the morning.
//
// Saved (save.notice): the weapon you were last seen with and since when; a fall waiting for its morning.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Time } from './time.js';
import { Quests } from './quests.js';
import { Inv } from './inventory.js';
import { heartsOf } from './stats.js';
import { Trials } from './trials.js';
import { Crowd } from './whereabouts.js';
import { Voices } from './voices.js';
import { NPCS } from '../data/npcs.js';
import { TREMOR_LINES, CHEERS, CALLS, SOUP } from '../data/townsfolk.js';

const LOOK = 2.8, WAVE = 6.5, ASIDE = 1.7;
const notice = () => (G.save.notice ||= {});
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// Out and standing about: not in a scene, a conversation, a seat, or on their way somewhere.
const idle = (e) => e.kind === 'npc' && e.visibleNow && e.group.visible && !e.staged && !e.talking && !e.chatting && !e.seat && !e.forestSable && !e.route && !e.leaving;

export const Notice = {
  waved: {}, lastWave: -99, last: null, vx: 0, vz: 0, tremorDay: null, tremorAt: null, crowdOn: false,

  init() {
    Events.on('faint', (d) => { if (!d?.gate) notice().fell = G.save.time.day; });
    Events.on('trial_clear', () => { for (const e of G.entities) if (e.kind === 'npc' && Crowd.ids.has(e.id) && e.visibleNow) setTimeout(() => Voices.sayText(e, pick(CHEERS)), 300 + Math.random() * 1500); });
  },

  // Lines for the morning after a fall: a bowl left on the step, and who left it (the friend you are closest to).
  // Nothing is given or marked here: `morningSaid` does that when the lines have been read, so a game shut in the
  // middle of them finds the bowl still on the step when it is opened again (systems/game.js).
  morning() {
    const n = notice(); this.owed = false; if (n.fell == null || n.fell >= G.save.time.day) return [];
    this.owed = true;
    const friends = Object.keys(G.save.bonds || {}).filter((id) => SOUP[id] && heartsOf(id) >= 2).sort((a, b) => heartsOf(b) - heartsOf(a));
    const who = friends[0], note = who ? SOUP[who] : SOUP._;
    return [['narrator', `On your step this morning: a covered bowl of stew, still warm. The note under it says, "${note}"${who ? ` It is signed ${NPCS[who]?.name.split(' ')[0] || who}.` : ''}`], ['system', 'Received Turnip Stew.']];
  },

  morningSaid() { if (!this.owed) return; this.owed = false; notice().fell = null; Inv.give('turnip_stew', 1, true); },

  update(dt) {
    if (!G.started || !G.world || !G.player || G.paused || G.cutscene || G.game.transitioning) return;
    const p = G.player.pos, s = G.save;
    // Your step this frame, smoothed
    if (this.last && this.lastMap === G.world) { const k = Math.min(1, dt * 10); this.vx += ((p.x - this.last[0]) / Math.max(dt, 1e-3) - this.vx) * k; this.vz += ((p.z - this.last[1]) / Math.max(dt, 1e-3) - this.vz) * k; }
    this.last = [p.x, p.z]; this.lastMap = G.world;
    const speed = Math.hypot(this.vx, this.vz);
    // The weapon they last saw you with
    const n = notice(), w = s.equip?.weapon || null;
    if (!n.weapon || n.weapon.id !== w) n.weapon = { id: w, day: n.weapon ? s.time.day : -99 }; // on an old save, what you carry now is not new
    this.tremor(dt);
    this.crowd();
    const day = s.time.day;
    for (const e of G.entities) {
      if (!idle(e)) continue;
      const dx = p.x - e.pos.x, dz = p.z - e.pos.z, d = Math.hypot(dx, dz);
      // A head turns as you go by
      if (d < LOOK && speed > 0.6 && !e.lookAway) { e.lookT = 1.2; e.lookAt = null; }
      // Out of your way
      if (d < ASIDE && speed > 1.5 && !e.def.post && !e.pose && (e.asideT ?? 0) <= 0 && (this.vx * -dx + this.vz * -dz) / (speed * d || 1) > 0.75) {
        const ux = -this.vz / speed, uz = this.vx / speed; // across your path
        for (const k of Math.random() < 0.5 ? [1, -1] : [-1, 1]) { // whichever side is clear
          const x = e.pos.x + ux * 0.95 * k, z = e.pos.z + uz * 0.95 * k;
          if (e.freeAt(x, z)) { e.target?.set(x, z); e.idleT = 2.5; e.asideT = 2; break; } // room to stand there, and a clear step to it (world/room.js)
        }
      }
      // A friend's wave, once a day
      if (!e.villager && d < WAVE && d > 1.6 && this.waved[e.id] !== day && G.elapsed - this.lastWave > 6) {
        const h = heartsOf(e.id);
        if (h >= 3) {
          this.waved[e.id] = day; this.lastWave = G.elapsed; e.waveT = 1.3; e.lookT = 1.6; e.setBubble('wave');
          if (h >= 5) Voices.sayText(e, pick(CALLS).replace('{name}', s.name));
        }
      }
    }
    for (const e of G.entities) if (e.kind === 'npc') { if (e.asideT > 0) e.asideT -= dt; }
  },

  // ---- A tremor (Chapter 1, while the rift is open): once a day at most, by day, in town
  tremor(dt) {
    const s = G.save, f = s.flags || {};
    const live = !f.warden_defeated && (Quests.active('q_tremor') || Quests.active('q_rift'));
    if (!live || G.world.def.id !== 'town') return;
    const day = s.time.day, h = Time.hour() + (s.time.min % 60) / 60;
    if (this.tremorDay !== day) { this.tremorDay = day; this.tremorAt = 9 + ((day * 37) % 90) / 10; this.tremorDone = h > this.tremorAt + 0.5; } // after nine, a different hour each day
    if (this.tremorDone || h < this.tremorAt) return;
    this.tremorDone = true; this.shake();
  },
  shake() {
    notice().tremor = G.save.time.day; // Wren goes out to measure it tomorrow (systems/outings.js)
    G.shake = 0.55; Audio.sfx('rumble');
    const folk = G.entities.filter((e) => e.kind === 'npc' && e.visibleNow && !e.staged && !e.seat && !e.forestSable);
    for (const e of folk) { e.lookT = 3.5; e.lookAt = [-0.55, -1]; e.target?.set(e.pos.x, e.pos.z); e.route = e.leaving ? e.route : null; } // everyone stops and looks north-west, toward the wood
    const near = folk.filter((e) => Math.hypot(e.pos.x - G.player.pos.x, e.pos.z - G.player.pos.z) < 14).sort(() => Math.random() - 0.5).slice(0, 2);
    near.forEach((e, i) => setTimeout(() => Voices.sayText(e, pick(TREMOR_LINES)), 1300 + i * 1900));
  },

  // ---- A trial in the ring: up to four of the unnamed out in town come to watch
  crowd() {
    const on = !!Trials.active;
    if (on === this.crowdOn) return; this.crowdOn = on; Crowd.ids.clear();
    if (!on) return;
    const ring = G.world.def.waypoints?.ring_watch; if (!ring) return;
    const by = G.entities.filter((e) => e.unnamed && e.visibleNow && !e.def.post).sort((a, b) => Math.hypot(a.pos.x - ring[0], a.pos.z - ring[1]) - Math.hypot(b.pos.x - ring[0], b.pos.z - ring[1]));
    for (const e of by.slice(0, 4)) Crowd.ids.add(e.id);
  },
};
