// Relationships: daily talk, gifts with preferences, heart milestones, heart events. Bonds feed Hearth Power.
import { Forge } from './forge.js';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { NPCS, GIFT_LINES, GIFT_REPLIES } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { derived, skillXP, heartsOf, grantTrait, addPower } from './stats.js';
import { Quests } from './quests.js';
import { Errands } from './errands.js';
import { heartScene } from './score.js';
import { Inv } from './inventory.js';
import { SCENES } from '../data/story.js';
import { Talk } from './talk.js';
import { Supper } from './supper.js';
import { Outings } from './outings.js';
import { Seek } from './seek.js';
import { Team } from './team.js';
import { TEAM, ORDERS } from '../data/team.js';
import { EVENTS } from '../data/talk/_events.js';
import { passes } from './talk_schema.js';
import { Romance } from './romance.js';

const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
// A save written before somebody came to town has no bond with them. Give it one, as a new save has.
// Heart events seen are kept as `events: { 3: day, 5: day, … }`; a save from before there were four only has
// `eventDone`, which was the 3-heart scene.
export function bondDefaults(save) {
  // Someone who was a villager before they became bondable (Wren, Hollis, Pell) has been met if you have talked.
  for (const k of Object.keys(NPCS)) (save.bonds ||= {})[k] ||= { pts: 0, talked: 0, gifted: 0, met: !!save.talk?.n?.[k], eventDone: false, events: {} };
  for (const b of Object.values(save.bonds || {})) { b.events ||= {}; if (b.eventDone && !b.events[3]) b.events[3] = true; }
}
const HEARTS = (id) => [...new Set((EVENTS[id] || []).map((e) => e.hearts))];

function faceEachOther(npc) {
  npc.talking = true; npc.faceToward(G.player.pos.x - npc.pos.x, G.player.pos.z - npc.pos.z);
  G.player.faceToward(npc.pos.x - G.player.pos.x, npc.pos.z - G.player.pos.z);
}

