// Quest tracking: objectives update from game events; rewards; chained main story; NPC talk hooks.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { QUESTS, SCENES, BOUNTIES } from '../data/story.js';
import { Inv } from './inventory.js';
import { gainXP, addPower, grantTrait } from './stats.js';
import { ITEMS } from '../data/items.js';

const Q = () => G.save.quests;
// A scene may be a list of lines or (save) => list, for one that depends on how things stand.
const sceneOf = (key) => { const sc = SCENES[key]; return typeof sc === 'function' ? sc(G.save) : sc; };

export const Quests = {
  def: (id) => QUESTS[id],
  active(id) { return !!Q().active[id]; },
  done(id) { return Q().completed.includes(id); },
  start(id, silent = false) {
    if (this.active(id) || this.done(id)) return;
    const def = QUESTS[id];
    Q().active[id] = { prog: def.objectives.map(() => 0), done: def.objectives.map(() => false) };
    if (!silent) { Events.emit('toast', { text: `${def.kind === 'main' ? 'Story' : def.kind === 'favour' ? 'Favour' : 'Request'}: ${def.title}`, kind: 'quest' }); Audio.sfx('quest'); }
    Events.emit('quest_start', { id }); // the story may change the world as a quest begins (systems/story2.js)
    this.checkHave(); this.checkState(); Events.emit('quests');
  },
  // In a quest marked `seq` the objectives come one at a time: one is live only when all before it are done.
  // An objective with `ready` is held back until its test on the save passes.
  live(id, i) { const a = Q().active[id], o = QUESTS[id].objectives[i]; return !!a && (!QUESTS[id].seq || a.done.slice(0, i).every(Boolean)) && (!o.ready || !!o.ready(G.save)); },
  objectiveDone(id, i) { return Q().active[id]?.done[i]; },
  allDone(id) { const a = Q().active[id]; return !!a && a.done.every(Boolean); },
  progress(id, i) { return Q().active[id]?.prog[i] || 0; },
  mark(id, i, n = null) {
    const a = Q().active[id]; const o = QUESTS[id].objectives[i]; if (!a || a.done[i]) return;
    a.prog[i] = n ?? (a.prog[i] + 1);
    if (a.prog[i] >= (o.count || 1)) { a.done[i] = true; Audio.sfx('system'); Events.emit('toast', { text: `✓ ${o.text}`, kind: 'obj' }); Events.emit('objective', { id, i }); }
    Events.emit('quests'); this.checkState(); this.tryAutoComplete(id);
  },
  tryAutoComplete(id) { if (this.allDone(id) && !QUESTS[id].turnIn) this.complete(id); },
  onEvent(type, data) {
    for (const id of Object.keys(Q().active)) {
      const def = QUESTS[id];
      def.objectives.forEach((o, i) => {
        if (Q().active[id]?.done[i] || !this.live(id, i)) return;
        if (o.type === type && (o.target === '*' || o.target === (data.kind ?? data.id ?? data.item))) {
          // Story kill objectives only count in the right area.
          if (type === 'kill' && id === 'q_tremor' && G.world.id !== 'forest') return;
          this.mark(id, i);
        }
      });
    }
    for (const b of G.save.bounty.list) if (b.taken && !b.done && b.type === type && b.target === data.kind) { b.prog = (b.prog || 0) + 1; if (b.prog >= b.count) { b.done = true; Events.emit('toast', { text: `Bounty ready: ${b.text}`, kind: 'obj' }); } }
  },
  // Objectives that are true of the world and not a thing that happens: `home` (the house is at `level` or
  // above), `flag` (already set), `reach` (you are standing in map `map:<id>`). Looked at when a quest starts,
  // when an objective before it is done, when the house is raised and when you arrive somewhere, so one that was
  // already true is not waited for.
  checkState() {
    if (!G.save) return;
    for (const id of Object.keys(Q().active)) {
      (QUESTS[id]?.objectives || []).forEach((o, i) => {
        const a = Q().active[id]; if (!a || a.done[i] || !this.live(id, i)) return;
        const met = o.type === 'home' ? (G.save.home?.level || 0) >= o.level
          : o.type === 'flag' ? !!G.save.flags?.[o.target]
          : o.type === 'reach' ? o.target === 'map:' + G.world?.id : false;
        if (met) this.mark(id, i);
      });
    }
  },
  checkHave() {
    for (const id of Object.keys(Q().active)) {
      QUESTS[id].objectives.forEach((o, i) => {
        if (o.type !== 'have') return; const a = Q().active[id]; if (!a) return;
        const c = Math.min(o.count, Inv.count(o.target));
        if (!a.done[i]) { a.prog[i] = c; if (c >= o.count) this.mark(id, i, c); }
        else if (o.consume && c < o.count) { a.done[i] = false; a.prog[i] = c; }
      });
    }
    Events.emit('quests');
  },
  complete(id) {
    const def = QUESTS[id]; if (!this.active(id)) return;
    def.objectives.forEach((o) => { if (o.type === 'have' && o.consume) Inv.remove(o.target, o.count); });
    delete Q().active[id]; Q().completed.push(id);
    const r = def.rewards || {};
    if (r.gold) { G.save.gold += r.gold; Events.emit('gold', r.gold); }
    if (r.items) for (const [k, n] of Object.entries(r.items)) Inv.add(k, n);
    if (r.xp) gainXP(r.xp);
    if (r.power) addPower(r.power);
    if (r.flag) { G.save.flags[r.flag] = true; Events.emit('flag', { id: r.flag }); }
    if (r.bond) for (const [k, n] of Object.entries(r.bond)) G.game.bonds.addPts(k, n, true);
    if (r.rank) { G.save.rank = r.rank; grantTrait('rift_touched'); Events.emit('rank', r.rank); }
    Events.emit('toast', { text: `Complete: ${def.title}`, kind: 'quest' }); Audio.sfx('quest');
    Events.emit('quest_done', { id });
    Events.emit('quests');
    const after = () => { (def.next || []).forEach((n) => this.start(n)); };
    if (def.endScene) G.ui.dialogue.play(sceneOf(def.endScene), after); else after();
  },
  // Returns {scene, onDone} if this NPC has quest business, else null.
  talkHook(npc) {
    const act = Q().active;
    for (const id of Object.keys(act)) {
      const def = QUESTS[id];
      if (def.turnIn?.npc === npc && this.allDone(id)) return { scene: sceneOf(def.turnIn.scene) || [], onDone: () => this.complete(id) };
      const i = def.objectives.findIndex((o, k) => o.type === 'talk' && o.target === npc && !act[id].done[k] && this.live(id, k));
      if (i >= 0) return { scene: def.objectives[i].scene ? sceneOf(def.objectives[i].scene) : null, onDone: () => this.mark(id, i), intro: !def.objectives[i].scene };
    }
    for (const [id, def] of Object.entries(QUESTS)) {
      if (def.giver === npc && this.offerable(id)) return { scene: sceneOf(def.offerScene), offer: id };
    }
    return null;
  },
  // Can this quest be offered by its giver now? A favour (data/favours.js) when its `offerIf` holds; anything else
  // once the quest it `requires` is done.
  offerable(id) {
    const def = QUESTS[id]; if (!def?.giver || this.active(id) || this.done(id)) return false;
    return def.offerIf ? !!def.offerIf(G.save) : this.done(def.requires);
  },
  bubbleFor(npc) {
    const act = Q().active;
    for (const id of Object.keys(act)) {
      const def = QUESTS[id];
      if (def.turnIn?.npc === npc && this.allDone(id)) return 'turnin';
      if (def.objectives.some((o, k) => o.type === 'talk' && o.target === npc && !act[id].done[k] && this.live(id, k))) return 'quest';
    }
    for (const [id, def] of Object.entries(QUESTS)) if (def.giver === npc && this.offerable(id)) return 'quest';
    return null;
  },
  // ---- Bounties ----
  refreshBounties() {
    const b = G.save.bounty; if (b.day === G.save.time.day) return;
    const pool = [...BOUNTIES].sort(() => Math.random() - 0.5).slice(0, 3);
    b.day = G.save.time.day; b.list = pool.map((p) => ({ ...p, taken: false, done: false, prog: 0, claimed: false }));
  },
  claimBounty(b) {
    if (b.type === 'deliver') { if (Inv.count(b.target) < b.count) return false; Inv.remove(b.target, b.count); }
    else if (!b.done) return false;
    b.claimed = true; G.save.gold += b.gold; gainXP(b.xp); addPower(2);
    Events.emit('gold', b.gold); Audio.sfx('coin'); Events.emit('toast', { text: `Bounty claimed: +${b.gold}g`, kind: 'quest' });
    return true;
  },
};

Events.on('inv', () => G.save && Quests.checkHave());
Events.on('kill', (d) => Quests.onEvent('kill', d));
Events.on('build', (d) => { Quests.onEvent('build', d); Quests.checkState(); });
Events.on('reach', (d) => { Quests.onEvent('reach', d); Quests.checkState(); });
Events.on('flag', (d) => { Quests.onEvent('flag', d); Quests.checkState(); });
Events.on('trial_clear', (d) => Quests.onEvent('trial_clear', d));
export { ITEMS };
