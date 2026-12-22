// Supper at the house (HOUSE_PLAN.md §4). You ask people before six; from six they wait at the homestead gate
// and, once you are indoors, sit at the table; you serve one dish, a portion each; what plays depends on who
// came. One guest is a private evening and they notice; two or more are company and talk to each other.
// The words are in src/data/talk/_supper.js. The day's plan is save.home.supper: { day, guests, served, ... }.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { NPCS } from '../data/npcs.js';
import { ITEMS, RECIPES } from '../data/items.js';
import { SUPPER } from '../data/talk/_supper.js';
import { Inv } from './inventory.js';
import { derived, heartsOf, skillXP } from './stats.js';
import { Time } from './time.js';
import { talkSave } from './memory.js';
import { Life } from './life.js';
import { Bonds } from './bonds.js';
import { Keeps } from './keeps.js';
import { Romance } from './romance.js';

const OPEN = 18 * 60, CLOSE = 21 * 60, LAST = 24 * 60; // guests wait from six to nine; supper alone can start until midnight
const SEATS = [0, 2, 3, 4];                              // guests by house level
const HOURS = 120;                                       // how long the evening takes
const POINTS = { one: 60, each: 30 }, TASTE = { love: 20, like: 10, neutral: 0, dislike: -10 };
export const DISHES = new Set(RECIPES.cook.map((r) => r.out)); // anything a hearth cooks, made or bought
const GATE = [[0, 0], [1.3, 0.3], [-1.3, 0.4], [0.4, 1.3]];     // where each guest stands round the gate waypoint
const TIP = 'Tobin has come for supper. Serve one portion of the same dish for everyone at the table, including yourself.';

