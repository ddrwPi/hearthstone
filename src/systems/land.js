// The land outside the town (WORLD_PLAN.md §4, step 1): cold hearths, named ruins, wild rifts, Hearth Fragments,
// lookouts, secrets, and the Crimson Hollow healing. What each piece says is in data/land.js; where each stands is
// in world/maps.js, as props whose `use.kind` starts with `land_` (Game.interact hands those here).
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { ITEMS } from '../data/items.js';
import { WILD_GUARDIANS } from '../data/enemies.js';
import { AREAS, FRAGMENTS, NAMES, LAND_TEXT as T, SEALS, FRAGMENTS_PER_SEAL, STATES, LAND_POWER, WARD_PER_HELD, SEEN_CELL } from '../data/land.js';
import { Inv } from './inventory.js';
import { Time } from './time.js';
import { SaveSys } from './save.js';
import { derived } from './stats.js';
import { Quests } from './quests.js';

const KINDLING = 3, KINDLING_LANTERN = 1; // Timber to light a cold hearth, and with Bram's lantern (guesses: REVISIT.md)
const LANTERN_R = 4.5; // how far round you the raised lantern shows what the Grey half took
const HEAL_WEEKS = 4; // weeks for the Crimson Hollow to green, from the outside in
const CAIRN_STONES = 7;

// What a save written before the land existed is missing. An old save whose Warden is already down starts the
// Hollow healing from the day it is loaded, so nobody finds it healed overnight.
export function landDefaults(save) {
  const l = (save.land ||= {});
  l.areas ||= {}; l.names ||= []; l.fragments ||= []; l.seen ||= {}; l.lantern ??= false;
  for (const id of Object.keys(AREAS)) l.areas[id] = { hearth: 0, rift: 0, view: false, secret: false, remnant: 0, ...l.areas[id] };
  l.hollow ||= { from: 0, stones: 0, stoneDay: 0 };
  if (save.flags?.warden_defeated && !l.hollow.from) l.hollow.from = save.time.day;
  // A save from before step 4f could hold the Deepwood with no rift to close. Now it has one, so it drops to kept:
  // say so once (update), rather than lose the hold without a word.
  if (!l.deepRiftNews) { const a = l.areas.deepwood; l.deepRiftNews = a?.hearth === 2 && !a.rift && AREAS.deepwood.names.every((n) => l.names.includes(n)) ? 'due' : 'none'; }
}

const say = (lines, who = 'narrator') => lines.map((l) => [who, l]);
const later = (fn) => () => setTimeout(fn, 60);

