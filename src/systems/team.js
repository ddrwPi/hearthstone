// A fighting companion (WORLD_PLAN.md §7; step 4f). One friend walks with you (systems/outings.js); a friend on the
// team (data/team.js) also comes into gates, rifts and the land's far corners, and fights.
//
// - In a fight she picks the nearest foe within her orders' range, closes, and strikes with her weapon's reach; she
//   uses her moves when they fit; she never leaves you further than her orders allow. Foes may turn on her.
// - Footing: her health and damage are a share of yours, so she keeps up with your level. Steadiness (embers out of
//   five: a home in town, work, friendship with you, a seat at your table this week) scales what she can do, and a
//   Grey-marked companion who fought with you and did not eat at your table that evening is tired the next day.
// - At no health she goes down, is carried home, and rests until the day after tomorrow. No cost to you.
//
// Saved as save.team: { [id]: { joined, fought, fed, tired, fell, orders, hp, hpDay } }, made on first use. Her health
// carries from map to map through the day (hp, hpDay) and is whole again the next morning.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { derived, heartsOf } from './stats.js';
import { Voices } from './voices.js';
import { Outings } from './outings.js';
import { NPCS } from '../data/npcs.js';
import { TEAM, ORDERS, STEADY, POWER, TIRED, REST_DAYS, TEAM_LINES, RHEA_MEET } from '../data/team.js';
import { NPC } from '../entities/npc.js';
import { WALK_FRAMES, ATTACK, WINDUP, SLASH_WIDE, FINISHER } from '../art/characters.js';
import { fxImpact, PAL } from '../entities/skillfx.js';
import { Trials } from './trials.js';

const first = (id) => NPCS[id]?.name.split(' ')[0] || id;
const today = () => G.save.time.day;
const WARD_REACH = 7; // how near she must be for your Hearth Ward to cover her
const foesAlive = () => Trials.active ? [] : G.entities.filter((e) => e.kind === 'enemy' && e.targetable && !e.cfg.training); // a ring trial is yours alone: she watches

