// Story destinations other than the current speaker. Map definitions already include
// the map origin, even for the old cottage and the outlying districts of town.
import { G } from '../core/state.js';
import { ITEMS, RECIPES } from '../data/items.js';
import { VOUCH } from '../data/rank.js';
import { getMap } from '../world/maps.js';
import { bedsWhere, resourceMarkers, turnipSeedMarkers } from './errandmarkers.js';
import { Inv } from './inventory.js';
import { point, usePoint, homeMap, bedPoint, npcMarker, yardPoint } from './markerpoints.js';
import { Quests } from './quests.js';
import { Rank } from './rank.js';
import { Runs } from './runs.js';
import { Story1 } from './story1.js';
import { Trials } from './trials.js';

const one = (p) => p ? [p] : [];
const sleep = () => one(bedPoint());
const chest = () => one(usePoint(homeMap(), 'chest', 'Storage Chest'));
function board(label = 'Home Board') {
  return [yardPoint('board', label)];
}
function trigger(map, id, label) {
  const t = getMap(map).triggers.find((t) => t.id === id);
  return one(t && point(map, t.x, t.z, label));
}

function roof() {
  const s = G.save;
  if (s.ch1?.stacked == null || s.time.day <= s.ch1.stacked) return sleep();
  // The stack is recorded even if some materials have since been spent.
  if (Inv.count('wood') < 10) return resourceMarkers('wood');
  if (Inv.count('stone') < 5) return resourceMarkers('stone');
  return board();
}

function trainingPost() {
  const [x, z] = getMap('town').waypoints.training_post;
  const post = G.world?.id === 'town' && G.entities.includes(Story1.post) && Story1.post.pos;
  return [point('town', post?.x ?? x, post?.z ?? z, "Garrick's training post")];
}

