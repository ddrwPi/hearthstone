// Scene cues travel with the lines. A queued conversation or a morning with
// several reports changes music only when the player reaches that scene.
import { G } from '../core/state.js';
import { SCENES } from '../data/story.js';
import { coldLevel } from '../data/ch2.js';
import { Time } from './time.js';

const sceneMusic = {
  ch1_assay: 'bureau', ch1_ruin: 'home', ch1_lio: 'home',
  ch1_root_wake: 'search', ch1_tremor: 'search', ch1_report: 'search',
  sable_meet: 'rift', warden_defeated: 'memory', ch1_hearing: 'bureau',
  ch2_open: 'frost', ch2_letter: 'bureau', ch2_hatch: 'memory',
  cellar_open: 'frost', ch2_tell: 'memory', porch: 'memory', ch2_back: 'home',
  coach_wake: 'bureau', ch2_audit: 'bureau', lessons_wake: 'bureau',
  ch2_academy: 'bureau', ch2_after_bout: 'title', ch2_garrick_no: 'memory',
  price_wake: 'bureau', ch2_offer: 'bureau', cold_wake: 'frost',
  sank_wake: 'frost', grate_wake: 'frost', ch2_grate: 'memory',
  knight_song: 'memory', knight_garrick: 'memory', knight_done: 'title',
  moon_go: 'forest', moon_done: 'home', turnip_done: 'home',
};

export function sceneOf(key) {
  const scene = SCENES[key], lines = typeof scene === 'function' ? scene(G.save) : scene;
  const cue = sceneMusic[key];
  return cue && lines?.length ? [{ fx: 'music:' + cue }, ...lines] : lines;
}

const heartMusic = {
  garrick_heart3: 'rift', garrick_heart5: 'memory',
  tobin_heart5: 'memory', tobin_heart7: 'memory', hollis_heart7: 'memory',
  sable_heart3: 'memory', sable_heart3_wall: 'memory',
  calloway_heart3: 'battle', odessa_heart7: 'bureau', percy_heart7: 'bureau',
  wren_heart3: 'hearth', nell_heart3: 'hearth', rhea_heart3: 'forest',
};

export function heartScene(event) {
  const cue = heartMusic[event.id] || (event.vow ? 'title' : 'home');
  return [{ fx: 'music:' + cue }, ...event.lines];
}

// Let a skirmish breathe between blows. A passing chase alone doesn't interrupt
// exploration. Named foes and guardians announce themselves as soon as they engage.
const battleUntil = new WeakMap();
function encounter(world) {
  if (world.def.kind !== 'forest' && world.def.kind !== 'rift') return null;
  let fighting = false;
  for (const e of G.entities) {
    if (e.kind !== 'enemy' || !e.targetable || e.cfg.training || e.state === 'idle') continue;
    if (e.guardian || e.tag === 'remnant') return 'boss';
    if (e.tag || e.state !== 'chase') fighting = true;
  }
  if (fighting) battleUntil.set(world, G.elapsed + 2.8);
  return G.elapsed < (battleUntil.get(world) ?? 0) ? 'battle' : null;
}

export function scoreFor({ trial, cleared }) {
  const { world, save, game, ui, stage, player } = G;
  const { id, def } = world, { flags, ch1, quests } = save, scene = stage?.flags;
  if (player.state === 'dead') return null;
  if (ui.dialogue.music) return ui.dialogue.music;
  if (scene?.music) return scene.music;
  if (id === 'past_cottage') {
    if (scene?.fireDown) return null;
    return scene?.violet ? 'rift' : 'home';
  }
  // Lifting the lantern starts a fade to the past. Save the elegy for the return.
  if (id === 'cellar') return scene?.fireDown || flags.bram_known ? 'memory' : 'frost';
  if (id === 'rift' && flags.warden_defeated) return null; // hold the rest before the closing scene
  if (game.bossActive) return 'boss';
  if (cleared) return 'title';
  if (trial || ch1?.arrive === 'fight') return 'battle';

  const fight = encounter(world);
  if (fight) return fight;
  if ((id === 'town' || id === 'forest') && quests.active.q_tremor?.done[0] && !flags.wren_home) {
    if (flags.wren_found) return 'home';
    // 'seen' survives a retreat. Keep searching until we're back at the log.
    const log = id === 'forest' && def.waypoints.wren_log;
    if (log && ch1?.wren === 'seen' && Math.hypot(player.pos.x - log[0], player.pos.z - log[1]) < 6) return 'battle';
    return 'search';
  }
  if (id === 'forest') {
    if (G.errands?.moonFoes) return 'battle';
    if (quests.active.q_rift && !flags.warden_defeated && game.inTrig.has('rift_gate')) return 'rift';
    if (quests.active.sq_moon?.done[1] && save.company?.id === 'lio') return 'home';
  }

  const night = Time.isNight(), cold = coldLevel(save) > 0;
  if (id === 'town' && cold && (!flags.ch2_done || night)) return 'frost';
  if (id === 'tavern') return cold ? 'frost' : 'tavern';
  if (def.home || id === 'library') return 'home';
  if (id.startsWith('bureau_') || id === 'auction' || id === 'academy' || id === 'appraisal') return 'bureau';
  if (id === 'tower') return 'frost';
  if (id === 'gate_chamber') return 'rift';
  if (def.music === 'town') return night ? 'home' : 'hearth';
  return def.music;
}
