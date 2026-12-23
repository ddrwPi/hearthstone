// Quest tracking: objectives update from game events; rewards; chained main story; NPC talk hooks.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { QUESTS } from '../data/story.js';
import { NPCS, VILLAGERS, villagerId } from '../data/npcs.js';
import { sceneOf } from './score.js';
import { CONTRACTS, CONTRACT_TEXT } from '../data/errands.js';
import { Inv } from './inventory.js';
import { gainXP, addPower, grantTrait } from './stats.js';
import { ITEMS } from '../data/items.js';
import { RANKS } from './stats.js';
import { BOARD_COLUMNS, BOARD_PER_COLUMN } from '../data/rank.js';

const Q = () => G.save.quests;

export const Quests = {
  def: (id) => QUESTS[id],
  // A report that waits on something besides its objectives (systems/rank.js: the petition before the hearing).
  // `ready()` gates the hand-in. `step()` gives the next action and optional checklist, `wait()` the scene
  // its taker plays if you come early.
  gates: {}, forfeit: null,
  gate(id, g) { this.gates[id] = g; },
  canReport(id) { const g = this.gates[id]; return !g || !!g.ready(); },
  reportStep(id) { return this.gates[id]?.step(); },
  reportNote(id) { // Plain text for Today, where the checklist isn't a button.
    const step = this.reportStep(id);
    return step?.checklist ? `${step.text} See Menu → Rank for the ${step.checklist}.` : step?.text ?? null;
  },
  // Put a story beat the player can act on ahead of an overnight wait or a long-term house upgrade.
  storyOrder() {
    const priority = (id) => {
      if (this.steps(id).every((step) => step.waiting)) return 2;
      return id === 'q2_kept' && !this.objectiveDone(id, 0) ? 1 : 0;
    };
    return Object.keys(Q().active).filter((id) => QUESTS[id].kind === 'main').sort((a, b) => priority(a) - priority(b));
  },
  // One reading of the quest for the tracker, Journal and morning card. A hint can
  // explain a wait without making the interaction available or revealing later steps.
  steps(id, includeDone = false) {
    const def = QUESTS[id], a = Q().active[id], rows = [];
    if (!a || !def) return rows;
    for (const [i, o] of def.objectives.entries()) {
      const done = a.done[i], waiting = !done && !this.live(id, i);
      // A gated parallel branch (Garrick's test) should stay hidden until the first conversation.
      const visible = done ? includeDone : !waiting || def.seq || def.objectives.length === 1;
      if (visible) {
        const hint = !done && o.hint?.(G.save);
        const label = hint && o.countLabel ? ' ' + o.countLabel : '';
        const count = o.count > 1 ? ` (${Math.min(a.prog[i], o.count)}/${o.count}${label})` : '';
        const target = o.type === 'talk' ? o.target : !hint && o.npc;
        const npc = !done && !waiting && target ? target : null;
        rows.push({ index: i, text: (hint || o.text) + count, done, waiting, npc });
      }
      if (def.seq && !done) break;
    }
    if (def.turnIn && this.allDone(id)) {
      const { npc, text } = def.turnIn, waiting = !this.canReport(id);
      const name = NPCS[npc]?.name || VILLAGERS.find((v) => villagerId(v) === npc)?.name || npc;
      rows.push({ index: def.objectives.length, text: text || `Talk to ${name}`, ...this.reportStep(id), waiting, npc: waiting ? null : npc });
    }
    return rows;
  },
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
  // A quest in hand whose objectives have been rewritten since the save was made starts over in its new shape;
  // one that no longer exists is dropped. Called as a save is loaded.
  reshape() {
    for (const id of Object.keys(Q().active)) {
      const def = QUESTS[id], a = Q().active[id];
      if (!def) { delete Q().active[id]; continue; }
      if (a.done.length !== def.objectives.length) Q().active[id] = { prog: def.objectives.map(() => 0), done: def.objectives.map(() => false) };
    }
  },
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
    for (const b of G.save.bounty.list) if (b.taken && !b.done && !b.failed && b.type === type && b.target === (data.kind ?? data.id)) { b.prog = (b.prog || 0) + 1; if (b.prog >= b.count) { b.done = true; Events.emit('toast', { text: `Bounty ready: ${b.text}`, kind: 'obj' }); } }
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
          : o.type === 'reach' ? o.target === 'map:' + G.world?.id
          : o.type === 'build' && o.target === 'house' ? (G.save.home?.level || 0) >= 1 : false; // already standing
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
    if (Q().tracked === id) delete Q().tracked;
    const lost = this.forfeit === id, r = lost ? {} : def.rewards || {}; if (lost) this.forfeit = null; // settled without you (systems/story1.js): no reward, and no closing scene
    if (r.gold) { G.save.gold += r.gold; Events.emit('gold', r.gold); }
    if (r.items) for (const [k, n] of Object.entries(r.items)) Inv.give(k, n);
    if (r.xp) gainXP(r.xp);
    if (r.power) addPower(r.power);
    if (r.flag) { G.save.flags[r.flag] = true; Events.emit('flag', { id: r.flag }); }
    if (r.bond) for (const [k, n] of Object.entries(r.bond)) G.game.bonds.addPts(k, n, true);
    if (r.rank) { G.save.rank = r.rank; grantTrait('rift_touched'); Events.emit('rank', r.rank); }
    Events.emit('toast', { text: `Complete: ${def.title}`, kind: 'quest' }); Audio.sfx('quest');
    Events.emit('quest_done', { id });
    Events.emit('quests');
    const after = () => { (def.next || []).forEach((n) => this.start(n)); };
    if (def.endScene && !lost) G.ui.dialogue.play(sceneOf(def.endScene), after); else after();
  },
  // Active conversations take priority over a held gift. Check without building scenes or looking for new offers.
  pendingTalk(npc) {
    const act = Q().active;
    for (const id of Object.keys(act)) {
      const def = QUESTS[id];
      // Keep public story scenes such as the assay and the hearing in town.
      // Neighbours still accept gifts, requests and deliveries at home.
      if (G.world?.def?.resident && def.kind === 'main') continue;
      if (def.turnIn?.npc === npc && this.allDone(id)) return { id, turnIn: true };
      const i = def.objectives.findIndex((o, k) => o.type === 'talk' && o.target === npc && !act[id].done[k] && this.live(id, k));
      if (i >= 0) return { id, i };
    }
    return null;
  },
  // Returns {scene, onDone} if this NPC has quest business, else null.
  talkHook(npc) {
    const pending = this.pendingTalk(npc);
    if (pending) {
      const { id, i, turnIn } = pending, def = QUESTS[id];
      if (turnIn) return this.canReport(id) ? { scene: sceneOf(def.turnIn.scene) || [], onDone: () => this.complete(id) } : { scene: this.gates[id].wait(), onDone: () => {} };
      const scene = def.objectives[i].scene;
      return { scene: scene ? sceneOf(scene) : null, onDone: () => this.mark(id, i), intro: !scene };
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
    const pending = this.pendingTalk(npc);
    if (pending) return pending.turnIn && this.canReport(pending.id) ? 'turnin' : 'quest';
    for (const [id, def] of Object.entries(QUESTS)) if (def.giver === npc && this.offerable(id)) return 'quest';
    return null;
  },
  // ---- Contracts (the Bureau Bounty Board; data/errands.js) ----
  // Each column posts two notices a day, never two of the same verb, whether or not you may take them. One notice
  // from the column above your own is open to anyone each day until you clear one: that is the week's upset, and
  // no more are open until the next week (systems/errands.js).
  refreshBounties() {
    const b = G.save.bounty, old = b.list.length && !b.list.some((x) => x.verb) && !b.list.some((x) => x.taken && !x.claimed); // posted before the board had contracts, and none in hand
    if (b.day === G.save.time.day && !old) return;
    // A hunt finished yesterday and never claimed is paid as the board is cleared: the work was done.
    let late = 0; for (const x of b.list) if (x.taken && x.done && !x.claimed && !x.failed && !x.to && G.errands) { G.errands.pay(x); late++; }
    if (late) Events.emit('system', CONTRACT_TEXT.paidLate);
    const pool = [];
    for (const r of BOARD_COLUMNS) {
      const col = CONTRACTS.filter((x) => x.rank === r).sort(() => Math.random() - 0.5), first = col[0], second = col.find((x) => x.verb !== first?.verb && x !== first);
      const third = G.save.works?.done?.board ? col.find((x) => x !== first && x !== second) : null; // a longer board (data/works.js)
      pool.push(...[first, second].filter(Boolean).slice(0, BOARD_PER_COLUMN), ...(third ? [third] : []));
    }
    b.day = G.save.time.day; b.list = pool.map((p) => ({ ...p, taken: false, done: false, prog: 0, claimed: false }));
    const above = RANKS[RANKS.indexOf(G.save.rank) + 1], week = Math.floor((G.save.time.day - 1) / 7), mine = b.list.filter((x) => x.rank === above && !x.to);
    if (mine.length && b.openWeek !== week) mine[week % mine.length].open = true; // one a week: none once this week's is cleared (systems/errands.js pay)
  },
  // A notice is yours to take if your rank reaches its column, or it is this week's open one from the column above.
  inColumn(b) { return !b.rank || RANKS.indexOf(G.save.rank) >= RANKS.indexOf(b.rank); },
  bountyOpen(b) { return this.inColumn(b) || !!b.open; },
  // Claimed at the board once it is done. A delivery is never claimed here: it goes to the person (systems/errands.js).
  claimBounty(b) {
    if (!this.bountyOpen(b) || b.failed || b.to || !b.done) return false;
    G.errands.pay(b); return true;
  },
};

Events.on('inv', () => G.save && Quests.checkHave());
Events.on('kill', (d) => Quests.onEvent('kill', d));
Events.on('build', (d) => { Quests.onEvent('build', d); Quests.checkState(); });
Events.on('reach', (d) => { Quests.onEvent('reach', d); Quests.checkState(); });
Events.on('flag', (d) => { Quests.onEvent('flag', d); Quests.checkState(); });
Events.on('rift_closed', (d) => Quests.onEvent('rift_closed', d));
Events.on('trial_clear', (d) => Quests.onEvent('trial_clear', d));
Events.on('gate_clear', (d) => Quests.onEvent('gate_clear', d));
Events.on('beat', (d) => Quests.onEvent('beat', d)); // a step only its own system can mark (systems/errands.js)
Events.on('harvest', (d) => Quests.onEvent('harvest', d));
Events.on('cook', (d) => Quests.onEvent('cook', d));
export { ITEMS };
