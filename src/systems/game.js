// Game orchestrator: map loading and transitions, spawning, interaction dispatch, day cycle, defeat, boss flow, main tick.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { World, RESOURCE_DEFS } from '../world/world.js';
import { SHARED } from '../world/geo.js';
import { Player } from '../entities/player.js';
import { Enemy } from '../entities/enemy.js';
import { NPC } from '../entities/npc.js';
import { NPCS, VILLAGERS, PASSERS, villagerId } from '../data/npcs.js';
import { TOWNSFOLK } from '../data/townsfolk.js';
import { hasSheet } from '../art/characters.js';
import { CH2_TEXT } from '../data/ch2.js';
import { ITEMS, SHOPS } from '../data/items.js';
import { getMap, MAP_IDS } from '../world/maps.js';
import { sceneOf, scoreFor } from './score.js';
import { hearthMorning, hearthLines, hearthSub, CORE, CORE_KNOWN, catLines } from '../data/hearth.js';
import { Time, DAY_END } from './time.js';
import { Inv } from './inventory.js';
import { Quests } from './quests.js';
import { Bonds, bondDefaults } from './bonds.js';
import { Chapters } from './chapters.js';
import { Story2 } from './story2.js';
import { Story1 } from './story1.js';
import { Errands } from './errands.js';
import { Runs } from './runs.js';
import { Forge } from './forge.js';
import { Packs } from './packs.js';
import { FALL_TEXT } from '../data/runs.js';
import { Memory } from './memory.js';
import { Life } from './life.js';
import { Voices } from './voices.js';
import { TownLife } from './townlife.js';
import { Notice } from './notice.js';
import { Rank } from './rank.js';
import { Outings, WILD } from './outings.js';
import { Supper } from './supper.js';
import { Keeps } from './keeps.js';
import { talkId, Talk } from './talk.js';
import { Base, homeDefaults } from './base.js';
import { migrateTown } from './townMove.js';
import { SaveSys, normalizeEquipment } from './save.js';
import { Trials, TRIALS } from './trials.js';
import { rumour } from './tavern.js';
import { Gates } from './gates.js';
import { Pet } from '../entities/pet.js';
import { NPCS as CAST } from '../data/npcs.js';
import { GATE_TIERS } from '../data/gates.js';
import { derived, skillXP, hasTrait, RANKS, grantTrait, hasPerk } from './stats.js';
import { callingDefaults } from './callings.js';
import { Kindle } from './kindle.js';
import { Land, landDefaults } from './land.js';
import { Knight, knightDefaults } from './knight.js';
import { ROOMS, Where } from './whereabouts.js';
import { doorstep, GREETING } from './doorsteps.js';
import { Seek } from './seek.js';
import { Post } from './post.js';
import { Team } from './team.js';
import { Romance } from './romance.js';
import { TEAM } from '../data/team.js';

const timers = [];
export const wait = (sec) => new Promise((r) => timers.push({ t: sec, fn: r }));
let fadeTw = null;
export function fade(to, dur = 0.5) {
  const u = G.engine.gradePass.material.uniforms.fade;
  return new Promise((r) => { fadeTw = { from: u.value, to, t: 0, dur: Math.max(0.01, dur), done: r }; });
}

const BASE_LABELS = { board: 'Build', bin: 'Ship', workbench: 'Craft', soot: 'Look' };

function closedDoorMessage(door) {
  const { flags } = G.save;
  switch (door.interact) {
    case 'bureau': return !Quests.done('q_register') && "The Bureau doors are shut. The assessor's desk is outside, at the top of the terrace stairs.";
    case 'academy': return !flags.academy_open && CH2_TEXT.academyShut;
    case 'auction': return !flags.gaunt_arrived && CH2_TEXT.auctionShut;
    case 'tower': return !flags.ch2_done && (flags.ward_broken ? 'ENCHANTER\'S TOWER. The door stands open a crack. From somewhere inside: "Not today."' : "ENCHANTER'S TOWER. The door is chalked with a ward. Whatever it says, it does not say welcome.");
  }
}

