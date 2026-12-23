// Staged scenes (CHAPTER2_PLAN.md §6, step 3): a scene that is more than lines of dialogue. People are put on the
// map, walk, turn and leave while it plays; the screen can fade, take the flashback grade, or look somewhere else.
// A scene is a list of steps run in order, each waiting for the one before:
//
//   { go: map, at: [x, z, dir], hide }   load a map where you stand (behind a fade you run yourself); `hide` hides you
//   { put: id, as: def, at: [x, z, dir] } somebody appears; `def` is { look, name } (default: the cast, then PASSERS)
//   { walk: id, to: [x, z], speed, wait } they walk there in a straight line; `wait: false` goes on without them
//   { face: id, dir }  { leave: id }      turn; go (removed at once)
//   { say: lines }                         dialogue, as anywhere else; waits for the last line to be read
//   { wait: seconds }  { fade: 0..1, t }   pause; fade to and from black
//   { grade: 'past' | null }               the flashback look (drained, warm), or back to normal
//   { look: [x, z] }  { look: null }       the camera looks there (you are moved, hidden), or back at you
//   { player: [x, z, dir] }                you are moved to a mark
//   { light: id, color }                   they carry a light
//   { set: key, to }                       a stage flag: props with `show: () => Stage.flags.key` follow it
//   { fx: fn }                             anything else; may return a promise
//
// While a scene runs you cannot act, nothing is saved, and no trigger, exit or day's end can interrupt it.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Input } from '../core/input.js';
import { NPC } from '../entities/npc.js';
import { NPCS, PASSERS, VILLAGERS, villagerId } from '../data/npcs.js';
import { wait, fade } from './game.js';

const GRADES = { past: { saturation: 0.32, tint: [1.1, 0.96, 0.78], vignette: 0.85 } };
let normal = null;

function castDef(id) {
  if (NPCS[id]) return NPCS[id];
  if (PASSERS[id]) return PASSERS[id];
  const v = VILLAGERS.find((q) => villagerId(q) === id); return v || { name: id, look: {} };
}

export const Stage = {
  active: false, cast: {}, flags: {},

  // Run a scene. `done` is called after the last step, and the game is yours again.
  async run(steps, done) {
    if (this.active) return;
    const game = G.game; this.active = true; game.busyFlow = true; G.cutscene = true; Input.clear(); G.ui?.closeAll?.();
    const home = { bounds: G.engine.bounds, at: G.player.pos.clone() }; let looking = false;
    try {
      for (const st of steps) {
        if (st.go) { game.loadMap(st.go, null, { pos: [st.at[0], st.at[1]], quiet: !!st.quiet }); this.cast = {}; G.player.faceToward(...dirVec(st.at[2])); G.player.group.visible = !st.hide; home.bounds = G.engine.bounds; home.at = G.player.pos.clone(); G.engine.setTarget(G.player.pos, true); }
        else if (st.player) { const [px, pz] = local(st.player); G.player.pos.set(px, 0, pz); G.player.faceToward(...dirVec(st.player[2])); G.player.sync(0, true); }
        else if (st.put) this.put(st.put, st.as, st.at);
        else if (st.walk) { const p = this.walk(st.walk, st.to, st.speed); if (st.wait !== false) await p; }
        else if (st.face) { const a = this.cast[st.face]; if (a) a.faceToward(...dirVec(st.dir)); }
        else if (st.leave) this.leave(st.leave);
        else if (st.say) await new Promise((r) => G.ui.dialogue.play(st.say, r));
        else if (st.wait != null) await wait(st.wait);
        else if (st.fade != null) await fade(st.fade, st.t ?? 0.8);
        else if ('grade' in st) this.grade(st.grade);
        else if ('look' in st) {
          if (st.look) { if (!looking) { home.at = G.player.pos.clone(); looking = true; } G.engine.bounds = null; G.player.group.visible = false; G.player.pos.set(...lx(st.look)); G.engine.setTarget(G.player.pos, !!st.snap); }
          else { looking = false; G.engine.bounds = home.bounds; G.player.pos.copy(home.at); G.player.group.visible = true; G.engine.setTarget(G.player.pos, !!st.snap); }
        }
        else if (st.light) { const a = this.cast[st.light]; if (a) { const l = new THREE.PointLight(st.color ?? 0xffb050, st.i ?? 2.4, 7, 1.3); l.position.set(0.25, 1.0, 0.3); l.userData.on = () => !!a.group.parent; a.group.add(l); G.world.glowSpot(l); } }
        else if (st.set) this.flags[st.set] = st.to ?? true;
        else if (st.fx) await st.fx();
      }
    } finally {
      if (looking) { G.engine.bounds = home.bounds; G.player.pos.copy(home.at); }
      for (const id of Object.keys(this.cast)) this.leave(id);
      this.grade(null); this.flags = {}; G.player.group.visible = true;
      this.active = false; game.busyFlow = false; G.cutscene = false; Input.clear();
    }
    done?.();
  },

  put(id, def, at) {
    this.leave(id);
    const d = def || castDef(id), n = new NPC('stage_' + id, { ...d, look: { ...(d.look || {}) }, schedule: [[0, 'none']] }, { villager: true });
    n.staged = true; n.setBubble(null); n.pos.set(...lx(at)); n.facing = at[2] || 'down'; n.target = null; n.sync(0, true);
    n.show(true); // whatever their own day says (the story may be keeping the real one out of sight while this one stands in)
    G.entities.push(n); this.cast[id] = n; return n;
  },
  walk(id, to, speed = 1.7) {
    const a = this.cast[id]; if (!a) return Promise.resolve();
    const [tx, tz] = local(to); a.target = new THREE.Vector2(tx, tz); a.stageSpeed = speed;
    return new Promise((r) => { a.arrived = r; });
  },
  leave(id) {
    const a = this.cast[id]; if (!a) return; delete this.cast[id];
    a.arrived?.(); a.remove(); const k = G.entities.indexOf(a); if (k >= 0) G.entities.splice(k, 1);
  },
  grade(name) {
    const u = G.engine.gradePass.material.uniforms;
    normal ||= { saturation: u.saturation.value, tint: u.tint.value.clone(), vignette: u.vignette.value };
    const g = GRADES[name];
    if (!g) { u.saturation.value = normal.saturation; u.tint.value.copy(normal.tint); u.vignette.value = normal.vignette; return; }
    u.saturation.value = g.saturation; u.tint.value.setRGB(...g.tint); u.vignette.value = g.vignette;
  },
};

G.stage = Stage; // for the maps, which may not import this file

// Marks are in the map's own coordinates (the town's are offset by its origin, as in maps.js).
function local(p) { const o = G.world?.def.origin || [0, 0]; return [p[0] + o[0], p[1] + o[1]]; }
const lx = (p) => { const [x, z] = local(p); return [x, 0, z]; };

function dirVec(d) { return { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[d || 'down']; }