export const Team = {
  st(id) { const t = (G.save.team ||= {}); return (t[id] ||= { orders: 'close' }); },
  joined(id) { return !!TEAM[id] && !!TEAM[id].joins(G.save); },
  resting(id) { const f = G.save.team?.[id]?.fell; return f != null && today() < f + REST_DAYS; },
  tired(id) { return G.save.team?.[id]?.tired === today(); },
  moves(id) { const h = heartsOf(id); return TEAM[id].moves.filter((m) => h >= m.hearts); },
  // Steadiness: what she has, as embers out of five.
  embers(id) {
    const s = G.save, h = heartsOf(id), [f1, f2] = STEADY.friendHearts, host = s.home?.hostedDay?.[id];
    return (STEADY.home[id] ? 1 : 0) + (STEADY.work[id] ? 1 : 0) + (h >= f1 ? 1 : 0) + (h >= f2 ? 1 : 0) + (host != null && today() - host <= STEADY.tableDays ? 1 : 0);
  },
  power(id) { return (POWER[0] + (POWER[1] - POWER[0]) * this.embers(id) / 5) * (this.tired(id) ? TIRED : 1); },
  stats(id) { const d = derived(), p = this.power(id), T = TEAM[id]; return { maxHp: Math.round(d.maxHp * T.hp * (0.8 + 0.2 * p)), atk: d.atk * T.atk * p, def: d.def * 0.5 * p }; },
  // The companion with you now, if she fights.
  withYou() { const id = Outings.companion(); return id && this.joined(id) ? id : null; },

  init() {
    Events.on('supper', ({ guests }) => { for (const id of guests) if (TEAM[id]) this.st(id).fed = today(); }); // the shared meal
    Events.on('hosted', ({ id }) => { const h = (G.save.home.hostedDay ||= {}); h[id] = today(); });
    Events.on('wildrift_rises', ({ id }) => { // she fights beside you for the rift
      const r = id === 'deepwood' && this.rheaHere(); if (!r) return; r.ally = true; Voices.sayText(r, RHEA_MEET.rises);
    });
    Events.on('rift_closed', ({ id }) => {
      if (id !== 'deepwood' || G.save.flags.rhea_rift) return;
      const r = this.rheaHere(); if (r) r.ally = false;
      const after = () => { if (G.ui.dialogue.active || G.cutscene) return setTimeout(after, 400); // after the rift's own words
        G.ui.dialogue.speakers.rhea = { name: NPCS.rhea.name, look: NPCS.rhea.look, portrait: NPCS.rhea.portrait };
        G.ui.dialogue.play(RHEA_MEET.closed, () => this.rheaJoins()); };
      setTimeout(after, 1200);
    });
    // Thessaly's first lesson (systems/story2.js): Hearth Ward covers whoever is fighting within reach of you. She is
    // mended by the same share as you are, and takes half for as long as your own ward lasts.
    Events.on('ward', ({ heal, secs }) => {
      const p = G.player.pos;
      for (const n of G.entities) {
        if (n.kind !== 'npc' || !n.cd || n.down || !TEAM[n.id] || Math.hypot(n.pos.x - p.x, n.pos.z - p.z) > WARD_REACH) continue;
        const got = Math.min(n.maxHp - n.hp, Math.round(n.maxHp * heal)); n.hp += got; n.wardT = secs;
        if (!n.rheaRift) Object.assign(this.st(n.id), { hp: n.hp, hpDay: today() });
        n.flash(0xffd070, 0.3); G.world.particles.burst('heal', n.pos.x, n.pos.y, n.pos.z, 10, 0xffd070);
        if (got > 0) G.ui?.damage(n.pos.x, n.pos.y + 1.6, n.pos.z, got, 'heal');
        this.bar(n, true);
      }
    });
    Events.on('newday', () => { // fought yesterday and did not eat at your table: tired today
      for (const [id, t] of Object.entries(G.save.team || {})) { if (TEAM[id]?.grey && t.fought === today() - 1 && t.fed !== today() - 1) t.tired = today(); t.hp = null; }
    });
  },

  // Every frame: news of someone newly able to fight beside you.
  update() {
    if (!G.save?.time || !G.started) return;
    for (const id of Object.keys(TEAM)) {
      const t = G.save.team?.[id]; if (t?.joined || !this.joined(id)) continue;
      this.st(id).joined = today();
      Events.emit('toast', { text: `${NPCS[id].name} can fight beside you now. Ask her to walk out with you.`, kind: 'bond' });
      const n = G.entities.find((e) => e.kind === 'npc' && e.id === id && e.visibleNow); if (n && TEAM_LINES[id]?.join) Voices.sayText(n, TEAM_LINES[id].join);
    }
  },

  // ---------------- In a fight
  // Called from the companion's own update (entities/npc.js): true if she is fighting this frame.
  drive(n, dt) {
    const id = n.id, T = TEAM[id]; if (!T || !(n.ally || this.withYou() === id)) return false;
    this.ready(n);
    if (n.down) return true;
    for (const k of Object.keys(n.cd)) n.cd[k] -= dt;
    n.braceT = Math.max(0, (n.braceT || 0) - dt); n.wardT = Math.max(0, (n.wardT || 0) - dt);
    const o = ORDERS[this.st(id).orders] || ORDERS.close, p = G.player.pos;
    const fromYou = Math.hypot(n.pos.x - p.x, n.pos.z - p.z);
    // A blow under way plays out.
    if (n.swingT > 0) { n.swingT -= dt; this.animate(n); if (n.swingT <= n.hitAt && !n.landed) { n.landed = true; this.land(n); } n.sync(dt); return true; }
    const foes = foesAlive().filter((e) => Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < o.range + (o === ORDERS.all ? 0 : 1) || (e.tg === n && Math.hypot(e.pos.x - n.pos.x, e.pos.z - n.pos.z) < 4));
    if (!foes.length || G.cutscene) { n.foe = null; this.bar(n, false); return false; }
    if (!n.rheaRift) this.st(id).fought = today(); // the rift fight before she joins is not an outing: no tiredness from it
    this.bar(n, true);
    if (!n.foe || n.foe.dead || !foes.includes(n.foe)) n.foe = foes.sort((a, b) => Math.hypot(a.pos.x - n.pos.x, a.pos.z - n.pos.z) - Math.hypot(b.pos.x - n.pos.x, b.pos.z - n.pos.z))[0];
    const e = n.foe, dx = e.pos.x - n.pos.x, dz = e.pos.z - n.pos.z, d = Math.hypot(dx, dz) || 1;
    if (this.useMove(n, foes, e, d)) { n.sync(dt); return true; }
    if (fromYou > 14 && !n.rheaRift) { n.pos.set(p.x - 1.1, 0, p.z + 0.6); n.sync(0, true); return true; } // far behind (a new map, a door): beside you
    if (fromYou > o.leash + 2) { this.step(n, p.x - n.pos.x, p.z - n.pos.z, T.speed * 1.2, dt); } // back to you
    else if (d > T.reach + e.radius * 0.6) this.step(n, dx, dz, T.speed, dt);
    else { n.faceToward(dx, dz); if ((n.cd.swing || 0) <= 0) this.swing(n, e, { mult: 1, frames: (n.combo = ((n.combo || 0) + 1) % 2) ? [WINDUP, ATTACK] : [WINDUP, SLASH_WIDE] }); else n.breathe(dt); }
    n.sync(dt); return true;
  },
  // Her fighting state, made the first time she fights on this map.
  ready(n) {
    if (n.cd) return;
    const s = this.stats(n.id), t = this.st(n.id), kept = t.hpDay === today() && t.hp != null ? t.hp : null;
    n.cd = { swing: 0.6 }; n.maxHp = s.maxHp; n.hp = kept != null ? Math.max(1, Math.min(s.maxHp, kept)) : s.maxHp; n.down = false; n.swingT = 0;
    n.takeHit = (raw, dx, dz, mult = 1) => this.takeHit(n, raw, dx, dz, mult);
  },
  step(n, dx, dz, speed, dt) {
    const d = Math.hypot(dx, dz) || 1, sp = speed * dt;
    const [x, z] = G.world.move(n.pos.x, n.pos.z, dx / d * sp, dz / d * sp, 0.25); n.pos.x = x; n.pos.z = z; n.faceToward(dx, dz);
    n.animT += dt * 8; n.setFrame(WALK_FRAMES[Math.floor(n.animT) % 4], n.dirRow());
  },
  // A blow: wind-up, then the strike frame; it lands at `hitAt` seconds before the end.
  swing(n, e, { mult = 1, frames = [WINDUP, ATTACK], wide = 0, dur = 0.5 } = {}) {
    n.cd.swing = TEAM[n.id].swing; n.swingT = dur; n.hitAt = dur * 0.45; n.landed = false; n.blow = { e, mult, frames, wide, dur, sfx: n.id === 'jessamy' ? 'weapon_halberd' : 'weapon_lance' };
    n.faceToward(e.pos.x - n.pos.x, e.pos.z - n.pos.z);
  },
  animate(n) {
    const b = n.blow, frame = n.swingT > b.dur * 0.6 ? b.frames[0] : b.frames[1];
    n.setFrame(frame, n.dirRow());
    // Release once on the first strike frame, including a lunge with no wind-up.
    if (b.sfx && frame !== WINDUP) { Audio.sfx(b.sfx, { volume: 0.72, position: n.pos }); b.sfx = null; }
  },
  land(n) {
    const b = n.blow, T = TEAM[n.id], s = this.stats(n.id);
    const hit = b.wide ? foesAlive().filter((f) => Math.hypot(f.pos.x - n.pos.x, f.pos.z - n.pos.z) < b.wide + f.radius) : [b.e].filter((f) => !f.dead && Math.hypot(f.pos.x - n.pos.x, f.pos.z - n.pos.z) < T.reach + f.radius + 0.4);
    for (const f of hit) this.strike(n, f, s.atk * b.mult);
  },
  strike(n, f, atk) {
    let dmg = Math.max(1, atk - f.def * 0.6) * (0.9 + Math.random() * 0.2);
    if (f.markT > 0) dmg *= 1.3;
    dmg = Math.round(dmg);
    const dx = f.pos.x - n.pos.x, dz = f.pos.z - n.pos.z, l = Math.hypot(dx, dz) || 1;
    dmg = f.hurt(dmg, dx / l, dz / l, 3, { ally: true });
    const hy = f.pos.y + (f.lift || 0) + f.h * 0.5;
    fxImpact(f.pos.x, hy, f.pos.z, dx / l, dz / l, { pal: PAL.steel, crit: false });
    G.ui?.damage(f.pos.x, f.pos.y + f.height, f.pos.z, dmg, 'ally');
  },

  // Her moves, when they fit.
  useMove(n, foes, e, d) {
    const id = n.id, near = (r, from = n.pos) => foes.filter((f) => Math.hypot(f.pos.x - from.x, f.pos.z - from.z) < r);
    const say = (m) => Voices.sayText(n, TEAM_LINES[id]?.move?.[m.id] || m.name);
    for (const m of this.moves(id)) {
      if ((n.cd[m.id] || 0) > 0) continue;
      let go = false;
      switch (m.id) {
        case 'hold': if (near(5.5, G.player.pos).length >= 2 || G.save.hp < derived().maxHp * 0.4) { go = true; for (const f of near(7)) if (!f.cfg.boss) { f.tauntBy = n; f.tauntT = 4; } G.world.particles.burst('hit', n.pos.x, n.pos.y + 1.2, n.pos.z, 10, 0xffd070); } break;
        case 'sweep': if (near(TEAM[id].reach + 0.6).length >= 2) { go = true; this.swing(n, e, { mult: 1.2, frames: [WINDUP, SLASH_WIDE], wide: TEAM[id].reach + 0.4, dur: 0.6 }); } break;
        case 'brace': if (n.hp < n.maxHp * 0.5 || G.save.hp < derived().maxHp * 0.35) { go = true; n.braceT = 5; n.flash(0x90c0ff, 0.3); } break;
        case 'lunge': if (d > 2.6 && d < 6.5) { go = true; const k = (d - 1.2) / d; const [x, z] = G.world.move(n.pos.x, n.pos.z, (e.pos.x - n.pos.x) * k, (e.pos.z - n.pos.z) * k, 0.25); n.pos.x = x; n.pos.z = z; G.world.particles.burst('hit', n.pos.x, n.pos.y + 0.6, n.pos.z, 8, 0xe8e0c0); this.swing(n, e, { mult: 1.8, frames: [ATTACK, ATTACK], dur: 0.35 }); } break;
        case 'pin': if (d < TEAM[id].reach + 1 && !e.cfg.boss && !(e.pinT > 0)) { go = true; e.pinT = 1.6; this.swing(n, e, { mult: 0.8, frames: [WINDUP, FINISHER], dur: 0.5 }); } break;
        case 'mark': { const big = foes.reduce((a, b) => (b.maxHp > a.maxHp ? b : a)); if (big.maxHp >= 60 && !(big.markT > 0)) { go = true; big.markT = 8; big.flash(0xffa040, 0.3); n.foe = big; } break; }
        default: break;
      }
      if (go) {
        const sfx = 'ally_' + m.id;
        if (n.swingT > 0) n.blow.sfx = sfx;
        else Audio.sfx(sfx, { volume: 0.72, position: n.pos });
        n.cd[m.id] = m.every; say(m); return n.swingT > 0;
      }
    }
    return false;
  },

  // A foe's blow lands on her.
  takeHit(n, raw, dx, dz, mult = 1) {
    if (n.down || !n.cd) return;
    let dmg = Math.max(1, raw * mult - this.stats(n.id).def) * (0.9 + Math.random() * 0.2);
    if (n.braceT > 0) dmg *= 0.5;
    if (n.wardT > 0) dmg *= 0.5; // inside your Hearth Ward
    dmg = Math.round(dmg); n.hp -= dmg;
    if (!n.rheaRift) Object.assign(this.st(n.id), { hp: Math.max(0, n.hp), hpDay: today() }); // carried to the next map today
    n.flash(0xff3030, 0.15); Audio.sfx('player_hurt', { rate: 1.08, volume: 0.55, position: n.pos });
    G.ui?.damage(n.pos.x, n.pos.y + 1.6, n.pos.z, dmg, 'player');
    const l = Math.hypot(dx, dz) || 1; G.world.move && ([n.pos.x, n.pos.z] = G.world.move(n.pos.x, n.pos.z, dx / l * 0.4, dz / l * 0.4, 0.25));
    this.bar(n, true);
    if (n.hp <= 0) this.fall(n);
  },
  // Down: carried home, resting till the day after tomorrow.
  fall(n) {
    const id = n.id; n.down = true; n.hp = 0; this.bar(n, false);
    Voices.sayText(n, TEAM_LINES[id]?.fall || '...');
    n.alwaysVisible = false; // the rift copy too: carried off, not standing back up
    Object.assign(this.st(id), { fell: today(), grumble: true, hp: null });
    for (const f of foesAlive()) if (f.tg === n || f.tauntBy === n) { f.tg = null; f.tauntBy = null; }
    Events.emit('toast', { text: `${first(id)} is down. Someone will carry her home.`, kind: 'warn' });
    setTimeout(() => { if (G.save.company?.id === id) G.save.company.id = null; n.ally = false; G.world?.particles.burst('heal', n.pos.x, n.pos.y, n.pos.z, 14, 0xfff0c0); n.hide('away'); }, 1600);
  },
  // What she says first the next time you talk, after a fall.
  grumble(id) { const t = G.save.team?.[id]; if (!t?.grumble) return null; t.grumble = false; return TEAM_LINES[id]?.grumble || null; },

  // A small health bar over her head while she fights.
  bar(n, on) {
    if (!n.hpBar) {
      if (!on) return;
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.1), new THREE.MeshBasicMaterial({ color: 0x0e140e, transparent: true, opacity: 0.8, depthWrite: false }));
      const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.06), new THREE.MeshBasicMaterial({ color: 0x6ad06a, depthWrite: false }));
      fg.geometry.translate(0.38, 0, 0); fg.position.set(-0.38, 0, 0.001);
      n.hpBar = new THREE.Group(); n.hpBar.add(bg, fg); n.hpFg = fg; n.hpBar.position.y = 2.15; n.hpBar.rotation.x = -0.6; n.hpBar.renderOrder = 20; n.group.add(n.hpBar);
    }
    n.hpBar.visible = on; if (on) n.hpFg.scale.x = Math.max(0.001, n.hp / n.maxHp);
  },

  // ---------------- Rhea at the Deepwood's rift (step 4f)
  rheaHere() { return G.entities.find((e) => e.kind === 'npc' && e.id === 'rhea' && e.rheaRift); },
  // On the Deepwood, while the rift is open and you have not closed it together: she is there, watching it.
  // Her words over, she is in the book: the rift copy goes and her own routine takes over, at the same spot.
  rheaJoins() {
    G.save.flags.rhea_rift = true; Events.emit('flag', { id: 'rhea_rift' });
    const n = this.rheaHere(); if (!n) return; n.remove(); const k = G.entities.indexOf(n); if (k >= 0) G.entities.splice(k, 1);
  },
  meetRhea() {
    if (G.world.def.id !== 'deepwood' || G.save.flags.rhea_rift) return;
    if (G.save.land?.areas?.deepwood?.rift) { G.save.flags.rhea_rift = true; return; } // closed, but the game was left before her words
    const n = new NPC('rhea', { ...NPCS.rhea, at: 'rhea_watch', hideUntilFlag: null }); n.alwaysVisible = true; n.rheaRift = true; n.villager = true;
    n.placeAtSchedule(true); n.setBubble(null); G.entities.push(n);
  },
  // Walking into the clearing: her first words, once; after that, a shorter warning.
  onTrigger(id) {
    if (id !== 'rhea_meet') return false;
    const n = this.rheaHere(); if (!n || n.ally) return true;
    const f = G.save.flags, lines = f.rhea_met ? RHEA_MEET.again : RHEA_MEET.first; f.rhea_met = true;
    G.ui.dialogue.speakers.rhea = { name: NPCS.rhea.name, look: NPCS.rhea.look, portrait: NPCS.rhea.portrait };
    n.talking = true; n.faceToward(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z);
    G.ui.dialogue.play(lines, () => { n.talking = false; });
    return true;
  },

  // ---------------- Talk
  orders(id) { return this.st(id).orders || 'close'; },
  setOrders(id, k) { this.st(id).orders = k; return TEAM_LINES[id]?.order?.[k] || 'Understood.'; },
  // Why she cannot come today, if she cannot.
  cannot(id) {
    if (this.resting(id)) return TEAM_LINES[id]?.grumble ? "Still mending. Day after tomorrow. Ask me then." : 'Not today.';
    if (this.tired(id)) return TEAM_LINES[id]?.tired || 'Not today.';
    return null;
  },
};
