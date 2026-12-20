// A run at a rift or a gate (HOOK_PLAN.md §3.4, §5.2 and §8; step 4).
//
// - Islands: the Crimson Rift is crossed an island at a time. A veil hangs across the way on while anything on the
//   island you are standing on still lives.
// - Embers: every friend who would vouch for you gives one ember a fight. They light when a guardian is hurt to
//   half or you are, and each is called once (H, or a tap on it): a guard, a second wind or a burst.
// - Grades: a clearance is marked F to S for how cleanly it was done, and the best mark for each place is kept.
// - A fall costs an afternoon and no gold, and brings one thing said about what beat you. With the Hearth's help
//   turned on (System tab), each fall in the same place also takes a tenth off the harm you take there, until
//   you win there.
//
// Saved: save.grades { id: { best, last } }, save.falls { place: n, tell: { kind: n } }, save.help (the switch).
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Input } from '../core/input.js';
import { NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { GATE_TIERS } from '../data/gates.js';
import { VOUCH } from '../data/rank.js';
import { derived } from './stats.js';
import { RIFT_ISLANDS, islandPacks, RIFT_TEXT, EMBER_KINDS, EMBER_OF, EMBER_MAX, EMBER_TEXT, GRADES, GRADE_COST, PAR, GRADE_LINES, GRADE_TEXT, PREP_TEXT, TELLS, FALL_TEXT, HELP_STEP, HELP_MAX } from '../data/runs.js';
import { el, esc } from '../ui/dom.js';

const first = (id) => NPCS[id]?.name.split(' ').filter((w) => w !== 'Old')[0] || id;
const foes = () => G.entities.filter((e) => e.kind === 'enemy' && e.targetable && !e.cfg.training);
const big = (e) => !!(e.cfg.boss || e.guardian || e.tag);
const placeOf = (w = G.world) => (w?.def.gate ? w.def.gate : w?.id);

// ---------------------------------------------------------------- Embers
export const Embers = {
  list: [], lit: false, tray: null,

  // Friends who would put their name beside yours, the closest first.
  friends() {
    const b = G.save.bonds || {};
    return Object.keys(b).filter((id) => NPCS[id] && (b[id].pts || 0) >= VOUCH).sort((x, y) => b[y].pts - b[x].pts).slice(0, EMBER_MAX);
  },
  count() { return this.friends().length; },
  reset() {
    const turn = Object.keys(EMBER_KINDS);
    this.list = this.friends().map((id, k) => ({ id, kind: EMBER_OF[id] || turn[k % turn.length], used: false }));
    this.lit = false; this.paint();
  },
  left() { return this.list.filter((e) => !e.used); },
  // They light when a guardian is at half, or you are, with a guardian still standing.
  update() {
    if (!G.save || !G.world || !G.player) return;
    if (!this.lit && this.list.length) {
      const bosses = foes().filter(big); if (!bosses.length) return;
      const d = derived();
      if (bosses.some((e) => e.hp <= e.maxHp * 0.5) || G.save.hp <= d.maxHp * 0.4) {
        this.lit = true; Audio.sfx('kindle'); Events.emit('system', EMBER_TEXT.lit(this.left().length, G.touch)); this.paint();
      }
    }
    if (this.lit && Input.pressed('ember') && !G.cutscene && !G.paused && !G.ui?.dialogue?.active) this.call();
  },
  call(k = null) {
    if (!this.lit) return false;
    const e = k == null ? this.left()[0] : this.list[k]; if (!e || e.used || G.save.hp <= 0) return false;
    e.used = true; const p = G.player, kind = EMBER_KINDS[e.kind], d = derived(), s = G.save;
    if (e.kind === 'guard') p.ward = Math.max(p.ward || 0, 6);
    if (e.kind === 'wind') { s.hp = Math.min(d.maxHp, s.hp + Math.round(d.maxHp / 3)); s.rp = Math.min(d.maxRp, s.rp + Math.round(d.maxRp / 3)); G.ui.damage(p.pos.x, p.pos.y + 1.6, p.pos.z, Math.round(d.maxHp / 3), 'heal'); }
    if (e.kind === 'burst') {
      const dmg = Math.round(30 + d.matk * 1.2 + d.atk * 0.8);
      for (const f of foes()) { const dx = f.pos.x - p.pos.x, dz = f.pos.z - p.pos.z, dist = Math.hypot(dx, dz); if (dist < 5.5) f.hurt(dmg, dx / (dist || 1), dz / (dist || 1), 6); }
      G.shake = 0.5;
    }
    G.world.particles.burst('heal', p.pos.x, p.pos.y, p.pos.z, 26, parseInt(kind.color.slice(1), 16));
    Audio.sfx('ember_' + e.kind); G.engine.gradePass.material.uniforms.flash.value.set(1, 0.75, 0.4, 0.35);
    Events.emit('toast', { text: EMBER_TEXT.used(first(e.id), kind.name), kind: 'bond' }); Events.emit('ember', { id: e.id, kind: e.kind }); Events.emit('stats');
    this.paint(); return true;
  },
  // The tray above the arts: one pip a friend, with whose it is.
  paint() {
    const root = G.ui?.root; if (!root) return;
    if (!this.tray) { this.tray = el('div', 'embers'); root.appendChild(this.tray); }
    const show = this.lit && this.left().length > 0; this.tray.style.display = show ? '' : 'none'; if (!show) return;
    this.tray.innerHTML = '';
    this.list.forEach((e, k) => {
      const kind = EMBER_KINDS[e.kind], b = el('button', 'ember' + (e.used ? ' used' : ''), `<i style="background:${kind.color}"></i><span>${esc(first(e.id))}</span><small>${esc(kind.name)}</small>`);
      b.title = kind.desc; b.addEventListener('click', () => this.call(k)); this.tray.appendChild(b);
    });
    if (!G.touch) this.tray.appendChild(el('span', 'key', 'H'));
  },
};

// ---------------------------------------------------------------- Runs: islands, grades, preparation, falls
export const Runs = {
  run: null, heldT: -99, veilT: 0, stage: 0, waves: [],

  init() {
    Events.on('hit_taken', () => { if (this.run) this.run.hits++; });
    Events.on('used', () => { if (this.run) this.run.draughts++; });
    Events.on('ember', () => { if (this.run) this.run.embers++; });
    Events.on('gate_clear', (d) => this.clear(d.id));
    Events.on('flag', (d) => { if (d.id === 'warden_defeated') this.clear('rift'); });
  },
  onMap(id) {
    const w = G.world; Embers.reset(); this.stage = 0; this.heldT = -99; this.veilT = 0;
    // Only the original island packs hold veils. A mote summoned later cannot seal the stairs again.
    this.waves = id === 'rift' ? islandPacks(foes().filter((e) => !big(e))) : [];
    this.waves.forEach((pack, k) => {
      for (const e of pack) {
        e.veilZ = RIFT_ISLANDS[k].z + 0.25;
        e.veiled = k > 0; e.group.visible = !e.veiled;
      }
    });
    const runs = w.def.kind === 'rift' || !!w.def.gate;
    this.run = runs ? { place: placeOf(w), t0: G.elapsed, hits: 0, draughts: 0, embers: 0 } : null;
  },

  // ---- Islands (the Crimson Rift): which one you are on, and the veil across the way on
  island() {
    if (G.world.id !== 'rift') return null;
    const k = this.waves.findIndex((pack) => pack.some((e) => !e.dead));
    return k < 0 ? null : { ...RIFT_ISLANDS[k], k };
  },
  update(dt) {
    if (!G.save || !G.world || !G.player || G.cutscene) return;
    Embers.update();
    const is = this.island(); if (G.world.id !== 'rift') return;
    const k = is ? is.k : RIFT_ISLANDS.length;
    if (k > this.stage) {
      for (let i = this.stage; i < k; i++) { Events.emit('toast', { text: RIFT_TEXT.cleared(RIFT_ISLANDS[i].name), kind: 'obj' }); Audio.sfx('system'); }
      this.stage = k;
      for (const e of this.waves[k] || []) { e.veiled = false; e.group.visible = true; }
    }
    if (!is) return;
    const p = G.player.pos;
    if (p.z < is.z + 0.25) { // the veil: you do not pass while this island lives
      p.z = is.z + 0.25; G.player.sync?.(0, true);
      if (G.elapsed - this.heldT > 3.5) { this.heldT = G.elapsed; Events.emit('toast', { text: RIFT_TEXT.held, kind: 'warn' }); Audio.sfx('ui_back'); }
    }
    this.veilT -= dt;
    if (this.veilT <= 0) { // a line of light across the open ground at the veil
      this.veilT = 0.09;
      for (let i = 0; i < 3; i++) { const x = 6 + Math.random() * 22; if (!G.world.blocked(x, is.z)) G.world.particles.spawn({ x, y: 0.2 + Math.random() * 1.8, z: is.z, vy: 0.5, life: 0.7, size: 0.22, color: 0xff60d0, alpha: 0.8 }); }
    }
  },

  // ---- Grades
  par(place) { const t = GATE_TIERS[place]; return t ? PAR.gate * (t.rooms.length + 1) : PAR.rift; },
  score(r) {
    const over = Math.max(0, (G.elapsed - r.t0) - this.par(r.place));
    return Math.max(0, 100 - r.hits * GRADE_COST.hit - r.draughts * GRADE_COST.draught - r.embers * GRADE_COST.ember - Math.min(GRADE_COST.maxTime, Math.floor(over / 10) * GRADE_COST.perTenSecondsOver));
  },
  letter(score) { return GRADES.find(([, min]) => score >= min)[0]; },
  rankOf(g) { return GRADES.length - 1 - GRADES.findIndex(([l]) => l === g); }, // F 0 … S 6
  best(place) { return G.save.grades?.[place]?.best || null; },
  clear(place) {
    const r = this.run; if (!r || r.place !== place || r.done) return; r.done = true;
    const g = this.letter(this.score(r)), rec = ((G.save.grades ||= {})[place] ||= {});
    rec.last = g; if (!rec.best || this.rankOf(g) > this.rankOf(rec.best)) rec.best = g;
    if (G.save.falls) delete G.save.falls[place]; // the Hearth's help is for the wall in front of you: a win there clears the count
    setTimeout(() => { G.ui?.banner(`Clear grade ${g}`, GRADE_LINES[g]); Events.emit('system', GRADE_TEXT.mark(g)); }, place === 'rift' ? 400 : 1600);
    Events.emit('graded', { place, grade: g });
  },

  // ---- What you carry in, read out at the rift's edge
  prep() {
    const s = G.save, day = s.time.day, T = PREP_TEXT, mark = (ok, pair) => `${ok ? '◆' : '◇'} ${pair[ok ? 0 : 1]}`;
    const draughts = s.inv.filter((q) => ITEMS[q.id]?.use).reduce((a, q) => a + q.n, 0), n = Embers.count();
    return [['system', T.head],
      ['system', [mark(s.fed?.day === day, T.fed), mark(s.rested === day, T.rested), mark(s.equip.weapon !== 'rusty_sword', T.edge)].join('   ')],
      ['system', [`${draughts ? '◆' : '◇'} ${T.tonics(draughts)}`, `${n ? '◆' : '◇'} ${T.embers(n)}`].join('   ')]];
  },

  // ---- A fall
  // Called as you go down, with what was nearest you. Returns the line to add about it, or null.
  fall(kind) {
    const f = (G.save.falls ||= {}), place = placeOf(); f[place] = (f[place] || 0) + 1;
    const said = (f.tell ||= {}), lines = TELLS[kind]; if (!lines) return null;
    const n = said[kind] || 0; if (n >= lines.length) return null;
    said[kind] = n + 1; return lines[n];
  },
  nearest() { const p = G.player.pos; return foes().sort((a, b) => Math.hypot(a.pos.x - p.x, a.pos.z - p.z) - Math.hypot(b.pos.x - p.x, b.pos.z - p.z))[0]?.type || null; },
  // With the Hearth's help on: how much less harm you take here, for the falls you have had here.
  help() { const s = G.save; if (!s?.help) return 0; return Math.min(HELP_MAX, (s.falls?.[placeOf()] || 0) * HELP_STEP); },
  helpNote() { const h = this.help(); return h ? FALL_TEXT.help(Math.round(h * 100)) : null; },
};