const lines = (id, slot) => SUPPER[id]?.[slot] || SUPPER.any[slot];
const say = (id, slot) => { const L = lines(id, slot); return L[G.save.time.day % L.length]; };
const cast = (scene, who) => scene.map(([w, t]) => [who[w] || w, t]);
const listNames = (ids) => { const n = ids.map((i) => NPCS[i].name); return n.length < 2 ? n[0] || '' : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`; };
const pairKey = (a, b) => [a, b].sort().join('+');

export const Supper = {
  init() {
    Events.on('hour', (h) => this.onHour(h));
    Events.on('build', (d) => { if (d?.id === 'kitchen' && G.save && !G.save.home.tobin) G.save.home.tobin = 'due'; }); // Tobin comes the first evening after
  },
  // Today's plan, if there is one; `plan` makes it.
  peek() { const p = G.save?.home?.supper; return p && p.day === G.save.time.day ? p : null; },
  plan() { return this.peek() || (G.save.home.supper = { day: G.save.time.day, guests: [], served: false }); },
  seats() { return SEATS[G.save.home.level] || 0; },
  open() { const m = G.save.time.min; return m >= OPEN && m < CLOSE; },

  // ---------------- Asking
  canAsk(id) {
    const s = G.save, p = this.peek();
    return s.home.level >= 1 && s.time.min < OPEN && heartsOf(id) >= 3 && !p?.served && !p?.guests.includes(id) && (p?.guests.length || 0) < this.seats();
  },
  // They answer in character, and can say no: a standing engagement that weekday, or a busy mood.
  ask(id) {
    const routine = SUPPER.routine[id]?.[Time.weekday()];
    if (routine) return { ok: false, line: routine[G.save.time.day % routine.length] };
    Life.ensure();
    if (talkSave().mood[id] === 'busy') return { ok: false, line: say(id, 'busy') };
    this.plan().guests.push(id);
    Events.emit('toast', { text: `${NPCS[id].name} will meet you at the Homestead gate in town at six.`, kind: 'bond' });
    return { ok: true, line: say(id, 'accept') };
  },

  // ---------------- The evening
  // Tobin's first supper: the first evening with the Hearth Kitchen fitted and a seat free, he is simply there.
  sync() {
    const h = G.save?.home; if (!h || h.tobin !== 'due' || h.level < 1 || !this.open()) return;
    const p = this.plan(); if (p.served || p.guests.includes('tobin') || p.guests.length >= this.seats()) return;
    p.guests.unshift('tobin'); p.tobin = true; Events.emit('system', TIP);
  },
  // Is this person standing at your gate (or sitting at your table) rather than where their day would have them?
  waiting(id) { const p = this.peek(); return !!p && !p.served && this.open() && p.guests.includes(id); },
  gateOffset(id) { return GATE[Math.max(0, this.peek()?.guests.indexOf(id) ?? 0) % GATE.length]; },
  due() { const p = this.peek(); return p && !p.served && this.open() ? p.guests : []; },
  onHour(h) {
    if (!G.save || !G.started) return;
    this.sync();
    const p = this.peek(); if (!p || p.served || !p.guests.length) return;
    if (h === 18) {
      const text = G.game.seatGuests() ? `${listNames(p.guests)} ${p.guests.length > 1 ? 'have' : 'has'} come in and sat down.`
        : G.world?.id === 'homestead' ? 'Head inside to welcome your supper guests.'
        : `${p.guests.length > 1 ? 'Your guests are' : NPCS[p.guests[0]].name + ' is'} waiting at the Homestead gate in town.`;
      Events.emit('toast', { text, kind: 'bond' });
    }
    if (h === 21 && G.game.unseatGuests()) Events.emit('toast', { text: SUPPER.narr.left, kind: 'warn' });
  },
  // Talking to a guest who is waiting: one line, at the gate or from their seat.
  greet(npc) {
    const id = npc.id, p = this.peek(), slot = npc.seat ? 'seated' : 'arrive', first = p?.tobin && id === 'tobin';
    const line = first ? SUPPER.tobinFirst[slot][0] : say(id, slot);
    npc.talking = true; G.ui.dialogue.play([[id, line]], () => { npc.talking = false; });
  },

  // ---------------- The table
  table() {
    const s = G.save, p = this.peek(), ui = G.ui, min = s.time.min, tell = (t) => ui.dialogue.play([['narrator', t]]);
    if (p?.served) return tell('Supper is done for today. The table has been wiped down.');
    if (min < OPEN) return tell(p?.guests.length ? `${listNames(p.guests)} will join you here at six.` : 'You can have supper here from six onwards. To invite a friend, reach three hearts with them and ask before six.');
    if (min >= LAST) return tell('It is too late to sit down to supper.');
    const here = G.entities.filter((e) => e.seat).map((e) => e.id), n = here.length + 1;
    ui.panels.pickItem(here.length ? `Supper for ${n}` : 'Supper alone', (it) => DISHES.has(it.id) && it.n >= n, (dish) => { if (dish) this.serve(dish, here); },
      n > 1 ? `One portion each: ${n} of the same dish.` : 'Choose a cooked dish. Any attack or defence bonus lasts all of tomorrow.');
  },
  // What plays, by who came. The rewards are given when it ends (`finish`), behind a fade.
  serve(dish, here) {
    const s = G.save, p = this.plan(), L = [], N = SUPPER.narr, first = p.tobin && here.includes('tobin');
    L.push(['narrator', N.set(ITEMS[dish].name, here.length + 1)]);
    for (const id of here) L.push([id, tasteLine(id, dish)]);
    if (first) L.push(...SUPPER.tobinFirst.scene);
    if (!here.length) L.push(...N.alone.map((t) => ['narrator', t]));
    else if (here.length === 1 && !first) {
      const id = here[0], hearts = heartsOf(id), scenes = lines(id, 'private'), two = Romance.supperScene(id); // supper for two, courting (systems/romance.js)
      L.push([id, say(id, 'alone')], ...(two || cast(scenes[hearts >= 7 ? 2 : hearts >= 5 ? 1 : 0], { guest: id })));
    } else if (here.length > 1) {
      const seen = (s.home.pairSeen ||= {});
      for (const [x, y] of here.length === 2 ? [[0, 1]] : here.length === 3 ? [[0, 1], [1, 2]] : [[0, 1], [2, 3]]) {
        const [a, b] = [here[x], here[y]].sort(), key = pairKey(a, b), scenes = SUPPER.pairs[key] || SUPPER.pairAny;
        // Rotate shared exchanges together so two different pairs never repeat the same lines at one meal.
        const sequence = SUPPER.pairs[key] ? key : 'pairAny';
        const next = seen[sequence] || 0;
        L.push(...cast(scenes[next % scenes.length], { a, b })); seen[sequence] = next + 1;
      }
    }
    for (const id of here) L.push(...Keeps.gift(id)); // what each brings the first time they come, and leaves (data/keepsakes.js)
    L.push(...N.close(here.length).map((t) => ['narrator', t]));
    G.ui.dialogue.play(L, () => G.game.rebuild(() => this.finish(dish, here)));
  },
  finish(dish, here) {
    const s = G.save, h = s.home, p = this.plan(), u = ITEMS[dish].use || {}, d = derived(), mult = d.bondMult;
    Inv.remove(dish, here.length + 1); p.served = true; p.dish = dish; p.came = [...here];
    if (u.hp) s.hp = Math.min(d.maxHp, s.hp + u.hp); if (u.rp) s.rp = Math.min(d.maxRp, s.rp + u.rp);
    if (here.length) { (h.day ||= {}).supper = true; skillXP('charm', 3 * here.length); Events.emit('supper', { guests: [...here], dish }); } // while they are still at the table, so they are its witnesses
    for (const id of here) {
      const pref = Bonds.pref(id, dish), taste = TASTE[pref]; ((s.bonds[id].known ||= {}))[dish] = pref;
      Bonds.addPts(id, (here.length === 1 ? POINTS.one : POINTS.each) * mult + (taste > 0 ? taste * mult : taste), true); // one sound for the whole table
      h.hosted[id] = (h.hosted[id] || 0) + 1; Events.emit('hosted', { id, first: h.hosted[id] === 1 });
    }
    if (p.tobin && here.includes('tobin')) { h.tobin = 'done'; Inv.give('turnip', 1); }
    p.fed = { atk: u.buff?.atk || 0, def: u.buff?.def || 0, rp: here.length > 0 };
    const tomorrow = [p.fed.atk && `ATK +${p.fed.atk}`, p.fed.def && `DEF +${p.fed.def}`, p.fed.rp && 'max RP +10%'].filter(Boolean);
    Events.emit('toast', { text: tomorrow.length ? `Supper bonus for tomorrow: ${tomorrow.join(', ')}` : 'Supper finished. This dish gives no bonus tomorrow.', kind: 'quest' });
    s.time.min += HOURS; Audio.sfx(here.length ? 'trade_charm' : 'heal', { volume: 0.7 }); Events.emit('stats');
  },

  // ---------------- The day after
  // At the end of the day: what supper leaves for tomorrow, and who stood at the gate for nothing.
  endDay() {
    const s = G.save, h = s.home, p = this.peek(); s.fed = null;
    if (p?.served && p.fed && (p.fed.atk || p.fed.def || p.fed.rp)) s.fed = { day: s.time.day + 1, ...p.fed };
    if (p && !p.served) { const who = p.guests.filter((g) => !(p.tobin && g === 'tobin')); if (who.length) h.stood = { day: s.time.day + 1, who }; } // Tobin was not asked: he just comes back
    h.supper = null;
  },
  // The wry line of someone you stood up, once, within a couple of days.
  takeStood(id) {
    const st = G.save.home.stood; if (!st || !st.who.includes(id) || G.save.time.day > st.day + 2) return null;
    st.who = st.who.filter((x) => x !== id); return say(id, 'stood');
  },
};

function tasteLine(id, dish) { const pref = Bonds.pref(id, dish), L = SUPPER[id]?.taste?.[pref] || SUPPER.any.taste[pref]; return L[G.save.time.day % L.length]; }
