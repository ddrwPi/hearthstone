// One round trip per cast. Keep the endpoints and the small view through the
// glass for this play session, even when a shop replaces the town scene.
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { captureOrigin, portalEffect } from '../entities/townPortal.js';
import { getMap } from '../world/maps.js';
import { SaveSys } from './save.js';
import { Trials } from './trials.js';

let link = null, active = null;

function available(fromMap = false, silent = false) {
  const { game, player, world, ui, save } = G;
  if (!G.started || !world || !player || G.cutscene || game.busyFlow || game.transitioning ||
      ui.dialogue.active || ui.menu.open || (!fromMap && (G.paused || ui.panels.open))) return false;
  if (game.opening || game.bossActive || Trials.active || G.runs?.run || save.ch1?.arrive === 'fight' ||
      save.company?.story || player.state !== 'move') {
    const text = player.state !== 'move' ? 'Finish your current action before casting.' : "You can't use a portal right now.";
    if (fromMap) ui.panels.cur.say(text);
    else if (!silent) Events.emit('toast', { text, kind: 'warn' });
    return false;
  }
  return true;
}

// Keep the landing point separate from the portal. Even in a narrow passage
// where it has to open at your feet, the interaction button still works.
function castSite() {
  const { pos: { x, y, z }, face, radius } = G.player;
  const side = face.x < 0 ? -1 : 1;
  const options = [[1.42 * side, -1.16], [-1.42 * side, -1.16], [0, -1.6], [1.6 * side, 0], [-1.6 * side, 0], [0, 1.5]];
  const [dx, dz] = options.find(([a, b]) => [.25, .5, .75, 1].every(k => {
    const u = x + k * a, v = z + k * b;
    return G.world.fitsAt(u, v, radius) && Math.abs(G.world.heightAt(u, v) - y) < .15;
  })) || [0, 0];
  return { map: G.world.id, pos: [x, z], x: x + dx, z: z + dz };
}

function dismount() {
  if (!active) return;
  const i = G.entities.indexOf(active);
  if (i >= 0) G.entities.splice(i, 1);
  active.remove();
}

function clearLink() {
  dismount();
  link?.view?.dispose();
  link = null;
}

function mount() {
  const world = G.world, back = link.returning;
  const { x, z, pos } = back ? link.plaza : link.origin;
  const effect = portalEffect(x, z, back ? link.view?.texture : undefined);
  const canvas = G.engine.renderer?.domElement;
  const distance = () => Math.hypot(x - G.player.pos.x, z - G.player.pos.z);
  let armed = distance() > .85;
  function point(e) {
    if (e.button || !e.isPrimary || distance() > portal.r || !available(false, true) || !effect.hit(e.clientX, e.clientY)) return;
    e.preventDefault(); // a primary click on the glass should not also swing the weapon
    e.stopPropagation();
    portal.use();
  }
  const portal = {
    type: 'townPortal', kind: 'fx', x, z, r: 2.32, promptHeight: 3.95,
    label: back ? 'Return to' : 'Enter', name: getMap(back ? link.origin.map : 'town').name,
    group: effect.group, summon: effect.summon, cross: effect.cross,
    // A passerby should not steal the prompt while the caster is still
    // standing where they summoned the door or stepped out of it.
    get preferFocus() { return Math.hypot(G.player.pos.x - pos[0], G.player.pos.z - pos[1]) < .32; },
    use() {
      if (active === portal && distance() <= portal.r && available()) return travel();
    },
    update(dt) {
      effect.update(dt);
      if (!dt) return;
      // The touch stick can stay held across the entire trip. Do not treat
      // that same stride as a fresh approach on the other side.
      if (G.cutscene) {
        armed = distance() > .85 && !Input.axis().active;
        return;
      }
      const d = distance();
      if (!armed && d > .85 && !Input.axis().active) armed = true;
      if (!armed || d > .64 || !available(false, true)) return;
      const axis = Input.axis(), p = G.player.pos;
      // Require a deliberate step toward the opening, not a knockback or a spawn.
      if (axis.active && (x - p.x) * axis.x + (z - p.z) * axis.z > d * .35) portal.use();
    },
    remove() {
      canvas?.removeEventListener('pointerdown', point);
      world.removeInteractable(portal);
      if (G.game.focus === portal) G.game.focus = null;
      if (active === portal) active = null;
      effect.remove();
    },
  };
  active = portal;
  canvas?.addEventListener('pointerdown', point);
  world.interactables.push(portal);
  G.entities.push(portal);
  return portal;
}

// loadMap removes the previous map's entities. Rebuild just the door when
// walking back from an errand. Same-map travel handles its own replacement.
Events.on('reach', ({ id }) => {
  if (!link || !id?.startsWith('map:')) return;
  if (G.save !== link.save) return clearLink();
  const endpoint = link.returning ? link.plaza : link.origin;
  if (!active && endpoint.map === G.world.id) mount();
});

function lock(value) {
  G.game.busyFlow = G.game.transitioning = G.cutscene = value;
  Input.clear();
}

export async function castTownPortal({ fromMap = false } = {}) {
  if (!available(fromMap)) return;
  if (fromMap) G.ui.panels.close(true);
  lock(true);
  try {
    const site = castSite();
    if (link?.returning && site.map === 'town') {
      // Summoning in town brings the existing way back to your side.
      dismount();
      link.plaza = site;
    } else {
      clearLink();
      const [x, z] = getMap('town').waypoints.plaza_s;
      const plaza = { map: 'town', pos: [x, z + 2], x: x + 1.88, z: z + 1.14 };
      link = { save: G.save, origin: site, plaza, returning: false, view: captureOrigin() };
    }
    await mount().summon();
  } finally {
    lock(false);
  }
}

async function travel() {
  const { game, world, player } = G;
  const returning = link.returning, destination = returning ? link.origin : link.plaza;
  lock(true);
  try {
    await active.cross(false, false);
    if (world !== G.world) return;
    dismount();
    link.returning = !returning;
    if (world.id === destination.map) {
      const [x, z] = world.restorePosition(destination.pos, player.radius);
      player.pos.set(x, 0, z);
      player.sync(0, true);
      G.engine.setTarget(player.pos, true);
      mount();
    } else {
      game.loadMap(destination.map, null, { pos: destination.pos, quiet: true });
    }
    const landed = G.world;
    // The host may have gone to bed while we were in town. A closed home
    // returns us to its doorstep, with no portal waiting on the other side.
    if (landed.id !== destination.map) { clearLink(); SaveSys.save(); return; }
    await active.cross(true, returning);
    if (returning) clearLink();
    if (landed !== G.world) return;
    if (returning && player.nearestEnemy(7)) player.invuln = Math.max(player.invuln, 1);
    SaveSys.save();
  } finally {
    player.group.visible = true;
    player.group.scale.setScalar(1);
    player.sync(0, true);
    G.engine.gradePass.material.uniforms.flash.value.w = 0;
    lock(false);
  }
}