export const Land = {
  area(id = G.world?.def.id) { return G.save.land.areas[id]; },
  // thin, kept or held (data/land.js); null for anywhere that is not an area of the land.
  state(id = G.world?.def.id, save = G.save) {
    const a = save?.land?.areas?.[id], def = AREAS[id]; if (!a || !def) return null;
    if (a.hearth !== 2) return 'thin';
    return (def.rift === false || a.rift) && def.names.every((n) => save.land.names.includes(n)) ? 'held' : 'kept';
  },
  counts(save = G.save) { const c = { thin: 0, kept: 0, held: 0 }; for (const id of Object.keys(AREAS)) c[this.state(id, save) || 'thin']++; return c; },
  // Hearth Power from the land: a line of its own in the Assay (stats.js).
  power(save = G.save) { if (!save?.land) return 0; const c = this.counts(save); return c.kept * LAND_POWER.kept + c.held * LAND_POWER.held; },
  // What held land adds to the house's seal: the Hearth Ward heals more and lasts longer (stats.js wardPower).
  ward(save = G.save) { const n = save?.land ? this.counts(save).held : 0; return { heal: n * WARD_PER_HELD.heal, secs: n * WARD_PER_HELD.secs }; },
  // After anything that might change an area's state: say so when it rises.
  checkState(id = G.world?.def.id) {
    const now = this.state(id), was = (this.lastState ||= {})[id]; this.lastState[id] = now;
    if (!was || was === now || !now) return;
    const name = AREAS[id].name;
    if (now === 'held') { Events.emit('system', T.held(name)); Audio.sfx('beacon'); } else if (now === 'kept') Events.emit('system', T.kept(name));
    Events.emit('land_state', { id, state: now }); Events.emit('stats');
  },

  // ---- Bram's lantern: raised, it lights what is near and shows what the Grey has half taken.
  hasLantern() { return Inv.count('bram_lantern') > 0; },
  raised() { return !!G.save?.land?.lantern && this.hasLantern() && !G.world?.def.indoor; },
  toggleLantern() {
    if (!this.hasLantern()) return false;
    if (G.world?.def.indoor) { Events.emit('toast', { text: 'Not indoors.', kind: 'warn' }); return true; }
    G.save.land.lantern = !G.save.land.lantern; Audio.sfx(G.save.land.lantern ? 'kindle' : 'ui_back');
    Events.emit('toast', { text: G.save.land.lantern ? T.lantern.raise : T.lantern.lower, kind: 'quest' });
    return true;
  },
  // Is the raised lantern near enough to (x, z) to show what is there?
  lanternNear(x, z, r = LANTERN_R) { const l = G.lantern; return !!l && (l.x - x) ** 2 + (l.z - z) ** 2 < r * r; },

  // Every frame: the land's colour, the lantern, and Bram's map filling in.
  update(dt) {
    const w = G.world, p = G.player?.pos; if (!w || !p || !G.save?.land) return;
    const id = w.def.id, st = STATES[this.state(id)] || STATES.kept;
    const u = G.engine?.gradePass?.material.uniforms.land?.value;
    if (u) { const k = Math.min(1, dt * 1.5); u.x += (st.tint[0] - u.x) * k; u.y += (st.tint[1] - u.y) * k; u.z += (st.tint[2] - u.z) * k; u.w += (st.sat - u.w) * k; }
    if (this.lastState?.[id] === undefined) (this.lastState ||= {})[id] = this.state(id);
    if (G.save.land.deepRiftNews === 'due' && G.started && !G.cutscene && !G.ui?.dialogue?.active) { G.save.land.deepRiftNews = 'told'; Events.emit('system', T.deepRiftNews); }
    // The lantern, held up beside you
    const up = this.raised(); G.lantern = up ? { x: p.x, z: p.z } : null;
    if (this.lanternWorld !== w) { this.lanternWorld = w; this.lanternObj = lanternMesh(); w.group.add(this.lanternObj); }
    const o = this.lanternObj; o.visible = up; if (up) { const f = G.player.facing || 'down', dx = f === 'left' ? -0.35 : 0.35; o.position.set(p.x + dx, p.y + 1.05 + Math.sin((G.elapsed || 0) * 3) * 0.03, p.z + 0.15); }
    this.landmarks(); this.tickFloats(dt);
    // Bram's map: mark the cells round you as walked
    const def = AREAS[id]; if (!def) return;
    if (!G.save.land.lanternHint && this.hasLantern() && !G.cutscene) { G.save.land.lanternHint = true; Events.emit('system', G.touch ? "Bram's lantern: the lantern button raises and lowers it." : "Bram's lantern: R raises and lowers it."); }
    const [ox, oz] = w.def.origin || [0, 0], cx = Math.floor((p.x - ox) / SEEN_CELL), cz = Math.floor((p.z - oz) / SEEN_CELL);
    if (cx === this.seenAt?.[0] && cz === this.seenAt?.[1] && this.seenAt[2] === id) return;
    this.seenAt = [cx, cz, id];
    const rows = (G.save.land.seen[id] ||= []);
    for (let z = cz - 2; z <= cz + 2; z++) for (let x = cx - 2; x <= cx + 2; x++) { if (x < 0 || z < 0 || x > 30 || (x - cx) ** 2 + (z - cz) ** 2 > 5) continue; rows[z] = (rows[z] || 0) | (1 << x); }
  },
  seen(id, x, z) { const c = SEEN_CELL, row = G.save.land.seen[id]?.[Math.floor(z / c)]; return !!row && !!(row & (1 << Math.floor(x / c))); },
  lit(id) { return G.save.land.areas[id]?.hearth === 2; },
  riftOpen(id) { return !G.save.land.areas[id]?.rift; },

  // How far the Crimson Hollow has healed, 0 to 1: a quarter more each week since its Warden fell.
  healed(save = G.save) { const h = save?.land?.hollow; if (!h?.from || !save.flags?.warden_defeated) return 0; return Math.min(1, Math.max(0, (save.time.day - h.from) / (7 * HEAL_WEEKS))); },

  // Places a waypoint crystal can send you, past the homestead and the wood's edge.
  waypoints() { return Object.entries(AREAS).filter(([id, a]) => a.camp && this.lit(id)).map(([id, a]) => ({ label: a.camp.label, map: id, entry: a.camp.entry })); },

  // Fragments found, grouped by seal, for the journal.
  fragmentsBySeal() {
    const out = {}; for (const id of G.save.land.fragments) { const f = FRAGMENTS[id]; if (f) (out[f.seal] ||= []).push({ id, ...f }); }
    return Object.entries(out).map(([seal, list]) => ({ seal, name: SEALS[seal], of: FRAGMENTS_PER_SEAL, list }));
  },
  hearthroll() { return G.save.land.names.map((id) => NAMES[id]?.line).filter(Boolean); },

  find(fragId) {
    const l = G.save.land; if (l.fragments.includes(fragId)) return false;
    l.fragments.push(fragId); Audio.sfx('quest'); Events.emit('system', T.fragmentFound(FRAGMENTS[fragId])); Events.emit('fragment', { id: fragId });
    return true;
  },
  readFragment(fragId, before = []) {
    const f = FRAGMENTS[fragId], fresh = this.find(fragId);
    if (!fresh) Audio.sfx('blip'); G.ui.dialogue.play([...before, ['narrator', `${f.where}:`], ['narrator', f.text]]);
  },

  use(it) {
    const s = G.save, ui = G.ui, a = this.area();
    switch (it.kind) {
      case 'land_mill': return this.mill(a);
      case 'land_cloth': case 'land_millstone': case 'land_shelf': return this.cave(it.kind);
      case 'land_hearth': return this.hearth(a);
      case 'land_read': return ui.dialogue.play(say(it.lines)); // something to look at that only tells you about itself
      case 'land_doorpost': {
        const n = it.nameId, known = s.land.names.includes(n);
        if (known) return ui.dialogue.play(say(T.ruin.again));
        return ui.dialogue.play([...say(T.ruin.doorpost), { choice: [
          { label: T.ruin.readAsk, fx: later(() => { s.land.names.push(n); Audio.sfx('quest'); this.checkState(); Events.emit('system', T.ruin.readSystem); Events.emit('name_read', { id: n }); ui.dialogue.play(say(T.ruin.read)); }) },
          { label: 'Leave it' },
        ] }]);
      }
      case 'land_fragment': return this.readFragment(it.frag);
      case 'land_namestone': { // a name only the lantern shows
        const n = it.nameId, stone = T[NAMES[n].stoneText || 'namestone'];
        if (s.land.names.includes(n)) return ui.dialogue.play(say(stone.again));
        if (!this.raised() || !this.lanternNear(it.x, it.z, 3)) return ui.dialogue.play(say(stone.worn));
        return ui.dialogue.play([...say(stone.lit), { choice: [
          { label: stone.readAsk, fx: later(() => { s.land.names.push(n); Audio.sfx('quest'); this.checkState(); Events.emit('system', stone.readSystem); Events.emit('name_read', { id: n }); ui.dialogue.play(say(stone.read)); }) },
          { label: 'Leave it' },
        ] }]);
      }
      case 'land_map': return ui.dialogue.play([...say(T.map.wall), { choice: [{ label: T.map.open, fx: later(() => G.ui.landMap?.open({ travel: true })) }, { label: 'Leave it' }] }]);
      case 'land_lookout': {
        const def = AREAS[G.world.def.id], view = T[def.lookoutText || 'lookout'];
        if (!a.view) { a.view = true; Audio.sfx('quest'); Events.emit('system', view.first); Events.emit('lookout', { id: G.world.def.id }); }
        if (!def.lookoutFragment) return ui.dialogue.play(say(view.read));
        return ui.dialogue.play([...say(view.read), { choice: [{ label: 'Read the carving round the post', fx: later(() => this.readFragment(def.lookoutFragment)) }, { label: 'Come down' }] }]);
      }
      case 'land_rift': return ui.dialogue.play(say(this.riftOpen(G.world.def.id) ? T.rift.open : T.rift.after));
      case 'land_secret': { // a cracked hearthstone: by day, a page under the stone beside it; at night, something under it glints
        const page = s.land.fragments.includes('ember_ruin') ? [] : [{ label: 'Read the page under the stone beside it', fx: later(() => this.readFragment('ember_ruin')) }];
        if (a.secret || !(Time.isNight() || this.lanternNear(it.x, it.z, 3))) return ui.dialogue.play([...say(T.secret.day), ...(page.length ? [{ choice: [...page, { label: 'Leave it' }] }] : [])]);
        return ui.dialogue.play([['narrator', T.secret.glint], { choice: [
          { label: 'Pry up the hearthstone', fx: later(() => { a.secret = true; s.gold += 120; Inv.give('old_coin', 1); Audio.sfx('coin'); Events.emit('stats'); Events.emit('secret', { id: G.world.def.id }); ui.dialogue.play([...say(T.secret.dig), ['system', T.secret.found]]); }) },
          ...page, { label: 'Leave it' },
        ] }]);
      }
      case 'land_hollow': return this.hollow();
      case 'land_tree': return this.tree(it);
      default: return;
    }
  },

  // The penny stays with the puzzle until it comes out of the chute. An ordinary
  // coin in the player's bag can neither open the door nor be lost in it.
  cave(kind) {
    const a = this.area('millwater'), c = T.cave, d = G.ui.dialogue;
    const offer = (lines, label, then, fx) => d.play([...say(lines), { choice: [
      { label, then, fx }, { label: 'Leave it' },
    ] }]);
    if (kind === 'land_cloth') {
      if (a.cave) return d.play(say(a.cave === 'penny' ? c.clue : c.board));
      return offer(c.cloth, c.unfold, say([...c.penny, ...c.board]), () => {
        a.cave = 'penny';
        Audio.sfx('coin');
      });
    }
    if (kind === 'land_millstone') {
      if (a.cave === 'open') return;
      if (a.cave !== 'penny') return d.play(say(c.slot));
      return offer(c.fit, c.drop, say([c.opened]), () => {
        a.cave = 'open';
        Audio.sfx('build');
        G.shake = Math.max(G.shake || 0, 0.2);
      });
    }
    if (a.cave !== 'open') return;
    if (a.secret) return d.play(say([...c.after, ...c.reply]));
    return offer(c.shelf, c.note, [...say(c.reply), ['system', c.found]], () => {
      if (a.secret) return;
      a.secret = true;
      Inv.give('old_coin');
      Audio.sfx('quest');
      Events.emit('secret', { id: 'millwater' });
    });
  },

  // The island rift drives the current backwards. A working mill pays once each day, including the repair.
  mill(a) {
    const ui = G.ui, day = G.save.time.day, M = T.mill;
    if (!a.rift) return ui.dialogue.play(say(M.jammed));
    if (!a.wheel) return ui.dialogue.play([...say(M.ready), { choice: [
      { label: M.clear, fx: later(() => {
        a.wheel = true; a.flourDay = day; Audio.sfx('build');
        Events.emit('beat', { id: 'mill_started' });
        ui.dialogue.play([...say(M.freed), ['system', M.reward]]);
      }) },
      { label: 'Leave it' },
    ] }]);
    if (a.flourDay === day) return ui.dialogue.play(say(M.empty));
    a.flourDay = day; Inv.give('flour'); Audio.sfx('pickup');
    return ui.dialogue.play(say(M.collect));
  },

  // A cold hearth: clear it, kindle it, light it. Lit, it is a place to rest, cook and keep your place.
  hearth(a) {
    const ui = G.ui, s = G.save, id = G.world.def.id, H = { ...T.hearth, ...T[AREAS[id].hearthText] };
    const frag = AREAS[id].hearthFragment, readStone = frag ? [{ label: 'Read the hearthstone', fx: later(() => this.readFragment(frag)) }] : [];
    if (a.hearth === 0) return ui.dialogue.play([...say(H.cold), { choice: [
      { label: H.clearAsk, fx: later(() => { a.hearth = 1; Audio.sfx('pickup'); if (frag) this.readFragment(frag, say(H.cleared)); else ui.dialogue.play(say(H.cleared)); }) },
      { label: 'Leave it' },
    ] }]);
    if (a.hearth === 1) {
      const n = Inv.count('wood'), lamp = this.hasLantern(), need = lamp ? KINDLING_LANTERN : KINDLING, ask = lamp ? T.lantern.needWood(n) : H.needWood(n);
      if (n < need) return ui.dialogue.play([['narrator', ask], { choice: [...readStone, { label: 'Leave it' }] }]);
      return ui.dialogue.play([['narrator', ask], { choice: [
        { label: lamp ? T.lantern.lightAsk : H.lightAsk, fx: later(() => {
          Inv.remove('wood', need); a.hearth = 2; this.checkState(); a.litDay = s.time.day; Audio.sfx('kindle'); G.shake = Math.max(G.shake || 0, 0.15);
          Events.emit('hearth_lit', { id }); ui.dialogue.play([...say(H.lit), ['system', H.litSystem]]);
        }) },
        ...readStone,
        { label: 'Not yet' },
      ] }]);
    }
    const rested = a.rested === s.time.day;
    return ui.dialogue.play([['narrator', H.sit], { choice: [
      { label: 'Rest by the fire', fx: later(() => {
        if (rested) return ui.dialogue.play([['narrator', H.sitDone]]);
        a.rested = s.time.day; const d = derived(); s.hp = d.maxHp; s.rp = d.maxRp; Audio.sfx('heal'); Events.emit('stats');
        const p = G.player.pos; G.world.particles.burst('heal', p.x, p.y, p.z, 20, 0xffb060);
        ui.dialogue.play([['system', H.rested]]);
      }) },
      { label: 'Cook', fx: later(() => ui.panels.craft('cook', 'A camp fire: plain cooking, the same as at home.')) },
      { label: 'Keep your place (save)', fx: later(() => { const ok = SaveSys.save(); Events.emit('toast', { text: ok ? H.saved : 'Could not save.', kind: ok ? 'quest' : 'warn' }); }) },
      ...readStone,
      { label: 'Get up' },
    ] }]);
  },

  // A tree that says a name (the Deepwood). The oldest says hers plainly; the rest only under the raised lantern.
  tree(it) {
    const ui = G.ui, s = G.save, n = it.nameId, known = s.land.names.includes(n);
    const learn = () => { if (!s.land.names.includes(n)) { s.land.names.push(n); Audio.sfx('quest'); this.checkState(); Events.emit('system', T.tree.readSystem(n === 'elswyth' ? 'Elswyth' : NAMES[n].line.split(',')[0])); Events.emit('name_read', { id: n }); } };
    if (it.oldest) {
      if (known) return ui.dialogue.play(say(T.tree.oldestRead));
      return ui.dialogue.play(say(T.tree.oldest), () => { learn(); if (!s.flags.knight_tree) { s.flags.knight_tree = true; Events.emit('flag', { id: 'knight_tree' }); Quests.checkState(); } });
    }
    if (known) return ui.dialogue.play(say(T.tree.again));
    if (!this.raised() || !this.lanternNear(it.x, it.z, 3)) return ui.dialogue.play(say(this.hasLantern() ? T.tree.bark : T.tree.barkDark)); // no lantern yet: a hint that one is needed
    return ui.dialogue.play([...say(T.tree.lit(T.tree.names[n])), { choice: [
      { label: T.tree.readAsk, fx: later(() => { learn(); ui.dialogue.play(say(T.tree.read)); }) },
      { label: 'Leave it' },
    ] }]);
  },

  // Trail signs are readable in passing. During Wren's rescue, leave the bridge to her white cloth.
  // The Deepwood trees whisper until their names have been read.
  landmarks() {
    const w = G.world, p = G.player?.pos; if (!w || !p || G.cutscene || !AREAS[w.id]) return;
    this.whisperAt ||= {};
    for (const pr of w.def.props) {
      if (pr.trail) {
        if (w.id === 'forest' && G.save.quests.active.q_tremor?.done[0] && !G.save.flags.wren_home) continue;
        const d = Math.hypot(pr.x - p.x, pr.z - p.z);
        if (d < 5.5 && !floats.some((f) => f.sign === pr)) floatText(pr.trail, pr.x, w.heightAt(pr.x, pr.z) + 1.65, pr.z, pr);
        continue;
      }
      if (pr.kind !== 'speakingtree' || G.save.land.names.includes(pr.nameId)) continue;
      const d = Math.hypot(pr.x - p.x, pr.z - p.z), key = w.def.id + pr.nameId;
      if (d < 4 && (G.elapsed - (this.whisperAt[key] ?? -1e9)) > 14) { this.whisperAt[key] = G.elapsed; floatText(T.tree.whisper(pr.nameId), pr.x, (pr.y || 0) + 3.3, pr.z); }
    }
  },

  // The remnant: a named foe that was something once. It wakes when you come near, and stays down once laid to rest.
  remnant(id) {
    const a = this.area(); if (!a || a.remnant || this.remnantShown === G.world) return;
    this.remnantShown = G.world; const r = T.remnant[G.world.def.remnant?.kind || 'brindle'];
    Audio.sfx('rift'); Events.emit('system', T.remnant.wakes); G.ui.banner(r.name.toUpperCase(), r.title, 'boss');
  },

  // The scar of the Crimson Rift, once its Warden has fallen: sit, and lay a stone for Bram once a day.
  hollow() {
    const ui = G.ui, s = G.save, h = s.land.hollow;
    const lines = s.flags.bram_known ? T.hollow.system : T.hollow.system.slice(1, -1); // the lines that name him wait for the Ch 2 reveal
    const line = lines[(h.stones + (s.time.day % lines.length)) % lines.length];
    const stone = h.stones >= CAIRN_STONES ? null : h.stoneDay === s.time.day ? null : { label: s.flags.bram_known ? T.hollow.stoneAsk : T.hollow.stoneAskEarly, fx: later(() => {
      h.stones++; h.stoneDay = s.time.day; Audio.sfx('mine'); Events.emit('cairn', { stones: h.stones });
      ui.dialogue.play([['narrator', T.hollow.stone(h.stones)]]);
    }) };
    return ui.dialogue.play([...say(T.hollow.scar), { choice: [
      { label: T.hollow.sitAsk, fx: later(() => ui.dialogue.play([['narrator', 'You sit with your back against the cairn stones.'], ['system', line]])) },
      ...(stone ? [stone] : []),
      { label: 'Go' },
    ] }]);
  },

  // Walking up to a wild rift that is still open brings its guardian out, once per visit.
  onTrigger(id) {
    if (id === 'remnant') { this.remnant(); return true; }
    if (id !== 'wildrift') return false;
    const map = G.world.def.id; if (!this.riftOpen(map) || this.guardianOut === G.world) return true;
    const gd = G.world.def.wildRift; if (!gd) return true;
    this.guardianOut = G.world;
    const e = G.game.spawnEnemy(gd.kind, gd.x, gd.z, gd.lvl, WILD_GUARDIANS[map]); e.tag = 'wildrift'; e.state = 'chase';
    if (gd.scale) e.group.scale.multiplyScalar(gd.scale);
    Audio.sfx('rift'); G.shake = Math.max(G.shake || 0, 0.35);
    Events.emit('system', T.rift.rises); const gn = gd.name ? gd : T.rift.guardian; G.ui.banner(gn.name.toUpperCase(), gn.title, 'boss');
    Events.emit('wildrift_rises', { id: map, e }); // someone else after the same rift (Rhea, systems/team.js)
    return true;
  },
  closeRift() {
    const a = this.area(); if (!a || a.rift) return;
    a.rift = G.save.time.day; Inv.give('relic_rift', 1); Audio.sfx('quest'); this.checkState();
    Events.emit('rift_closed', { id: G.world.def.id });
    setTimeout(() => G.ui.dialogue.play([...say(T.rift.closed), ['system', T.rift.closedSystem], ['system', `Found: ${ITEMS.relic_rift.name}. Linnet will want to see it.`]]), 700);
  },
};

