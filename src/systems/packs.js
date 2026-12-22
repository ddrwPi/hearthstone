// Packs with roles, and rank on every foe (HOOK_PLAN.md §3.4 and §7.1; step 7).
//
// - Warder (a mote in a pack): while it stands, the others in its pack take half harm. Put it down first.
// - Flanker (a hound in a pack): comes round your side instead of straight at you, a little faster.
// - Rooter (a thornling in a pack): as it shoots, the ground under you is marked; stand in it and you are slowed.
// - Jobs begin at level 3 in the wood (always in the rift). A pack may have a creature of another kind with it
//   (from level 4), and one of its number may be a rank above the rest (from level 3): larger, tougher, worth more.
// - Every foe shows its rank letter by its bar, from its level. Putting down one ranked above you is an upset.
//
// Nothing is saved but which roles the System has explained (flags pack_told_*) and the day's upsets.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { RANKS, RANK_COLORS, addPower, gainXP } from './stats.js';
import { ENEMIES } from '../data/enemies.js';
import { islandPacks } from '../data/runs.js';

export const ROLE_OF = { mote: 'shield', hound: 'flank', thorn: 'root' };
const ROLE_TINT = { shield: 0x143a66, flank: 0x4a2408, root: 0x123a14 };
const ROLE_NAME = { shield: 'Warder', flank: 'Flanker', root: 'Rooter' };
const TOLD = {
  shield: 'A Warder. While it stands, the others in its pack take half harm.',
  flank: 'A Flanker. It comes round your side, not straight at you.',
  root: 'A Rooter. Where the ground is marked, you are slowed.',
};
const WITH = { mote: 'thorn', hound: 'mote', thorn: 'hound', wisp: 'mote' }; // who joins a pack of another kind
const UPSETS_A_DAY = 3;

// A foe's rank, from its level.
export const rankOfLevel = (lvl) => RANKS[lvl >= 15 ? 6 : lvl >= 12 ? 5 : lvl >= 9 ? 4 : lvl >= 7 ? 3 : lvl >= 5 ? 2 : lvl >= 3 ? 1 : 0];
const letters = {};
function letterTex(r) {
  if (letters[r]) return letters[r];
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
  g.fillStyle = 'rgba(12,10,20,.85)'; g.beginPath(); g.arc(24, 24, 21, 0, 6.3); g.fill();
  g.strokeStyle = RANK_COLORS[r]; g.lineWidth = 3; g.stroke();
  g.fillStyle = RANK_COLORS[r]; g.font = '700 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r, 24, 26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (letters[r] = t);
}
const seeded = (a, b) => ((G.save.time.day * 31 + a * 17 + b * 7) % 100) / 100;
const mobs = () => G.entities.filter((e) => e.kind === 'enemy' && !e.dead && !e.cfg.boss && !e.cfg.training && !e.guardian && !e.tag);