export const Game = {
  bonds: Bonds,
  focus: null, doorHint: null, warnedDoor: null, boss: null, bossActive: false, transitioning: false, busyFlow: false,
  inTrig: new Set(), bubbleT: 0, mapBannerShown: null,

  init() {
    Memory.init(); Life.init(); Supper.init(); Keeps.init(); Story2.init(); Story1.init(); Errands.init(); G.errands = Errands; Runs.init(); G.runs = Runs; Packs.init(); G.packs = Packs; Notice.init(); Rank.init(); Outings.init(); Team.init(); Romance.init(); G.teamDrive = (n, dt) => Team.drive(n, dt); // a companion who fights (systems/team.js)
    Events.on('kill', (d) => { if (d.kind === 'warden') this.onWardenDown(); });
    Events.on('pass_out', () => { if (!this.busyFlow) this.sleep(true); });
    Events.on('levelup', (lv) => {
      Audio.sfx('levelup'); const p = G.player?.pos; if (p) G.world.particles.burst('level', p.x, p.y, p.z, 40);
      G.ui?.banner('LEVEL UP', `Level ${lv} · All stats increased`);
    });
    Events.on('skillup', ({ key, lv }) => {
      Audio.sfx('skillup');
      Events.emit('toast', { text: `${key[0].toUpperCase() + key.slice(1)} reached Lv ${lv}`, kind: 'skill', skill: key });
    });
    Events.on('trait', (id) => Events.emit('system', `Trait acquired: ${id.replace(/_/g, ' ').toUpperCase()}`));
    Events.on('art_unlocked', (id) => Events.emit('system', `New Art unlocked. Set it in a slot from the Calling menu.`));
    Events.on('rank', (r) => G.ui?.banner(`RANK ${r}`, 'Your standing in the Bureau has changed'));
  },

  // ---------------- Lifecycle ----------------
  start(save, isNew, { quiet = false } = {}) {
    Bonds.putAway();
    G.save = normalizeEquipment(save); G.entities = []; this.boss = null; this.bossActive = false;
    homeDefaults(save); bondDefaults(save); callingDefaults(save); landDefaults(save); knightDefaults(save); Kindle.reset();
    Quests.reshape(); Quests.refreshBounties();
    if (!save.unlockedArts.includes('hearth_ward') && (save.home.level >= 1 || save.level >= 5)) save.unlockedArts.push('hearth_ward'); // the hearth gives it now; a save from before had it by level
    if (!isNew) migrateTown(save, getMap('town'), getMap('homestead'));
    let map = save.map || 'town', entry = null, pos = save.pos;
    if (/^home_/.test(map) && map !== Base.homeMap() && map !== Base.bedMap()) { map = Base.homeMap(); pos = null; } // saved in a room the house no longer has
    if (MAP_IDS.includes(map) && getMap(map).stage) { map = getMap(map).stage; pos = null; } // a place that is only ever seen in a staged scene
    if (G.ui?.dialogue) for (const d of [...VILLAGERS.map((v) => [villagerId(v), v]), ...Object.entries(PASSERS)]) { const [id, v] = d; G.ui.dialogue.speakers[id] = { name: v.name, look: v.look, portrait: v.portrait }; } // so scenes can give them lines
    { // A map may have grown since this save was written: shift the saved position by however far its origin moved.
      const o = getMap(map).origin || [0, 0], was = (save.origins ||= {})[map] || [0, 0];
      if (pos && (o[0] !== was[0] || o[1] !== was[1])) pos = save.pos = [pos[0] + o[0] - was[0], pos[1] + o[1] - was[1]];
      for (const id of MAP_IDS) save.origins[id] = getMap(id).origin || [0, 0];
    }
    if (isNew || !pos) { map = isNew ? 'town' : map; entry = isNew ? 'start' : 'home'; pos = null; }
    this.loadMap(map, entry, { pos, quiet });
    if (G.player) G.player.refreshLook();
    G.started = true; G.paused = false;
    this.updateMusic();
    if (!isNew) setTimeout(() => { if (G.save !== save || this.busyFlow) return; const note = Notice.morning(); if (note.length) G.ui.dialogue.play(note, () => Notice.morningSaid()); Chapters.resume(); }, 1200); // a chapter opening or a dated quest this save is still owed
  },

  loadMap(id, entry, { pos = null, quiet = false } = {}) { // quiet: no name banner (a staged scene coming back)
    // A saved position or a return portal can outlive the visit. In that case
    // land on the home's own front step, never alone inside a locked house.
    const owner = getMap(id).resident;
    if (owner && !doorstep(owner).host) { entry = id; id = 'town'; pos = null; }
    if (Base.group) Base.unmount();
    for (const e of G.entities) e.remove?.();
    G.entities = []; this.boss = null; this.bossActive = false; this.inTrig.clear(); this.focus = this.doorHint = this.warnedDoor = null;
    G.world?.dispose();
    G.letterboxFlag = null;
    Trials.reset();
    Keeps.check(); // before the room is built, so a keepsake earned since the last map is in it
    G.world = new World(id);
    // Let the return fade lift before the Crimson Rift breaks apart. A loaded save starts at the scar.
    if (entry === 'from_rift' && G.save.flags.warden_defeated) G.world.riftGate?.userData.fracture?.(G.elapsed + .55);
    G.save.map = id; if (G.save.flags) G.save.flags['seen_' + id] = true; // waypoints offer the places you have been
    if (!G.player) G.player = new Player();
    const p = G.player;
    if (id === 'homestead') Base.mount();
    const e = G.world.def.entries[entry] || Object.values(G.world.def.entries)[0];
    const [x, z] = pos ? G.world.restorePosition(pos, p.radius) : e;
    p.cancelWork();
    p.pos.set(x, 0, z); p.state = 'move'; p.stateT = 0; p.lift = 0; p.squash = 1; p.invuln = 1;
    if (e && !pos) p.faceToward(...{ down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[e[2] || 'down']);
    p.setFrame(0, p.walkRow());
    p.sync(0, true);
    G.engine.setTarget(p.pos, true);
    // Inhabitants
    const hosts = G.world.def.resident && G.world.def.waypoints;
    if (id === 'town' || ROOMS.has(id) || hosts) { // only members of this household can come home during a visit
      for (const [nid, def] of Object.entries(NPCS)) if (!hosts || hosts[nid]) G.entities.push(new NPC(nid, def));
      for (const v of VILLAGERS) {
        const key = 'v_' + villagerId(v);
        if (hosts && !hosts[key]) continue;
        const n = new NPC(key, { ...v, look: { ...v.look } }, { villager: true });
        n.setBubble(null); G.entities.push(n);
      }
      for (const t of TOWNSFOLK) {
        if ((hosts && !hosts[t.id]) || !hasSheet(t.sheet)) continue;
        const n = new NPC(t.id, { ...t, look: { sheet: t.sheet } }, { villager: true });
        n.unnamed = true; n.setBubble(null); G.entities.push(n);
      }
    }
    if (WILD.has(id) || id === 'homestead') for (const nid of Outings.peopleFor(id)) G.entities.push(new NPC(nid, NPCS[nid])); // visitors out in the land, and a friend with you (systems/outings.js)
    if (id === 'deepwood') Team.meetRhea(); // Rhea at the wild rift, till you close it together (systems/team.js)
    if (!WILD.has(id) && id !== 'town' && id !== 'homestead' && !ROOMS.has(id) && !G.world.def.indoor) { const c = Outings.companion(); if (c && TEAM[c]?.joins(G.save)) G.entities.push(new NPC(c, NPCS[c])); } // a companion comes into gates and rifts (systems/team.js)
    if (id === 'forest' && Quests.active('q_rift') && !G.save.flags.warden_defeated) {
      const s = new NPC('sable', NPCS.sable); s.alwaysVisible = true; s.villager = true; s.def = { ...NPCS.sable, at: 'rift_watch' };
      s.placeAtSchedule(true); s.forestSable = true; s.setBubble(null); G.entities.push(s);
    }
    // Monsters
    const skipMobs = id === 'rift' && G.save.flags.warden_defeated;
    if (!skipMobs) for (const sp of G.world.def.spawns) {
      if (sp.if && !sp.if(G.save)) continue; // a spawn that belongs to a state of the land (a wild rift still open, a hearth still cold)
      for (let i = 0; i < sp.n; i++) {
        let sx = sp.x, sz = sp.z;
        for (let k = 0; k < 12; k++) { const a = Math.random() * 6.28, r = Math.random() * sp.r; const tx = sp.x + Math.cos(a) * r, tz = sp.z + Math.sin(a) * r; if (!G.world.blocked(tx, tz)) { sx = tx; sz = tz; break; } }
        const e = this.spawnEnemy(sp.kind, sx, sz, sp.lvl); if (sp.tag && e) e.tag = sp.tag; // a remnant, say
      }
    }
    if (id === 'rift' && !G.save.flags.warden_defeated) this.boss = this.spawnEnemy('warden', 17, 7.6, 1);
    if (G.save.pets?.out && (!G.world.def.indoor || G.world.def.home)) G.entities.push(new Pet(G.save.pets.out)); // your pet waits outside buildings, except your own
    Supper.sync(); this.seatGuests(); // supper guests who are due sit at the table when you come in
    Romance.sync(); this.partnerHome(); // your Hearthbond, at home when she is (systems/romance.js)
    if (G.world.def.home && this.coreInHand() && !G.save.flags.core_hint) { G.save.flags.core_hint = true; setTimeout(() => Events.emit('system', CORE.hint), 900); } // once: the hearth notices what you carry
    const gd = G.world.def.guardian;
    if (gd) {
      const guard = this.spawnEnemy(gd.kind, gd.x, gd.z, gd.lvl, GATE_TIERS[G.world.def.gate].guardian);
      guard.group.scale.multiplyScalar(1.22);
      guard.radius *= 1.12;
    }
    Gates.done = null;
    for (const dm of G.world.def.dummies || []) if (!dm.district || G.world.districtOpen(dm.district)) { this.spawnEnemy('dummy', dm.x, dm.z, 1); G.world.block(dm.x, dm.z); }
    Story1.onMap(id); // the post in Garrick's yard, Wren on her log, Lio at the gate
    Errands.onMap(id); // a contract's named foe; Lio walked home
    Packs.onMap(id); // creatures standing together are given their jobs (systems/packs.js)
    Runs.onMap(id); // a run begins: embers back, the clock started (systems/runs.js)
    Time.apply(0.016); G.world.update(0.016, G.elapsed);
    G.engine.prepare();
    this.updateMusic();
    if (quiet) this.mapBannerShown = id;
    if (this.mapBannerShown !== id) {
      this.mapBannerShown = id;
      setTimeout(() => {
        const d = G.world.def;
        let lic;
        if (d.gate) lic = `Rank ${GATE_TIERS[d.gate]?.rank}`;
        else if (WILD.has(d.id)) lic = Rank.holds('E') ? 'Licence: Rank E' : 'Unlicensed';
        else if (d.id === 'rift') lic = 'No licence is issued for a rift';
        G.ui?.mapName(lic ? `${d.name} · ${lic}` : d.name);
      }, 400);
    }
    Events.emit('reach', { id: 'map:' + id }); // a quest may be waiting for you to stand here
  },

  spawnEnemy(type, x, z, lvl = 1, guardian) { const e = new Enemy(type, x, z, lvl, guardian); G.entities.push(e); return Packs.dress(e); }, // its rank letter (systems/packs.js)

  async transition(id, entry, opts = {}) {
    if (this.transitioning) return; this.transitioning = true; G.cutscene = true; Input.clear();
    await fade(1, 0.35);
    this.loadMap(id, entry, opts);
    if (id !== 'rift') SaveSys.save();
    await wait(0.12);
    await fade(0, 0.45);
    G.cutscene = false; this.transitioning = false;
  },

  updateMusic() {
    if (!G.world) return;
    const dialogue = G.ui.dialogue;
    const cue = scoreFor({ trial: Trials.active, cleared: Gates.done === G.world });
    const level = dialogue.active ? (dialogue.voice ? 0.42 : 0.72) : 1;
    Audio.music(cue, level);
    TownLife.ambience(cue, level);
  },

  // ---------------- Interaction ----------------
  checkDoor() {
    const { x, z } = G.player.pos;
    const door = G.world.doorAt(x, z);
    // Match the width of the stone step. Only pushing toward the door counts, so walking
    // past it or arriving back on the step from inside never takes you straight back in.
    const onStep = door && Math.abs(x - door.x) <= 0.8 && z <= door.z + 0.3;
    if (!onStep) this.warnedDoor = null;
    if (!door) return false;
    const shut = closedDoorMessage(door);
    this.doorHint = door;
    door.label = shut ? 'Closed' : 'Walk in';
    if (!onStep || G.player.state !== 'move' || Input.axis().z > -0.5) return false;
    // An interaction this frame can open a window before the UI sets G.paused.
    if (G.ui.dialogue.active || G.ui.panels.open || G.ui.menu.open) return false;
    if (shut) {
      if (this.warnedDoor === door) return false;
      this.warnedDoor = door;
      G.ui.dialogue.play([['narrator', shut]]);
    } else this.transition(door.enter.map, door.enter.entry);
    return true;
  },

  findFocus() {
    const p = G.player.pos, f = G.player.face; let best = null, bs = Infinity;
    const score = (dx, dz, d) => d - ((dx * f.x + dz * f.y) / (d || 1)) * 0.45;
    for (const e of G.entities) {
      if (e.kind !== 'npc' || !e.visibleNow || e.moonPick) continue;
      // Kit and Hollis are still in the scene, directly in the path of the first strikes.
      if (e.staged && G.save.ch1?.arrive === 'fight') continue;
      const dx = e.pos.x - p.x, dz = e.pos.z - p.z, d = Math.hypot(dx, dz);
      if (d < 1.6) { const s = score(dx, dz, d) - 0.3; if (s < bs) { bs = s; best = { type: 'npc', npc: e, x: e.pos.x, z: e.pos.z, y: 2.2, label: 'Talk', name: e.villager && !e.forestSable ? e.def.name : NPCS[e.id]?.name || e.def.name }; } }
    }
    for (const it of G.world.interactables) {
      if (it.harvested || it === Errands.moonPick?.flower) continue;
      const dx = it.x - p.x, dz = it.z - p.z, d = Math.hypot(dx, dz);
      if (d >= it.r) continue;
      if (it.preferFocus) return it;
      const s = score(dx, dz, d); if (s < bs) { bs = s; best = it; }
    }
    if (!best) {
      const fx = p.x + f.x * 1.1, fz = p.z + f.y * 1.1;
      if (G.world.isWater(fx, fz) && !G.world.isWater(p.x, p.z)) best = { type: 'fish', name: 'Water', label: 'Fish', x: fx, z: fz };
    }
    // Let every other interaction, including a walk-in door, keep its prompt.
    if (!best && !this.doorHint && G.player.state === 'move') {
      const root = G.world.cover?.target(p, f);
      if (root) return { type: 'debris', label: 'Clear', name: 'Brush', x: root.x, z: root.z, root };
    }
    if (best?.type === 'npc' && Bonds.held) Object.assign(best, Bonds.giftAction(best.npc));
    if (best && !best.label) best.label = this.labelFor(best);
    return best;
  },
  labelFor(it) {
    if (it.type === 'resource') return it.def.label;
    if (it.type === 'building') return it.interact === 'bureau' ? 'Assay' : it.interact === 'hospital' ? 'Treatment' : it.interact === 'inn' ? 'Stay' : it.interact === 'bathhouse' ? 'Bathe' : it.interact === 'shelter' ? 'Visit' : SHOPS[it.interact] ? 'Shop' : 'Enter';
    if (it.type === 'base') {
      if (it.kind === 'bed') { const b = G.save.home.beds[it.bed]; if (!b?.crop) return 'Plant'; const seed = Object.values(ITEMS).find((s) => s.type === 'seed' && s.crop === b.crop); return b.days >= (seed?.days || 3) ? 'Harvest' : b.watered ? 'Check' : 'Water'; }
      return BASE_LABELS[it.kind] || 'Use';
    }
    if (it.type === 'prop') return it.label || (it.kind === 'hearth' && (G.save.home.built.kitchen ? 'Cook' : 'Warm up')) || { bounty: 'Bounties', sign: 'Read', read: 'Read', ranking: 'Read', waypoint: 'Travel', rift_gate: 'Enter', portal: 'Leave', fountain: 'Drink' }[it.kind] || 'Use';
    return 'Use';
  },

  interact() {
    const it = this.focus; if (!it || G.paused || G.cutscene) return;
    Input.consume('interact');
    const ui = G.ui, s = G.save;
    switch (it.type) {
      case 'townPortal': return it.use();
      case 'npc': {
        const n = it.npc;
        if (n.rheaRift) return Team.onTrigger('rhea_meet');
        if (n.forestSable) {
          n.faceToward(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z);
          if (Quests.active('q_rift') && !Quests.objectiveDone('q_rift', 0)) return this.onTrigger('rift_gate');
          n.talking = true;
          return ui.dialogue.play([['sable', 'The rift is behind me. Go in, or go home.']], () => { n.talking = false; });
        }
        if (n.lost) { n.faceToward(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z); Voices.sayText(n, 'Sword first! Talking after!'); return; } // Wren on her log (systems/story1.js)
        if (n.unnamed) { n.faceToward(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z); Voices.say(n); return; } // a line over their head, never the dialogue box
        if (n.villager) { // not bondable yet: a conversation without hearts or gifts (TALK_SYSTEM.md)
          n.talking = true; n.faceToward(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z); ui.dialogue.speakers[n.id] = { name: n.def.name, look: n.def.look, portrait: n.def.portrait };
          Seek.met(talkId(n.id)); // they were looking for you (systems/seek.js)
          const hook = Quests.talkHook(talkId(n.id)); // quest business comes first, as with the cast
          if (hook && !hook.offer && hook.scene) return ui.dialogue.play(hook.scene, () => { hook.onDone(); Talk.noteTalk(talkId(n.id)); n.talking = false; });
          if (hook?.offer) {
            const q = Quests.def(hook.offer);
            return ui.dialogue.play([...hook.scene, { choice: [
              { label: "I'll do it.", then: q.accept || [[n.id, 'Thank you!']], fx: () => Quests.start(hook.offer) },
              { label: 'Not right now.', then: q.decline || [[n.id, 'Another time, then.']] },
            ] }], () => { Seek.met(talkId(n.id)); Talk.noteTalk(talkId(n.id)); n.talking = false; });
          }
          return Bonds.converse(n, talkId(n.id), n.id, { bond: false });
        }
        if (it.gift) return Bonds.give(n, it.gift);
        Bonds.talk(n); return;
      }
      case 'debris': {
        const world = G.world;
        return G.player.busy('chop', it, () => {
          if (world !== G.world || s !== G.save) return;
          for (const p of world.cover.clearPatch(it.root)) {
            const cleared = s.clearedBrush ||= {};
            (cleared[world.id] ||= {})[p.clearKey] = 1;
            world.particles.burst('leaf', p.x, p.y, p.z, 8);
          }
        });
      }
      case 'resource': return this.gather(it);
      case 'fish': return this.fish();
      case 'building': {
        if (it.interact === 'bureau') return ui.panels.assay();
        if (it.interact === 'shelter') return ui.panels.shelter();
        if (it.interact === 'inn') { // a paid night: wake here, well rested
          const fee = 60, no = Story1.noSleepLines(); if (no) return ui.dialogue.play(no); // an urgent beat: asked before the fee, not after
          if (s.gold < fee) return ui.dialogue.play([['narrator', `The innkeeper turns the ledger round. “A bed, a jug of hot water and breakfast: ${fee} gold.” You do not have it.`]]);
          return ui.dialogue.play([['narrator', `The innkeeper turns the ledger round. “A bed, a jug of hot water and breakfast: ${fee} gold. You will be up with the lark and feeling the better for it.”`], { choice: [
            { label: `Take a room (${fee} gold)`, fx: () => { s.gold -= fee; setTimeout(() => this.sleep(false, { at: 'inn', rested: true }), 60); } },
            { label: 'Not tonight' },
          ] }]);
        }
        if (it.interact === 'bathhouse') { // an hour in hot water: HP and RP restored; once a day you fall into company
          const fee = 30, d = derived(), today = s.time.day;
          if (s.gold < fee) return ui.dialogue.play([['narrator', `A slate by the door: baths, ${fee} gold. You do not have it.`]]);
          return ui.dialogue.play([['narrator', `A slate by the door: baths, ${fee} gold, towels on the rail.`], { choice: [
            { label: `Take a bath (${fee} gold, one hour)`, fx: () => {
              s.gold -= fee; s.time.min = Math.min(s.time.min + 60, DAY_END - 30); s.hp = d.maxHp; s.rp = d.maxRp; Audio.sfx('heal'); Events.emit('stats');
              const met = Object.keys(CAST).filter((id) => s.bonds[id]?.met);
              if (s.bathed === today || !met.length) return setTimeout(() => ui.dialogue.play([['narrator', 'An hour in hot water. You come out pink, loose in the shoulders and good for another day of it.']]), 60);
              s.bathed = today; const who = met[Math.floor(Math.random() * met.length)]; Bonds.addPts(who, 10);
              setTimeout(() => ui.dialogue.play([['narrator', `An hour in hot water. ${CAST[who].name} has the next pool, and the two of you talk about nothing in particular until the bell goes.`]]), 60);
            } },
            { label: 'Not now' },
          ] }]);
        }
        if (it.interact === 'hospital') { // the Ascendant Hospital: pay to be put right
          const d = derived(), miss = (d.maxHp - s.hp) + (d.maxRp - s.rp), fee = Math.max(10, Math.ceil(miss * 0.4));
          if (miss <= 0) return ui.dialogue.play([['narrator', 'A healer looks you over at the door and finds nothing to mend. “You\'re in good shape. Save your gold.”']]);
          if (s.gold < fee) return ui.dialogue.play([['narrator', `A healer looks you over. “I can treat that for ${fee} gold.” You do not have it.`]]);
          return ui.dialogue.play([['narrator', `A healer looks you over. “I can have you back on your feet for ${fee} gold.”`], { choice: [
            { label: `Pay ${fee} gold`, fx: () => { s.gold -= fee; s.hp = d.maxHp; s.rp = d.maxRp; Audio.sfx('heal'); Events.emit('stats'); } },
            { label: 'Not now' },
          ] }]);
        }
        const shop = SHOPS[it.interact]; if (!shop) return;
        if (it.interact === 'general' && G.story?.storeShut()) return ui.dialogue.play([['narrator', CH2_TEXT.storeShut]]);
        const h = Time.hour();
        if (h < shop.open[0] || h >= shop.open[1]) return ui.dialogue.play([['narrator', `${shop.name} is closed. Open ${shop.open[0]}:00 – ${shop.open[1]}:00.`]]);
        return ui.panels.shop(it.interact);
      }
      case 'prop': {
        if (it.kind === 'residence') {
          const { host, room, lines } = doorstep(it.owner);
          if (!host) return ui.dialogue.play(lines.map((line) => ['narrator', line]));
          return this.transition(room, 'door').then(() => {
            if (G.world.id === room) Voices.sayText(G.entities.find((n) => n.id === host), GREETING[host]);
          });
        }
        if (it.kind?.startsWith('land_')) return Land.use(it); // the land outside the town (systems/land.js)
        if (it.kind === 'knight_records') return Knight.use(it); // The Ember Knight's Name (systems/knight.js)
        if (it.kind === 'letterbox') return Post.open(); // the post (systems/post.js)
        if (it.kind === 'bounty') return ui.panels.bounty();
        if (it.kind === 'sign') return ui.dialogue.play([['narrator', typeof it.text === 'function' ? it.text(s) : it.text]]); // a sign or a look-at may read the save
        if (it.kind === 'read') return ui.dialogue.play((typeof it.lines === 'function' ? it.lines(s) : it.lines).map((l) => ['narrator', l]));
        if (it.kind === 'assay') return ui.panels.assay({ promote: false });
        if (it.kind === 'promotion') return ui.panels.assay({ promote: true });
        if (it.kind === 'bestiary') return ui.panels.bestiary();
        if (it.kind === 'appraise') return ui.panels.appraise(0);
        if (it.kind === 'ledger') return ui.panels.appraise(1);
        if (it.kind === 'salvage') return ui.panels.salvage();
        if (it.kind === 'dice') return ui.panels.dice();
        if (it.kind === 'tavern_bar') { // the barkeep: the menu, or the rumour of the day
          const later = (fn) => () => setTimeout(fn, 60), rusk = G.entities.find((e) => e.id === 'v_rusk' && e.visibleNow); // Rusk, when he is on (data/npcs.js); before that, an honesty jar
          return ui.dialogue.play([['narrator', rusk ? 'Rusk runs a cloth along the bar. “What will it be?”' : 'Nobody is behind the bar. A slate on it says: BACK AT THREE. HELP YOURSELF. PAY THE JAR.'], { choice: [
            { label: 'Food and drink', fx: later(() => ui.panels.shop('tavern')) },
            { label: 'Heard anything lately?', fx: later(() => ui.dialogue.play([['narrator', rusk ? `Rusk leans in. “${rumour()}”` : 'The slate has nothing to say about that. Rusk will, from three.']])) },
            { label: 'Nothing, thanks' },
          ] }]);
        }
        if (it.kind === 'trial') { // the gong in the ring starts a trial
          if (Trials.active) return;
          const rec = Trials.record();
          return ui.dialogue.play([['narrator', rec.best ? `The trial gong. You have cleared ${rec.best} of ${TRIALS.length} trials.` : 'The trial gong. Strike it and the ring closes until the last foe falls.'], { choice: [
            ...Trials.open().map((t) => ({ label: `${t.name}: ${t.waves.length} ${t.waves.length > 1 ? 'waves' : 'wave'}, ${Trials.purse(t)} gold`, fx: () => Trials.start(t.id) })),
            { label: 'Not now' },
          ] }]);
        }
        if (it.kind === 'project') { // a shut district gate: pay for the works and it opens for good
          const dd = G.world.def.districts[it.district];
          if (dd.shut?.(s)) return ui.dialogue.play(CH2_TEXT.leisureShut.map((l) => ['narrator', l])); // shut by order (Chapter 2)
          if (dd.rank) return ui.dialogue.play([['narrator', `${dd.name.toUpperCase()}. Sealed by order of the Bureau. The stone hums faintly under your hand.`], ['narrator', `The seal answers to registered Ascendants of Rank ${dd.rank} and above. You are Rank ${s.rank}.`]]);
          const { gold, ...mats } = dd.cost;
          const bill = [`${gold} gold`, ...Object.entries(mats).map(([k, n]) => `${n} ${ITEMS[k].name}`)].join(', ');
          const short = [...(s.gold < gold ? [`${gold - s.gold} gold`] : []), ...Object.entries(mats).filter(([k, n]) => Inv.count(k) < n).map(([k, n]) => `${n - Inv.count(k)} ${ITEMS[k].name}`)];
          const intro = [['narrator', `${dd.name.toUpperCase()}. The gate is shut and scaffolded.`], ['narrator', `A notice from the Bureau: the quarter reopens when the works are paid for. ${bill}.`]];
          if (short.length) return ui.dialogue.play([...intro, ['narrator', `You are short ${short.join(', ')}.`]]);
          return ui.dialogue.play([...intro, { choice: [
            { label: `Pay for the works (${bill})`, fx: () => {
              s.gold -= gold; Inv.removeAll(mats); (s.town ||= {})[it.district] = true; Events.emit('stats'); Events.emit('flag', { id: 'district_' + it.district }); Audio.sfx('coin'); // routines that wait on a district hear of it
              setTimeout(() => { this.transition('town', dd.entry).then(() => ui.banner(`${dd.name} opened`, 'A new part of Emberhollow is yours to walk')); }, 60);
            } },
            { label: 'Not yet' },
          ] }]);
        }
        if (it.kind === 'ranking') return ui.panels.roll(); // the roll of Ascendants (step 4f)
        if (it.kind === 'waypoint') { // fast travel to places you have already been
          const go = (id, entry) => () => { Audio.sfx('rift'); setTimeout(() => this.transition(id, entry), 60); };
          return ui.dialogue.play([['system', 'Waypoint attuned. Where to?'], { choice: [
            { label: 'Homestead', fx: go('homestead', 'home') },
            ...(s.flags.seen_forest ? [{ label: 'The Whisperwood', fx: go('forest', 'from_town') }] : []),
            ...Land.waypoints().map((w) => ({ label: w.label, fx: go(w.map, w.entry) })), // a relit hearth out in the land
            { label: 'Stay here' },
          ] }]);
        }
        if (it.kind === 'fountain') {
          if (G.story?.fountainDead()) return ui.dialogue.play(CH2_TEXT.fountainDead.map((l) => ['narrator', l])); // the cold's second morning
          if (s.flags.fountain === s.time.day) return ui.dialogue.play([['narrator', 'The water is cool and clear. You already drank today.']]);
          s.flags.fountain = s.time.day; const d = derived(); s.hp = d.maxHp; s.rp = d.maxRp; Audio.sfx('heal');
          G.world.particles.burst('heal', G.player.pos.x, G.player.pos.y, G.player.pos.z, 24, 0x9ad8ff); Events.emit('stats');
          return ui.dialogue.play([['narrator', 'You drink from the old fountain. Warmth spreads through your chest.'], ['system', 'HP and RP fully restored.']]);
        }
        if (it.kind === 'rift_gate') return this.enterRift();
        if (it.kind === 'portal') { Audio.sfx('rift'); return this.transition(...(G.world.def.exitTo || ['forest', 'from_rift'])); }
        if (it.kind === 'gate_board') return ui.panels.gateBoard();
        if (it.kind === 'blessing') return ui.panels.sanctuary();
        if (it.kind === 'study') return ui.panels.study();
        if (it.kind === 'home_bed') return this.houseMenu(); // the bed, or the bedroll in the ruin
        if (it.kind === 'chest') return ui.panels.chest(); // the Storage Chest, indoors
        if (it.kind === 'hearth') return this.hearth(); // cook, or warm your hands
        if (it.kind === 'wardrobe') return ui.menu.showWardrobe();
        if (it.kind === 'supper') return Supper.table(); // the table: serve supper
        if (it.kind === 'hatch') return Story2.hatch(); // Chapter 2: the cellar (systems/story2.js)
        if (it.kind === 'ladder') return Story2.ladder();
        if (it.kind === 'lantern') return Story2.lantern();
        if (it.kind === 'chess') return Story2.takeChess();
        if (it.kind === 'trade') { const shop = SHOPS[it.shop], h = Time.hour(); if (h < shop.open[0] || h >= shop.open[1]) return ui.dialogue.play([['narrator', `${shop.name} is closed. Open ${shop.open[0]}:00 – ${shop.open[1]}:00.`]]); return ui.panels.shop(it.shop); }
        if (it.kind === 'gate_chest') { const got = Gates.loot(it); return ui.dialogue.play([['narrator', `The chest gives up ${got.join(', ')}.`]]); }
        if (it.kind === 'gate_enter') { // an arch of the Gate Chamber
          const t = GATE_TIERS[it.gate];
          if (it.state === 'locked') return ui.dialogue.play([['narrator', `${t.name.toUpperCase()}. The arch is dark and the stone is cold. A plate at its foot reads: Rank ${t.rank} and above.`]]);
          if (it.state === 'closed') return ui.dialogue.play([['narrator', `${t.name.toUpperCase()}. You cleared this gate today and it has closed behind you. The wardens expect another by morning.`]]);
          return ui.dialogue.play([['narrator', `${t.name.toUpperCase()}. The air inside the arch moves like water. Nothing you leave in there will be waiting if you come back.`], { choice: [
            { label: 'Step through', fx: () => { Audio.sfx('rift'); setTimeout(() => this.transition(it.gate, 'enter'), 60); } },
            { label: 'Step back' },
          ] }]);
        }
        return;
      }
      case 'base': {
        if (it.kind === 'soot') return ui.dialogue.play(catLines(s, 'roof').map((l) => ['narrator', l])); // the black cat on the roof
        if (it.kind === 'bed') return Base.bedAction(it.bed);
        if (it.kind === 'board') return ui.panels.build();
        if (it.kind === 'bin') return ui.panels.ship();
        if (it.kind === 'workbench') return ui.panels.craft('craft');
        return;
      }
      default: break;
    }
  },

  gather(it) {
    const def = RESOURCE_DEFS[it.res.kind], s = G.save;
    if (def.night && !Time.isNight()) return G.ui.dialogue.play([['narrator', 'The petals are folded tight. They only open under the moon.']]);
    const cost = Math.max(0, def.rp - (hasPerk('light_load') ? 1 : 0)); // Foraging 6 (stats.js PERKS)
    if (s.rp < cost) { Events.emit('toast', { text: 'Too tired. Rest or drink a tonic to restore RP.', kind: 'warn' }); return; }
    if (!Object.keys(def.drops()).every((k) => Inv.fits(k, 1))) { Events.emit('toast', { text: 'Bag is full!', kind: 'warn' }); return; } // left where it grows, not thrown away
    G.player.busy(def.sfx, it.res, (impact) => {
      if (it.harvested || it === Errands.moonPick?.flower) return;
      s.rp = Math.max(0, s.rp - cost);
      const drops = def.drops(); { const k = Object.keys(drops)[0], more = Forge.yieldBonus(def.sfx); if (k && more) drops[k] += more; } // a hatchet or a pick from the forge (systems/forge.js)
      for (const [k, n] of Object.entries(drops)) Inv.add(k, n);
      if (hasPerk('clean_strike') && Math.random() < 1 / 3) { const k = Object.keys(drops)[0]; if (k) { Inv.add(k, 1); Events.emit('toast', { text: 'A clean strike: one more.', kind: 'item' }); } } // Foraging 3
      skillXP(def.skill, 2);
      s.resources[it.res.id] = s.time.day; G.world.setHarvested(it, true);
      const hit = impact || { x: it.res.x, y: G.world.heightAt(it.res.x, it.res.z) + 0.2, z: it.res.z };
      G.world.particles.burst(def.sfx === 'mine' ? 'hit' : 'leaf', hit.x, hit.y, hit.z, 14, def.sfx === 'mine' ? 0xd8d0c0 : def.sfx === 'chop' ? 0xc8a070 : undefined);
      G.shake = Math.max(G.shake, 0.08);
      Events.emit('gather', { id: it.res.kind });
    });
  },

  fish() {
    const s = G.save, night = Time.isNight(), angler = hasTrait('angler'), lv = s.skills.fishing.lv;
    const r = Math.random();
    if (!['minnow', 'trout', 'koi'].every((k) => Inv.fits(k, 1))) { Events.emit('toast', { text: 'Bag is full!', kind: 'warn' }); return; }
    const fish = night && r < (angler ? 0.16 : 0.08) + lv * 0.005 ? 'koi' : r < (angler ? 0.45 : 0.3) + lv * 0.01 ? 'trout' : 'minnow';
    Audio.sfx('trade_cast'); G.world.particles.burst('splash', this.focus.x, G.world.heightAt(G.player.pos.x, G.player.pos.z), this.focus.z, 10);
    G.ui.panels.startFishing({ minnow: 0.8, trout: 1.15, koi: 1.5 }[fish] * (hasPerk('steady_hand') ? 0.85 : 1), (ok) => { // Steady hand: Fishing 3
      if (ok) { Inv.add(fish, 1); skillXP('fishing', fish === 'koi' ? 8 : fish === 'trout' ? 4 : 2); Audio.sfx('trade_catch'); Events.emit('toast', { text: `Caught: ${ITEMS[fish].name}!`, kind: 'item' }); Events.emit('catch', { id: fish }); }
      else { skillXP('fishing', 1); Events.emit('toast', { text: 'It got away...', kind: 'warn' }); }
    });
  },

  enterRift() {
    const f = G.save.flags, ui = G.ui;
    if (f.warden_defeated) return ui.dialogue.play([['narrator', 'Only a faint scar hangs in the air where the rift once burned.']]);
    if (!Quests.active('q_rift')) return ui.dialogue.play([['narrator', 'A crushing pressure pours from the wound in the air. Every instinct tells you to turn back.'], ['system', 'Warning: Host is not prepared. (Advance the story first.)']]);
    if (!Quests.objectiveDone('q_rift', 0)) return this.onTrigger('rift_gate');
    ui.dialogue.play([...Runs.prep(), ['system', 'Enter the Crimson Rift? There may be no easy way back until its guardian falls.'], { choice: [
      { label: 'Step through', fx: () => { Audio.sfx('rift'); G.shake = 0.4; setTimeout(() => this.transition('rift', 'from_forest'), 60); } },
      { label: 'Not yet' },
    ] }]);
  },

  // Sets which pet walks with you (or none) and swaps the one on the map to match.
  setPet(kind) {
    const pets = (G.save.pets ||= { owned: [], out: null }); pets.out = kind;
    for (const e of G.entities.filter((q) => q.kind === 'pet')) { e.remove(); G.entities.splice(G.entities.indexOf(e), 1); }
    if (kind && (!G.world.def.indoor || G.world.def.home)) G.entities.push(new Pet(kind));
  },

  // The hearth of the house: you cook at it once the Hearth Kitchen is fitted; until then it only warms you.
  // While you carry the Warden's Core and have not decided what it is for, the fire asks first.
  hearth() {
    const s = G.save, ui = G.ui, cook = s.home.built.kitchen;
    const look = () => ui.dialogue.play([...hearthLines(s, G.world.def.tier).map((l) => ['narrator', l]), ...(cook ? [] : [['narrator', 'There is nothing to hang a pot from. The Home Board lists a Hearth Kitchen.']])]);
    const cookAt = () => ui.panels.craft('cook', `${hearthSub(s, G.world.def.tier)} Meals heal more as your Cooking skill grows.`);
    const fire = cook ? { label: 'Cook', fx: () => setTimeout(cookAt, 60) } : { label: 'Warm your hands', fx: () => setTimeout(look, 60) };
    const calling = { label: 'Sit with your Calling', fx: () => setTimeout(() => ui.menu.showCalling(true), 60) }; // change your choices here (HERO_PLAN.md §3)
    const map = { label: "Look at Bram's map", fx: () => setTimeout(() => ui.landMap.open({ travel: true }), 60) }; // pinned above the fire's side of the room; a way to travel (WORLD_PLAN.md §5)
    if (!this.coreInHand()) return ui.dialogue.play([['narrator', 'The fire settles as you sit down by it.'], { choice: [fire, calling, map, { label: 'Never mind' }] }]);
    ui.dialogue.play([['narrator', CORE.menu], { choice: [
      { label: "Take out the Warden's Core", fx: () => setTimeout(() => this.coreChoice(), 60) },
      fire, calling,
      { label: 'Never mind' },
    ] }]);
  },
  coreInHand() { const h = G.save.home; return h.level >= 1 && !h.core && Inv.count('warden_core') > 0; },
  // Lay the core in the fire (for good: the Riftsteel Blade needs it) or keep it to forge. Saved as home.core,
  // 'hearth' here or 'blade' when the blade is made (base.js), for Chapter 2 to read.
  coreChoice() {
    let laid = false;
    G.ui.dialogue.play([...(G.save.flags.bram_known ? CORE_KNOWN : CORE.intro), { choice: [
      { label: 'Lay it in the fire (it can never be forged)', then: CORE.lay, fx: () => { const h = G.save.home; Inv.remove('warden_core', 1); h.core = 'hearth'; (h.day ||= {}).core = true; laid = true; Audio.sfx('heal'); G.shake = 0.2; Events.emit('stats'); } },
      { label: 'Keep it, to forge', then: CORE.keep },
      { label: 'Not yet' },
    ] }], () => { if (laid) this.rebuild(); });
  },
  // The room built again where you stand, behind a fade: the fire shows its new colour, supper guests go home.
  // `change` is run while the screen is dark.
  async rebuild(change) {
    if (this.busyFlow) return; this.busyFlow = true; G.cutscene = true;
    await fade(1, 0.5); change?.(); const p = G.player.pos; this.loadMap(G.world.id, null, { pos: [p.x, p.z] }); SaveSys.save(); await wait(0.25); await fade(0, 0.9);
    G.cutscene = false; this.busyFlow = false;
  },
  // Supper guests who are due take their seats in the house's ground-floor room. Returns how many sat down.
  seatGuests() {
    const seats = G.world?.def.seats; if (!seats) return 0;
    const have = new Set(G.entities.filter((e) => e.seat).map((e) => e.id)); let n = 0;
    Supper.due().forEach((id, i) => {
      if (have.has(id) || !seats[i]) return;
      const g = new NPC(id, NPCS[id]), [x, z, dir] = seats[i];
      g.seat = true; g.pos.set(x, 0, z); g.facing = dir; g.sync(0, true); G.entities.push(g); n++;
    });
    return n;
  },
  // Your Hearthbond in your house, when she is home and awake (step 4g): at the table, in the first seat no guest
  // has. Placed when you come in; she does not walk about indoors.
  partnerHome() {
    const seats = G.world?.def.seats, id = Romance.partner(); if (!seats || !id || !Romance.livesWithYou(id)) return;
    if (G.entities.some((e) => e.kind === 'npc' && e.id === id)) return; // at the table already, as a supper guest
    const plan = Where.now({ id, def: NPCS[id], scheduleWaypoint: () => null }); if (!plan.inside || plan.inside !== '@home' || !plan.awake) return;
    const used = G.entities.filter((e) => e.seat).length, at = seats[Math.min(used, seats.length - 1)];
    const g = new NPC(id, NPCS[id]), [x, z, dir] = at;
    g.seat = true; g.atHome = true; g.pos.set(x, 0, z); g.facing = dir; g.sync(0, true); G.entities.push(g);
  },
  // Nine o'clock and nothing served: they get up and go. Returns how many left.
  unseatGuests() {
    const gone = G.entities.filter((e) => e.seat && !e.atHome); for (const e of gone) { e.remove(); G.entities.splice(G.entities.indexOf(e), 1); }
    return gone.length;
  },

  houseMenu() {
    const lvl = G.save.home.level;
    G.ui.dialogue.play([['narrator', lvl === 0 ? 'A bedroll in the ruins of the old homestead. It will have to do.' : 'Home. The hearth crackles softly.'], { choice: [
      { label: 'Sleep until morning', fx: () => setTimeout(() => this.sleep(false), 60) },
      { label: 'Save the game', fx: () => { const ok = SaveSys.save(); Events.emit('toast', { text: ok ? 'Game saved.' : 'Could not save.', kind: ok ? 'quest' : 'warn' }); } },
      { label: 'Never mind' },
    ] }]);
  },

  quickItem() {
    const id = G.save.quick;
    if (!id || Inv.count(id) < 1) { Events.emit('toast', { text: id ? `Out of ${ITEMS[id].name}` : 'No quick item set (Items menu)', kind: 'warn' }); Audio.sfx('ui_back'); return; }
    const u = ITEMS[id].use || {};
    if (Inv.use(id)) {
      const p = G.player.pos; Audio.sfx('heal'); G.world.particles.burst('heal', p.x, p.y, p.z, 18, u.rp && !u.hp ? 0x80b0ff : 0x80ffb0);
      if (u.hp) G.ui.damage(p.x, p.y + 1.6, p.z, u.hp, 'heal');
    }
  },

  // ---------------- Day cycle ----------------
  newDay() {
    Bonds.putAway();
    Supper.endDay(); // what last night's supper leaves for today, and who was stood up
    const s = G.save; s.time.day++; s.time.min = 6 * 60; Time.rollWeather();
    Chapters.newDay(); // the story clock: the next chapter opens if its morning has come
    const sold = Base.newDay(s.time.weather === 'rain');
    Quests.refreshBounties();
    const d = derived(); s.hp = d.maxHp; s.rp = d.maxRp; s.buff = null;
    Events.emit('newday', { sold }); return sold;
  },

  // `at` is the town entry you wake at (home unless you slept elsewhere); `rested` marks a night at the Inn. A night
  // in your own bed rests you as well as the Inn does once the house is mended; a bedroll in the ruin does not.
  async sleep(exhausted, { at = 'home', rested = false } = {}) {
    if (!exhausted) { const no = Story1.noSleepLines(); if (no) return G.ui.dialogue.play(no); } // an urgent beat is open: you cannot choose to sleep (HOOK_PLAN.md §11)
    if (this.busyFlow) return; this.busyFlow = true; G.cutscene = true; Input.clear(); G.ui?.closeAll?.();
    if (exhausted) { Events.emit('toast', { text: 'You collapse from exhaustion...', kind: 'warn' }); await wait(0.8); }
    await fade(1, 0.9);
    const home = at === 'home' && !exhausted, did = G.save.home.day || {};
    if (home && G.save.home.level >= 1) rested = true;
    const sold = this.newDay(), s = G.save; s.home.day = {};
    if (rested && home && s.home.core === 'hearth') s.restedRp = s.time.day; // the core in the fire: RP as well
    if (exhausted) { const d = derived(); s.hp = Math.round(d.maxHp * 0.6); s.rp = Math.round(d.maxRp * 0.5); s.time.min = 9 * 60; }
    if (rested) { s.rested = s.time.day; const d = derived(); s.hp = d.maxHp; s.rp = d.maxRp; }
    if (at === 'home') this.loadMap(Base.bedMap(), 'bed'); else this.loadMap('town', at); // your own bed, or wherever you paid for one
    SaveSys.save();
    await wait(0.4);
    G.ui?.banner(`Day ${s.time.day}`, `${Time.weekday()} · ${Time.season()} ${Time.dayOfSeason()} · ${{ sun: 'Clear skies', cloud: 'Overcast', rain: 'Rain' }[s.time.weather]}`);
    await fade(0, 1.1);
    G.cutscene = false; this.busyFlow = false;
    const lines = [];
    if (exhausted) lines.push(['system', 'You pushed past your limits and woke late. Sleep before 2:00 AM.']);
    if (home) Events.emit('system', hearthMorning(s.home.level, s.time.day, did, s.home.core, Chapters.current(), !!s.flags.bram_known)); // the System's morning line about the hearth
    else if (rested) lines.push(['system', 'Well rested. Maximum HP +10% and a quicker step until you sleep again.']);
    if (sold) lines.push(['system', `Shipping report: ${sold}g earned overnight.`]);
    lines.push(...Notice.morning()); // something left on your step after a fall (systems/notice.js)
    const story = Chapters.wake(); lines.push(...story.lines); // a chapter opening this morning, and any quest whose day has come
    const card = () => setTimeout(() => { if (Rank.registered() && !G.ui.dialogue.active && !G.cutscene && !G.ui.panels.open) G.ui.panels.today(); }, 500); // the Today card (systems/day.js), once the morning has said its piece
    if (lines.length) G.ui.dialogue.play(lines, () => { Notice.morningSaid(); story.then(); card(); }); else { story.then(); card(); }
  },

  async playerDown() {
    if (this.busyFlow) return; this.busyFlow = true; G.cutscene = true; Input.clear();
    if (Trials.active) { // beaten in the ring: no gold lost, no hours lost; you come round outside the stakes
      Audio.sfx('player_down'); G.hitstop = 0.25; Events.emit('toast', { text: 'You yield the trial.', kind: 'warn' });
      await wait(0.9); await fade(1, 0.6);
      const name = Trials.active.trial.name, out = G.world.def.arena.out, d = derived(); Trials.end();
      G.save.hp = Math.round(d.maxHp * 0.5); G.player.state = 'move'; G.player.pos.set(out[0], 0, out[1]); G.player.sync(0, true); Events.emit('stats');
      await wait(0.3); await fade(0, 0.6);
      G.cutscene = false; this.busyFlow = false;
      return G.ui.dialogue.play([['narrator', `The ${name} is lost. The ring attendants set you down outside the stakes.`]]);
    }
    const wasBoss = this.bossActive, inGate = !!G.world.def.gate, inRift = G.world.id === 'rift'; this.bossActive = false;
    const tell = Runs.fall(wasBoss ? 'warden' : Runs.nearest()), helped = () => { const n = Runs.helpNote(); if (n) Events.emit('system', n); }; // one thing learned about what beat you (systems/runs.js)
    Events.emit('faint', { where: G.world.id, gate: inGate, boss: wasBoss });
    Audio.sfx('player_down'); G.hitstop = 0.25;
    Events.emit('toast', { text: 'You have fallen...', kind: 'warn' });
    await wait(1.1); await fade(1, 1.0);
    const s = G.save; // a fall costs an afternoon, not gold (HOOK_PLAN.md §8)
    const d = derived(); s.hp = Math.round(d.maxHp * 0.5); s.rp = Math.round(d.maxRp * 0.5);
    s.time.min = Math.min(s.time.min + (s.works?.done?.litter ? 120 : 240), DAY_END - 60); // a litter for the Hospital (data/works.js)
    G.player.state = 'move';
    if (inGate) this.loadMap('town', 'hospital'); else this.loadMap(Base.bedMap(), 'bed'); // carried to the Hospital, or home to bed
    await wait(0.3); await fade(0, 0.9);
    G.cutscene = false; this.busyFlow = false;
    if (inGate) return G.ui.dialogue.play([['narrator', 'You come round on a cot in the Ascendant Hospital. A warden carried you out before the gate closed over you.'], ...(tell ? [['narrator', `Chalked on the slate at the foot of the cot, in a hand you know: "${tell}"`]] : []), ['system', FALL_TEXT.system]], helped);
    const rescue = s.ch1?.wrenFell ? "Lie still. Wren ran for help. She's safe too."
      : wasBoss ? 'Easy now. Sable dragged you out of the rift. She said, and I quote, "Tell the F-rank to train."'
      : inRift ? "Easy now. Sable got you out of the rift. You're home."
      : "You're home. Lie still a minute. I want to check your ribs.";
    G.ui.dialogue.play([
      ['lio', rescue],
      ...(tell ? [['lio', FALL_TEXT.tellFrom(tell)]] : []),
      ['system', FALL_TEXT.system],
    ], helped);
  },

  // ---------------- Story triggers ----------------
  onTrigger(id) {
    if (Team.onTrigger(id)) return; // meeting Rhea at the Deepwood's rift (systems/team.js)
    if (Land.onTrigger(id)) return;
    if (id === 'rift_gate') {
      if (Quests.active('q_rift') && !Quests.objectiveDone('q_rift', 0)) {
        G.ui.dialogue.play(sceneOf('sable_meet'), () => Events.emit('reach', { id: 'rift_gate' }));
      } else if (!Quests.active('q_rift') && !G.save.flags.warden_defeated) {
        Events.emit('system', 'Warning: extreme Chaos concentration ahead.');
      }
    }
    if (id === 'boss_arena' && this.boss && this.boss.state === 'dormant' && !this.boss.dead) {
      this.boss.state = 'chase'; this.boss.stateT = 0; this.bossActive = true; this.updateMusic();
      G.shake = 0.6; Audio.sfx('foe_warden_awaken');
      G.ui.banner('RIFT WARDEN', 'Guardian of the Crimson Rift', 'boss');
    }
    if (id !== 'rift_gate' && id !== 'boss_arena') Events.emit('reach', { id }); // any other named place: a quest may want you there
  },

  async onWardenDown() {
    G.save.flags.warden_defeated = true; this.bossActive = false; Audio.music(null);
    G.cutscene = true; G.hitstop = 0.35; G.shake = 1;
    G.engine.gradePass.material.uniforms.flash.value.set(1, 0.85, 0.95, 0.9);
    await wait(2.2);
    grantTrait('rift_touched');
    G.ui.dialogue.play(sceneOf('warden_defeated'), async () => {
      Events.emit('flag', { id: 'warden_defeated' });
      G.cutscene = false;
      await wait(0.5);
      if (!Inv.count('warden_core')) Inv.add('warden_core', 1); // it fell out of reach, and the arena is about to go
      this.transition('forest', 'from_rift', { quiet: true }); // Keep the map banner clear of the collapsing gate.
    });
  },

  // ---------------- Rank (Assay) ----------------
  nextRank() { const i = RANKS.indexOf(G.save.rank); return i >= 0 && i < RANKS.length - 1 ? RANKS[i + 1] : null; },
  // Once the story is past Chapter 1, each rank also waits for its chapter (story/main_story.md, "Rank and the story"):
  // D after Chapter 3, C after 4, B after 5, A after 6, S after 7. Hearth Power keeps building while it waits.
  rankWaits() { const n = this.nextRank(), ch = { D: 3, C: 4, B: 5, A: 6, S: 7 }[n]; return G.save.flags.ch2_started && ch && !G.save.flags[`ch${ch}_done`] ? ch : 0; },
  // The letter moves when the petition for it is complete (systems/rank.js); Hearth Power is the score, not the gate.
  canRankUp() { const n = this.nextRank(); return !!n && !!G.save.flags.ch1_done && !this.rankWaits() && Rank.complete(n); },
  rankUp() {
    if (!this.canRankUp()) return false;
    const n = this.nextRank(); G.save.rank = n; Audio.sfx('levelup');
    G.engine.gradePass.material.uniforms.flash.value.set(0.7, 0.85, 1, 0.8);
    Events.emit('rank', n); Events.emit('stats'); return true;
  },

  // ---------------- Tick ----------------
  update(dt, realDt) {
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= realDt; if (timers[i].t <= 0) { const t = timers.splice(i, 1)[0]; t.fn(); } }
    if (fadeTw) {
      fadeTw.t += realDt; const k = Math.min(1, fadeTw.t / fadeTw.dur);
      G.engine.gradePass.material.uniforms.fade.value = fadeTw.from + (fadeTw.to - fadeTw.from) * k;
      if (k >= 1) { const f = fadeTw; fadeTw = null; f.done(); }
    }
    const fl = G.engine.gradePass.material.uniforms.flash.value; if (fl.w > 0) fl.w = Math.max(0, fl.w - realDt * 1.6);
    if (!G.started || !G.world) return;
    Time.update(dt);
    if (!G.paused) {
      G.player.update(dt);
      for (let i = G.entities.length - 1; i >= 0; i--) {
        const e = G.entities[i]; if (!e) continue;
        if (e.update(dt) === false) { e.remove?.(); const k = G.entities.indexOf(e); if (k >= 0) G.entities.splice(k, 1); }
      }
    } else G.player.update(dt);
    // World, lighting, camera
    G.world.update(dt, G.elapsed);
    Trials.update(dt); Gates.update();
    this.updateMusic(); // dialogue, staged movement and combat can change the score while the clock is paused
    Voices.update(realDt); // barks and overheard exchanges (TALK_SYSTEM.md §10)
    Outings.update(dt); // a friend walking with you: their hour, and what they say as you go
    Notice.update(dt); // heads turning, waves, stepping aside, the town reacting together
    Rank.update(dt); // proofs filed, the stipend, the notice at the tree line (systems/rank.js)
    Team.update(); // someone newly able to fight beside you (systems/team.js)
    Romance.update(dt); // courting: a place that matters to her, walking out together (systems/romance.js)
    Seek.update(); // someone with a favour may come looking for you, once a day (systems/seek.js)
    Post.update(); // Gale-day letters into the box at your gate (systems/post.js)
    TownLife.update(dt); // birds, hens, the duck, butterflies, the hammer and the hour bell (WORLD_PLAN.md §6)
    Land.update(realDt); // the land's colour, Bram's lantern, Bram's map filling in
    Time.apply(dt);
    G.engine.setTarget(new THREE.Vector3(G.player.pos.x, G.player.pos.y, G.player.pos.z));
    SHARED.uPlayerPos.value.copy(G.player.pos);
    { // occluder fade target (player's body in drawing-buffer pixels)
      const cam = G.engine.camera, v = new THREE.Vector3(G.player.pos.x, G.player.pos.y + 0.75, G.player.pos.z);
      const dist = cam.position.distanceTo(v); v.project(cam);
      const ds = G.engine.renderer.getDrawingBufferSize(new THREE.Vector2());
      const ppu = ds.y / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * dist);
      SHARED.uPlayerScr.value.set((v.x * 0.5 + 0.5) * ds.x, (v.y * 0.5 + 0.5) * ds.y, dist, ppu * 1.15);
    }
    this.doorHint = null;
    if (this.transitioning || this.busyFlow || G.paused) { this.focus = null; return; }
    Story2.update(); // standing in a cold spot
    Story1.update(); // Chapter 1's beats that wait on a fight (systems/story1.js)
    Errands.update(); // a request that waits on a fight (systems/errands.js)
    Runs.update(dt); // the rift's veils, and embers (systems/runs.js)
    Packs.update(); // a job explained the first time it is seen
    if (!G.cutscene && G.world.def.resident && !G.ui.dialogue.active &&
        !G.entities.some((n) => n.kind === 'npc' && (n.talking || n.plan?.map === G.world.id))) {
      // Don't interrupt a conversation, or send the player out if someone
      // else in the family is still up.
      const exit = G.world.def.exits[0];
      this.transition(exit.to, exit.entry).then(() => Events.emit('system', 'You say goodbye and step outside.'));
      return;
    }
    if (!G.cutscene && this.checkDoor()) { this.focus = this.doorHint = null; return; }
    this.focus = G.cutscene ? null : this.findFocus();
    // Exits & triggers
    const p = G.player.pos;
    let atEdge = null;
    for (const ex of G.world.def.exits) if (p.x >= ex.x0 && p.x <= ex.x1 && p.z >= ex.z0 && p.z <= ex.z1) {
      if (ex.need && !ex.need(G.save)) { atEdge = ex; continue; } // a way you may not take yet (the Deepwood, to an F-rank)
      this.transition(ex.to, ex.entry); return;
    }
    if (atEdge && this.edgeWarned !== atEdge) { this.edgeWarned = atEdge; Events.emit('system', atEdge.needText); Audio.sfx('ui_back'); } else if (!atEdge) this.edgeWarned = null;
    for (const t of G.world.def.triggers) {
      const inside = Math.hypot(p.x - t.x, p.z - t.z) < t.r;
      if (inside && !this.inTrig.has(t.id)) { this.inTrig.add(t.id); if (!G.cutscene) this.onTrigger(t.id); } else if (!inside) this.inTrig.delete(t.id);
    }
    // NPC status bubbles
    this.bubbleT -= dt;
    if (this.bubbleT <= 0) {
      this.bubbleT = 0.4;
      for (const e of G.entities) if (e.kind === 'npc' && !e.villager) e.setBubble(Quests.bubbleFor(e.id) || (G.save.bonds[e.id].talked === G.save.time.day ? null : 'talk'));
      else if (e.kind === 'npc' && !e.staged && !e.forestSable && !e.unnamed) e.setBubble(Quests.bubbleFor(talkId(e.id))); // a villager with quest business
    }
  },
};