Events.on('kill', (k) => {
  if (k.tag === 'wildrift') Land.closeRift();
  if (k.tag === 'remnant') { const a = Land.area(); if (a && !a.remnant) { a.remnant = G.save.time.day; setTimeout(() => G.ui.dialogue.play([...say(T.remnant.down), ['system', T.remnant.downSystem]]), 700); } }
});
Events.on('flag', (f) => { if (f.id === 'warden_defeated' && G.save?.land && !G.save.land.hollow.from) G.save.land.hollow.from = G.save.time.day; });

// A line that floats up over a place in the world and fades (a tree whispering).
let floatLayer = null; const floats = [], FV = new THREE.Vector3();
function floatText(text, x, y, z, sign = null) {
  if (!floatLayer) { floatLayer = document.createElement('div'); floatLayer.className = 'says'; document.getElementById('ui')?.prepend(floatLayer); }
  const el = document.createElement('div'); el.className = sign ? 'say trail' : 'say whisper'; el.textContent = text; floatLayer.appendChild(el);
  floats.push({ el, x, y, z, t: 0, sign, world: G.world });
}
Land.tickFloats = (dt) => {
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.t += dt; const life = 3.6;
    const remaining = f.sign ? 5.5 - Math.hypot(f.x - G.player.pos.x, f.z - G.player.pos.z) : life - f.t;
    if (remaining <= 0 || G.cutscene || f.world !== G.world) { f.el.remove(); floats.splice(i, 1); continue; }
    const s = G.engine.worldToScreen(FV.set(f.x, f.sign ? f.y : f.y + f.t * 0.25, f.z));
    f.el.style.left = s.x + 'px'; f.el.style.top = s.y + 'px';
    f.el.style.opacity = String(f.sign ? Math.min(1, remaining) : Math.min(1, f.t / 0.6) * Math.min(1, remaining / 1.2) * 0.85);
  }
};

// The lantern in your hand: a small warm box and a soft glow round it. (After dark it also takes one of the world's
// pooled lamps: world.js.)
let glowTex = null;
function lanternMesh() {
  const g = new THREE.Group(); g.visible = false;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), new THREE.MeshBasicMaterial({ color: 0xffd27a })); g.add(box);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.2), new THREE.MeshLambertMaterial({ color: 0x3a3028 })); cap.position.y = 0.13; g.add(cap);
  if (!glowTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,150,0.9)'); gr.addColorStop(0.35, 'rgba(255,180,90,0.35)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(1.4, 1.4, 1); g.add(glow);
  return g;
}