export const Packs = {
  tellAt: null,

  init() { Events.on('kill', (d) => this.onKill(d)); },

  // Every foe as it is made (game.js spawnEnemy): its rank, and the letter beside its bar.
  dress(e) {
    if (e.cfg.training) return e;
    e.rank = rankOfLevel(e.lvl);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: letterTex(e.rank), transparent: true, depthWrite: false }));
    m.position.set(-0.68, 0, 0.002); e.bar.add(m);
    return e;
  },
  setRole(e, role) {
    e.role = role; e.baseEmissive.add(new THREE.Color(ROLE_TINT[role])); e.resetEmissive();
    if (role === 'flank') e.flankSide = Math.random() < 0.5 ? 1 : -1;
  },
  // As a map is loaded: creatures standing together become packs, and each pack is given its jobs.
  onMap(id) {
    if (!G.save || !G.world || G.world.def.gate || (G.world.def.kind !== 'forest' && id !== 'rift')) return;
    const lvl = G.save.level, all = mobs(), packs = id === 'rift' ? islandPacks(all) : [];
    if (id !== 'rift') for (const e of all) { const p = packs.find((q) => Math.hypot(q[0].home.x - e.home.x, q[0].home.y - e.home.y) < 5.5); if (p) p.push(e); else packs.push([e]); }
    packs.forEach((p, k) => {
      if (p.length < 2) return;
      const cx = p.reduce((a, e) => a + e.home.x, 0) / p.length, cz = p.reduce((a, e) => a + e.home.y, 0) / p.length;
      // The rift has fixed mixed packs. Only the wood gets extra creatures.
      const kind = WITH[p[0].type];
      if (id !== 'rift' && lvl >= 4 && kind && p.every((e) => e.type === p[0].type) && seeded(k, 1) < 0.4) {
        const a = seeded(k, 2) * 6.28; let x = cx + Math.cos(a) * 1.6, z = cz + Math.sin(a) * 1.6; if (G.world.blocked(x, z)) { x = p[0].pos.x; z = p[0].pos.z; }
        const e = G.game.spawnEnemy(kind, x, z, p[0].lvl); e.home.set(cx, cz); p.push(e);
      }
      // one of them a rank above the rest
      if (id !== 'rift' && lvl >= 3 && seeded(k, 3) < 0.18) {
        const old = p[0], e = G.game.spawnEnemy(old.type, old.pos.x, old.pos.z, old.lvl + 3);
        e.home.copy(old.home); e.variant = true; e.group.scale.multiplyScalar(1.18); e.radius *= 1.1;
        old.remove?.(); G.entities.splice(G.entities.indexOf(old), 1); p[0] = e;
      }
      // jobs: one of each kind that has one. Not before level 3 in the wood: the first fights stay plain.
      if (id !== 'rift' && lvl < 3) { for (const e of p) e.pack = p; return; }
      const given = new Set();
      for (const e of p) { const role = ROLE_OF[e.type]; if (!role || given.has(role) || (role === 'shield' && p.length < 3)) continue; given.add(role); this.setRole(e, role); }
      for (const e of p) e.pack = p;
    });
  },
  // Harm to a foe whose pack still has its Warder is halved (enemy.js hurt).
  guard(e, dmg) {
    const w = e.pack?.find((m) => m.role === 'shield' && !m.dead && m !== e); if (!w) return dmg;
    if (Math.hypot(w.pos.x - e.pos.x, w.pos.z - e.pos.z) > 7) return dmg;
    G.world.particles.spawn({ x: e.pos.x, y: e.pos.y + 0.8, z: e.pos.z, life: 0.3, size: 0.5, color: 0x70b0ff });
    return Math.max(1, Math.round(dmg * 0.5));
  },
  // The first time a job is seen close to, the System says what it is.
  update() {
    if (!G.save || !G.player || G.cutscene || G.ui?.dialogue?.active) return;
    const p = G.player.pos, f = G.save.flags;
    for (const e of G.entities) {
      if (e.kind !== 'enemy' || !e.targetable || !e.role || f['pack_told_' + e.role]) continue;
      if (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) > 8) continue;
      f['pack_told_' + e.role] = true; Events.emit('system', TOLD[e.role]); break;
    }
    // a Warder's light, so it can be picked out
    this.t = (this.t || 0) + 1;
    if (this.t % 9 === 0) for (const e of G.entities) if (e.kind === 'enemy' && e.targetable && e.role === 'shield' && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 14) { const a = Math.random() * 6.28; G.world.particles.spawn({ x: e.pos.x + Math.cos(a) * 0.7, y: e.pos.y + 0.3 + Math.random() * 0.8, z: e.pos.z + Math.sin(a) * 0.7, vy: 0.6, life: 0.6, size: 0.18, color: 0x70b0ff, alpha: 0.8 }); }
  },
  // An upset: something ranked above you, put down. A little Hearth Power, a few times a day, and more XP.
  onKill(d) {
    if (!d?.rank || !G.save) return;
    const over = RANKS.indexOf(d.rank) - RANKS.indexOf(G.save.rank); if (over <= 0) return;
    const s = G.save, u = (s.upsets ||= { day: 0, n: 0 }); if (u.day !== s.time.day) { u.day = s.time.day; u.n = 0; }
    gainXP(Math.round((ENEMIES[d.kind]?.xp || 10) * 0.25 * over));
    if (u.n < UPSETS_A_DAY) { u.n++; addPower(1); Events.emit('toast', { text: `Upset: a ${d.rank}-rank ${ENEMIES[d.kind]?.name || 'foe'}. +1 Hearth Power`, kind: 'quest' }); }
  },
  roleName: (e) => (e.role ? ROLE_NAME[e.role] : null),
};