export const Bonds = {
  // The heart event that plays the next time you talk to them, or null. Events go in heart order: the first not yet
  // seen is the only candidate. It waits while you are short of its hearts, while its slot is locked (a later
  // chapter writes it), or while none of its variants' `when` holds.
  dueEvent(id) {
    const b = G.save.bonds[id]; if (!b) return null;
    b.events ||= {}; if (b.eventDone && !b.events[3]) b.events[3] = true;
    const h = heartsOf(id); let f = null;
    const playable = (hearts) => EVENTS[id].find((e) => e.hearts === hearts && !e.locked && (!e.when || passes(e.when, f ||= Talk.facts(id)))) || null;
    // On the romance road (systems/romance.js) the vow waits for your answer at her turn, but not for a scene a later
    // chapter tells: a slot that cannot play yet is passed over to reach the vow, and plays when its chapter comes.
    const road = Romance.on(id), vowReady = () => !road || ['more', 'kin'].includes(b.turn);
    for (const hearts of HEARTS(id)) {
      if (b.events[hearts]) continue;
      if (h < hearts) return null;
      const ev = playable(hearts);
      if (ev) return hearts === 10 && !vowReady() ? null : ev;
      const waits = EVENTS[id].filter((e) => e.hearts === hearts).every((e) => e.locked || (e.when && Object.keys(e.when).some((k) => /^(story|flag|quest|town)\./.test(k)))); // on the story, not the hour
      if (!road || !waits || hearts === 10 || b.events[10] || h < 10 || !vowReady()) return null;
      return playable(10);
    }
    return null;
  },
  // For the Bonds tab: how many heart stories there are and have been seen, and what the next one waits for.
  eventStatus(id) {
    const b = G.save.bonds[id] || {}, hs = HEARTS(id), seen = hs.filter((h) => b.events?.[h] || (h === 3 && b.eventDone)).length;
    const next = hs.find((h) => !(b.events?.[h] || (h === 3 && b.eventDone)));
    const locked = next != null && EVENTS[id].filter((e) => e.hearts === next).every((e) => e.locked);
    return { total: hs.length, seen, next, locked };
  },
  addPts(id, n, silent = false) {
    const b = G.save.bonds[id]; if (!b) return;
    const before = Math.floor(b.pts / 100);
    b.pts = Math.max(0, Math.min(1000, b.pts + Math.round(n)));
    const after = Math.floor(b.pts / 100);
    if (after > before) {
      if (!silent) Audio.sfx('bond');
      Events.emit('toast', { text: `♥\uFE0E Bond with ${NPCS[id].name} deepened — ${after} hearts`, kind: 'bond' });
      Events.emit('system', `A bond deepens. Hearth Resonance rises.`);
      if (after >= 5) grantTrait('beloved');
    }
    Events.emit('stats');
  },
  talk(npc) {
    const id = npc.id, def = NPCS[id], b = G.save.bonds[id], ui = G.ui;
    faceEachOther(npc);
    const end = () => { npc.talking = false; };
    const firstMeet = !b.met; b.met = true;
    Seek.met(id); // they were looking for you: whatever they wanted is said now (systems/seek.js)
    const hook = Quests.talkHook(id);
    if (hook) {
      if (hook.offer) {
        const q = Quests.def(hook.offer); // a request may have its own yes and no (data/errands.js)
        ui.dialogue.play([...hook.scene, { choice: [{ label: 'I\'ll do it.', then: q.accept || [[id, 'Thank you!']], fx: () => Quests.start(hook.offer) }, { label: 'Not right now.', then: q.decline || [[id, 'Oh. Maybe later, then.']] }] }], () => { end(); });
        return;
      }
      const scene = hook.scene || [[id, `Oh — you must be {name}, the new arrival. I'm ${def.name}, ${def.title.toLowerCase()}. Welcome to Emberhollow.`], ...Talk.render(Talk.pick(id, 'small'), id)];
      ui.dialogue.play(scene, () => { hook.onDone(); this.dailyTalk(id, true); Talk.noteTalk(id); end(); });
      return;
    }
    if (Supper.waiting(id)) return Supper.greet(npc); // at your gate or your table: a word, and supper is the conversation
    const over = G.story?.talkOver?.(id); // the story has something else for them to say today (systems/story2.js)
    if (over) { this.dailyTalk(id); Talk.noteTalk(id); ui.dialogue.play(over, end); return; }
    Romance.sync();
    if (Romance.dueTurn(id)) { this.dailyTalk(id); Talk.noteTalk(id); ui.dialogue.play(Romance.turnScene(id), end); return; } // the turn, at 5 hearts (systems/romance.js)
    const ev = this.dueEvent(id);
    if (ev) {
      b.events[ev.hearts] = G.save.time.day; b.eventDone = true; Talk.noteTalk(id);
      const ask = ev.vow ? Romance.vowQuestion(id, ev.vow) : ev.turn && Romance.on(id) && b.turn == null ? Romance.question(id) : []; // her vow, or her turn, is answered when it ends
      ui.dialogue.play([...heartScene(ev), ...ask], () => {
        const r = ev.reward || {};
        if (r.item) Inv.give(r.item, 1); if (r.items) for (const [k, n] of Object.entries(r.items)) Inv.give(k, n);
        if (r.gold) { G.save.gold += r.gold; Events.emit('gold', r.gold); }
        if (r.power) addPower(r.power);
        Events.emit('toast', { text: `Heart event: ${def.name}`, kind: 'bond' }); Events.emit('heart_event', { npc: id, hearts: ev.hearts, id: ev.id });
        end();
      });
      return;
    }
    if (Romance.dueFair(id)) { this.dailyTalk(id); Talk.noteTalk(id); ui.dialogue.play(Romance.fairScene(id), () => { Romance.fairDone(id); end(); }); return; } // the fair you asked her to keep with you
    if (Romance.dueKeep(id)) { this.dailyTalk(id); Talk.noteTalk(id); ui.dialogue.play(Romance.keepScene(id), () => { Romance.keepDone(id); end(); }); return; } // something of hers, for your house
    this.converse(npc, id, id, { firstMeet });
  },
  // A conversation through the talk system (TALK_SYSTEM.md §10): a greeting if something stands out, one main
  // line, then the menu. Talking again the same day gives a short line instead, when they have one. `speaker` is
  // who the dialogue box shows (villagers speak as their entity id); `bond` is false for people without hearts.
  converse(npc, id, speaker = id, { firstMeet = false, bond = true } = {}) {
    const f = Talk.facts(id), lines = [];
    if (firstMeet) f['npc.met'] = false; // Bonds.talk marks them met before we get here
    const greet = Talk.pick(id, 'greet', f);
    if (greet) lines.push(...Talk.render(greet, speaker));
    const out = bond && Outings.noteTalk(id); // found out on a visit (systems/outings.js)
    const home = bond && Romance.homeLine(id); // your Hearthbond, at home: breakfast or the evening (systems/romance.js)
    if (home) lines.push([speaker, home]);
    else if (out) lines.push([speaker, out]);
    else if (!greet || !f['npc.saidToday']) {
      const said = Talk.render(Talk.pick(id, 'main', f), speaker);
      if (bond && firstMeet && !greet && said.length === 1) lines.push([speaker, `I'm ${NPCS[id].name}.`]);
      lines.push(...said);
    }
    if (!lines.length) lines.push([speaker, '…']);
    const stood = bond && Supper.takeStood(id); if (stood) lines.unshift([speaker, stood]); // you asked them to supper and were not there
    const gr = bond && Team.grumble(id); if (gr) lines.unshift([speaker, gr]); // carried home after a fall (systems/team.js)
    if (bond) { const b = G.save.bonds[id]; b.talkCount = (b.talkCount || 0) + 1; this.dailyTalk(id); }
    Talk.noteTalk(id);
    G.ui.dialogue.play([...lines, this.menu(npc, id, speaker, bond)], () => { npc.talking = false; });
  },
  // The conversation menu. Choices add their lines to the open dialogue, then offer the menu again.
  menu(npc, id = npc.id, speaker = id, bond = true) {
    const d = G.ui.dialogue, add = (...L) => d.lines.splice(d.i, 0, ...L), again = () => this.menu(npc, id, speaker, bond);
    const choices = [];
    const facts = Talk.facts(id), next = Talk.followUp(id, facts);
    if (next) choices.push({ label: next[0], fx: () => add(...Talk.render(Talk.more(id), speaker), again()) });
    const topics = Talk.topics(id, facts);
    if (topics.length) choices.push({ label: 'Ask about…', fx: () => add({ choice: [
      ...topics.map((t) => ({ label: t.name, fx: () => add(...Talk.render(Talk.pick(id, 'about:' + t.id), speaker), again()) })),
      { label: 'Never mind', fx: () => add(again()) },
    ] }) });
    const sells = Outings.sells(id); // Hollis at the burners' camp
    if (sells) choices.push({ label: `Buy ${sells.n} ${ITEMS[sells.item]?.name || sells.item} (${sells.gold}g)`, fx: () => add([speaker, Outings.buy(id)], again()) });
    if (bond && Outings.companion() === id && TEAM[id] && Team.joined(id)) choices.push({ label: 'Orders…', fx: () => add({ choice: [ // in a fight (data/team.js ORDERS)
      ...Object.entries(ORDERS).map(([k, o]) => ({ label: `${Team.orders(id) === k ? '• ' : ''}${o.label}: ${o.desc}`, fx: () => add([speaker, Team.setOrders(id, k)], again()) })),
      { label: 'Never mind', fx: () => add(again()) }] }) });
    if (bond && Outings.companion() === id) choices.push({ label: "That's all for today", fx: () => { const stay = Outings.stays(id); add(...(stay ? [[speaker, stay], again()] : [[speaker, Outings.dismiss()]])); } }); // someone the story walks beside you says why not, and stays
    else if (bond && Outings.canAsk(id)) choices.push({ label: TEAM[id] && Team.joined(id) ? 'Come out with me?' : 'Walk out with me?', fx: () => add([speaker, Outings.ask(id)], again()) });
    if (bond) choices.push(...Romance.menu(id, speaker, add, again)); // about us; a vow put off; a fair to keep together
    if (bond && Supper.canAsk(id)) choices.push({ label: 'Come to supper tonight?', fx: () => add([speaker, Supper.ask(id).line], again()) });
    choices.push({ label: 'Goodbye' });
    return { choice: choices };
  },
  dailyTalk(id, silent = false) {
    const b = G.save.bonds[id]; if (b.talked === G.save.time.day) return;
    b.talked = G.save.time.day; skillXP('charm', 2); this.addPts(id, 15 * derived().bondMult, true);
    if (!silent) Audio.sfx('trade_charm', { volume: 0.35 });
  },
  // Holding reserves no stock. Using, selling or delivering the last one empties your hand.
  held: null,
  canHold(id) { return !!ITEMS[id] && ITEMS[id].type !== 'key' && Inv.count(id) > 0 && !Forge.lastBlade(id); },
  hold(id) {
    if (!this.canHold(id)) return false;
    this.held = id;
    return true;
  },
  putAway() { this.held = null; },
  // The prompt and the handoff must agree, including when a quest or delivery just became ready.
  giftAction(npc) {
    const item = this.held, id = npc.id, b = G.save.bonds[id];
    if (!item || !b || npc.villager || npc.unnamed || npc.lost || npc.rheaRift || npc.forestSable || npc.moonPick || npc.staged) return null;
    const pending = Quests.pendingTalk(id);
    if (pending && (!pending.turnIn || Quests.canReport(pending.id))) return { note: 'Quest first' };
    if (Supper.waiting(id)) return { note: 'Waiting for supper' };
    if (Errands.deliveryFor(id)) return { note: 'Delivery first' };
    if (b.gifted === G.save.time.day) return { note: 'Gift given today' };
    const taste = b.known?.[item];
    return { label: 'Give', gift: item, taste };
  },
  // What this person makes of an item: 'love' | 'like' | 'neutral' | 'dislike'. Gifts and supper dishes both ask.
  pref(id, itemId) {
    const def = NPCS[id], tags = ITEMS[itemId].tags || [];
    return def.loves.includes(itemId) || tags.some((t) => def.loves.includes(t)) ? 'love' : def.likes.includes(itemId) || tags.some((t) => def.likes.includes(t)) ? 'like' : def.dislikes.includes(itemId) ? 'dislike' : 'neutral';
  },
  give(npc, itemId) {
    if (!itemId || this.giftAction(npc)?.gift !== itemId || !this.canHold(itemId)) return false;
    const id = npc.id, b = G.save.bonds[id];
    const pref = this.pref(id, itemId);
    const pts = { love: 80, like: 40, neutral: 15, dislike: -30 }[pref] * (pref === 'dislike' ? 1 : derived().bondMult);
    if (Inv.remove(itemId, 1) !== 1) return false;
    this.putAway();
    faceEachOther(npc);
    b.met = true; b.gifted = G.save.time.day; skillXP('charm', 3); Audio.sfx('trade_charm', { volume: 0.5 });
    b.known = b.known || {}; b.known[itemId] = pref;
    Events.emit('gift', { npc: id, item: itemId, pref });
    this.addPts(id, pts); // Show the new hearts alongside their reply.
    G.ui.dialogue.play([[id, pick(GIFT_REPLIES[id]?.[pref] ?? GIFT_LINES[pref], G.save.time.day)]], () => { npc.talking = false; });
    if (pref === 'love') G.world.particles.burst('heal', npc.pos.x, npc.pos.y + 0.8, npc.pos.z, 20, 0xff80a0);
    return true;
  },
};

Events.on('inv', () => { if (Bonds.held && !Bonds.canHold(Bonds.held)) Bonds.putAway(); });

Romance.bonds = Bonds; // points for walking out, fairs and keepsakes (systems/romance.js)

export { SCENES };