function wren(i) {
  const forest = getMap('forest');
  if (i === 3) {
    const e = forest.exits.find((e) => e.to === 'town');
    return [point('forest', (e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2, 'Return to Emberhollow')];
  }
  if (i === 2 && G.world?.id === 'forest' && G.save.ch1?.wren === 'seen') {
    const foes = Story1.wrenMotes?.filter((e) => !e.dead && G.entities.includes(e));
    if (foes?.length) return foes.map((e) => point('forest', e.pos.x, e.pos.z, 'Chaos Mote'));
  }
  const [x, z] = forest.waypoints[i === 1 ? 'wren_stake' : 'wren_log'];
  return [point('forest', x, z, i === 1 ? 'White cloth on a stake' : 'Wren')];
}

function rift() {
  if (G.world?.id !== 'rift') {
    const gate = getMap('forest').props.find((p) => p.kind === 'rift_gate');
    return [point('forest', gate.x, gate.z + 1.6, 'Enter the Crimson Rift')];
  }
  // Each island must be cleared before the next one can be reached.
  const island = Runs.island();
  if (island) return Runs.waves[island.k].filter((e) => !e.dead).map((e) => point('rift', e.pos.x, e.pos.z, e.cfg.name));
  const boss = G.entities.find((e) => e.kind === 'enemy' && e.type === 'warden' && !e.dead);
  return boss ? [point('rift', boss.pos.x, boss.pos.z, 'Rift Warden')] : trigger('rift', 'boss_arena', 'Rift Warden');
}

function farm() {
  const { built, beds } = G.save.home;
  const growTime = (crop) => Object.values(ITEMS).find((it) => it.type === 'seed' && it.crop === crop)?.days || 3;
  const ripe = bedsWhere((b) => b.crop && b.days >= growTime(b.crop), 'Harvest a crop');
  if (ripe.length) return ripe;
  if (built.kitchen && RECIPES.cook.some((r) => Inv.hasAll(r.req))) return one(usePoint(homeMap(), 'hearth', 'Cook at the hearth'));
  const dry = bedsWhere((b) => b.crop && !b.watered, 'Water the crop');
  if (dry.length) return dry;
  const empty = bedsWhere((b) => !b.crop, 'Plant a seed');
  if (empty.length && G.save.inv.some((item) => ITEMS[item.id]?.type === 'seed')) return empty;
  if (built.kitchen) {
    const berries = RECIPES.cook.find((r) => r.out === 'berry_jam').req.berry;
    return resourceMarkers('berry').map((p) => ({ ...p, label: p.label + ` · ${berries} for jam` }));
  }
  if (beds.some((b) => b.crop)) return sleep();
  if (built.garden) return turnipSeedMarkers();
  return board('Build Garden Beds or a Hearth Kitchen');
}

function hearing() {
  const s = G.save, proof = Rank.proofs('E').find((p) => !p.met);
  if (!proof) return s.time.day <= s.ch1?.riftDay ? sleep() : [];
  switch (proof.id) {
    case 'mark': return one(npcMarker('mira'));
    case 'roof': return roof();
    case 'table': {
      // Prefer a neighbour who can vouch after one more conversation today.
      const candidates = Object.entries(s.bonds).filter(([, b]) => b.pts < VOUCH && b.talked !== s.time.day);
      candidates.sort(([, a], [, b]) => b.pts - a.pts);
      for (const [id] of candidates) {
        const p = npcMarker(id);
        if (p) return [{ ...p, label: 'Talk to ' + p.label }];
      }
      return sleep();
    }
    case 'field': return farm();
    case 'steel': return trainingPost();
    case 'deed': return rift();
    default: return [];
  }
}

function kept(i) {
  if (i === 0) return board();
  if (i === 1) return one(usePoint(homeMap(), 'hatch', 'Cellar Hatch'));
  if (i === 2) return one(usePoint('cellar', 'lantern', 'Old Lantern'));
  if (i === 3 && !Inv.count('bram_lantern')) return chest();
  if (i === 4 && G.save.time.day === G.save.ch2?.porch) return sleep();
  return [];
}

export function storyMarkers(id, i) {
  if (id === 'q_home') {
    if (i === 1) return resourceMarkers('wood');
    if (i === 2) return resourceMarkers('stone');
    if (i === 3) return roof();
  }
  if (id === 'q_faces' && i === 1) return trainingPost();
  if (id === 'q_tremor' && i > 0) return wren(i);
  if (id === 'q_rift') {
    // Both objectives are listed at once, but the entrance only works after the meeting.
    if (i === 0) return trigger('forest', 'rift_gate', 'Crimson Rift');
    if (i === 1) return Quests.objectiveDone(id, 0) === false ? [] : rift();
    if (i === 2) return hearing();
  }
  if (id === 'q2_kept') return kept(i);
  if (id === 'q2_coach' && i === 0) return trigger('town', 'coach_stop', 'Wagon Stop');
  if (id === 'q2_lessons' && i === 1) {
    if (Trials.active) {
      const foes = Trials.active.foes?.filter((e) => !e.dead);
      if (foes?.length) return foes.map((e) => point('town', e.pos.x, e.pos.z, e.cfg.name));
      const ring = getMap('town').arena;
      return [point('town', ring.x, ring.z, 'Win the trial')];
    }
    const gong = getMap('town').props.find((p) => p.kind === 'gong');
    return [point('town', gong.x, gong.z + 0.9, 'Trial Gong')];
  }
  if (id === 'q2_cold') {
    if (i === 1) return G.save.flags.grounds_sank ? trigger('town', 'festival_rope', 'Leisure District gate') : sleep();
    const frost = getMap('town').props.find((p) => p.kind === 'coldspot' && p.if(G.save));
    return one(frost && point('town', frost.x, frost.z, 'Cold Spot'));
  }
  if (id === 'q2_grate') {
    if (G.save.flags.lantern_returned) return Inv.count('bram_lantern') ? [] : chest();
    // Thessaly waits for the other quest. Follow its current step, including Tobin's overnight wait.
    const step = Quests.steps('q2_kept')[0];
    return step?.npc ? one(npcMarker(step.npc) || bedPoint()) : kept(step?.index);
  }
  return []; // All other steps go directly to their speaker.
}
