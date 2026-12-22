// The romance road (WORLD_PLAN.md §7, step 4g; story/love_interests.md). Friend to 4 hearts; the turn at 5, where you
// say whether this is something more or family; courting from 6 to 9; the vow at 10, one romantic Hearthbond; then
// she moves in. No jealousy and no punishment: only the vow is exclusive. The words are in data/talk/hearts/.
//
// Save: bonds[id].turn ('more' | 'kin' | 'later'), turnDay, vow ('love' | 'kin'), vowDay, vowLater; and
// save.romance = { partner, vowDay, movedIn, fest, places: { id: [index…] }, keeps: { id: day }, suppers: { id: n } }.
// Every number here is a placeholder for Drew.
import { G, Events } from '../core/state.js';
import { NPCS, npcShortName } from '../data/npcs.js';
import { heartsOf, addPower } from './stats.js';
import { ROMANCE, ROMANCE_IDS, NEVER, HEART_FILES } from '../data/talk/hearts/index.js';
import { EVENTS } from '../data/talk/_events.js';
import { KEEPSAKES } from '../data/keepsakes.js';
import { FESTIVALS, dateOf, dayCountOf, festivalOn } from '../data/calendar.js';
import { passes } from './talk_schema.js';
import { heartScene } from './score.js';
import { Talk } from './talk.js';
import { Time } from './time.js';

// Flags the story reads (talk files test them as flag.*):
//   fork_nell   : you said something more at Nell's turn before Autumn 8 of Year 1; Rusk never proposes
//   nell_spoken : Autumn 8 of Year 1 came without that; Rusk asked at the Harvest Weigh and she said yes
//   fork_odessa : you said something more at Odessa's turn; Hale writes his last poem
//   hearthbond  : a romantic Hearthbond has been sworn
//   moved_in    : she has moved into your house
export const RomanceFlags = {
  forkNell() { G.save.flags.fork_nell = true; Events.emit('flag', { id: 'fork_nell' }); },
  nellSpoken() { G.save.flags.nell_spoken = true; Events.emit('flag', { id: 'nell_spoken' }); },
  forkOdessa() { G.save.flags.fork_odessa = true; Events.emit('flag', { id: 'fork_odessa' }); },
  vowed() { G.save.flags.hearthbond = true; Events.emit('flag', { id: 'hearthbond' }); },
  movedIn() { G.save.flags.moved_in = true; Events.emit('flag', { id: 'moved_in' }); },
};

const ON = new Set(ROMANCE_IDS.filter((id) => !NEVER.has(id) && NPCS[id]));
const SPOKEN = HEART_FILES.find((h) => h.id === 'nell')?.spoken || [];
const NELL_DAY = dayCountOf(1, 'Autumn', 8); // the Harvest Weigh of Year 1: Rusk enters a pie in her name
const MOVE_IN_LEVEL = 2;                    // the Timber House: a room for two
const PTS = { place: 25, fest: 60, keep: 40 }; // bond points for a place seen together, a fair kept, a keepsake
const name = (id) => NPCS[id]?.name || id;
const short = (id) => npcShortName(id) || id;
const tell = (text) => Events.emit('toast', { text, kind: 'bond' });

// Her keepsake, once given, stands at its spot in the house and is told when you look there (data/keepsakes.js).
// Not drawn yet: there is no art for these, so they are only in the look-at.
for (const id of ON) {
  const k = ROMANCE[id]?.keepsake; if (!k) continue;
  KEEPSAKES[`love_${id}`] = { name: k.name, spot: k.spot, tier: 1, earned: (s) => !!s.romance?.keeps?.[id], lines: k.look };
}

export const Romance = {
  bonds: null, // Bonds, wired by systems/bonds.js (it imports this file, not the other way round)
  on: (id) => ON.has(id),
  state() { return (G.save.romance ||= { partner: null, vowDay: null, movedIn: null, fest: null, places: {}, keeps: {}, suppers: {} }); },
  partner() { return G.save.romance?.partner || null; },
  // A potential partner from the first meeting, or your Hearthbond. The five-heart answer can still change.
  loveInterest(id) {
    const bond = G.save?.bonds?.[id];
    if (!bond || !this.on(id) || bond.vow === 'kin') return false;
    const partner = this.partner();
    return partner ? partner === id : !this.spokenFor(id);
  },
  livesWithYou(id) { const r = G.save.romance; return !!r && r.partner === id && r.movedIn != null; },
  courting(id) { const b = G.save.bonds[id]; return this.on(id) && !!b && b.turn === 'more' && heartsOf(id) >= 6 && !this.partner(); },
  close(id) { return this.courting(id) || this.partner() === id; }, // courting, or your Hearthbond: walks, supper for two, fairs
  // Nell is spoken for from the Harvest Weigh of Year 1 on, unless you said something more before it.
  spokenFor(id) { return id === 'nell' && !G.save.flags.fork_nell && (!!G.save.flags.nell_spoken || G.save.time.day >= NELL_DAY); },
  pts(id, n) { this.bonds?.addPts(id, n); },
  // Where you stand with her, for the Bonds tab: '' before the turn.
  road(id) {
    const b = G.save.bonds[id]; if (!b) return '';
    if (b.vow === 'love') return this.livesWithYou(id) ? 'your Hearthbond · lives with you' : 'your Hearthbond';
    if (b.vow === 'kin') return 'sworn kin';
    if (!this.on(id) || b.turn == null) return '';
    return b.turn === 'more' ? (this.partner() ? 'something more, once' : heartsOf(id) >= 6 ? 'courting' : 'something more') : b.turn === 'kin' ? 'family' : 'undecided';
  },

  init() {
    Events.on('newday', () => { if (G.save) this.newDay(); });
  },
  // On load and each morning.
  sync() {
    const s = G.save; this.state();
    if (!s.flags.fork_nell && !s.flags.nell_spoken && s.time.day >= NELL_DAY) RomanceFlags.nellSpoken();
  },
  newDay() {
    this.sync();
    const s = G.save, r = this.state();
    if (r.partner && r.movedIn == null && (s.home?.level || 0) >= MOVE_IN_LEVEL) {
      r.movedIn = s.time.day; RomanceFlags.movedIn();
      tell(`${name(r.partner)} has moved in. The Hearth Ward grows.`);
    }
  },

  // ---------------- The turn, at 5 hearts
  // Due when her 5-heart event has been seen, or cannot play (locked to a later chapter, or every variant waits on
  // the story), and she has not been asked. A woman whose 5-heart event is itself the turn is asked when it ends.
  dueTurn(id) {
    if (!this.on(id)) return false; const b = G.save.bonds[id];
    if (!b || b.turn != null || heartsOf(id) < 5 || !ROMANCE[id]?.turn) return false;
    const fives = (EVENTS[id] || []).filter((e) => e.hearts === 5);
    if (fives.some((e) => e.turn && !e.locked)) return false;
    if (b.events?.[5]) return true;
    // Waiting on the story (a chapter, a flag, a quest, a district), not on the hour or the weather.
    const f = Talk.facts(id), story = (w) => Object.keys(w).some((k) => /^(story|flag|quest|town)\./.test(k));
    return !fives.length || fives.every((e) => e.locked || (e.when && story(e.when) && !passes(e.when, f)));
  },
  turnScene(id) { return [...ROMANCE[id].turn, ...this.question(id)]; },
  // The question itself: something more, family, or not yet. Only family once someone else has your vow, or for
  // Nell once she is spoken for (she tells you so first).
  question(id) {
    const R = ROMANCE[id], taken = this.partner() && this.partner() !== id;
    const kin = { label: "You're dear to me. Like family.", then: R.kin, fx: () => this.setTurn(id, 'kin') };
    if (this.spokenFor(id)) return [...SPOKEN, { choice: [kin] }];
    return [{ choice: [
      ...(taken ? [] : [{ label: "I want to be more than friends.", then: R.more, fx: () => this.setTurn(id, 'more') }]),
      kin,
      { label: "I don't know yet.", then: R.later || [[id, 'Then we leave it there. For now.']], fx: () => this.setTurn(id, 'later') },
    ] }];
  },
  setTurn(id, t) {
    const b = G.save.bonds[id], was = b.turn; b.turn = t; b.turnDay = G.save.time.day;
    if (t !== 'more' || was === 'more') return;
    if (id === 'nell' && !this.spokenFor('nell')) RomanceFlags.forkNell();
    if (id === 'odessa') RomanceFlags.forkOdessa();
    tell(`${name(id)}: something more`);
  },

  // ---------------- The vow, at 10 hearts
  // Her 10-heart event ends on her vow; this is your answer. `kind` is the variant that played.
  vowQuestion(id, kind) {
    const R = ROMANCE[id], wait = [[id, R.wait || '...Then I will ask again.']];
    if (kind === 'love' && !this.partner()) return [{ choice: [
      { label: 'Swear the Hearthbond as partners.', then: R.vowed, fx: () => this.swear(id, 'love') },
      { label: 'Not yet.', then: wait, fx: () => { G.save.bonds[id].vowLater = 'love'; } }] }];
    return [{ choice: [
      { label: 'Swear to be family.', then: R.kinVowed, fx: () => this.swear(id, 'kin') },
      { label: 'Not yet.', then: wait, fx: () => { G.save.bonds[id].vowLater = 'kin'; } }] }];
  },
  swear(id, kind) {
    const s = G.save, b = s.bonds[id]; b.vow = kind; b.vowDay = s.time.day; b.vowLater = null;
    addPower(kind === 'love' ? 25 : 15);
    if (kind !== 'love') return tell(`Sworn kin: ${name(id)}`);
    const r = this.state(); r.partner = id; r.vowDay = s.time.day;
    RomanceFlags.vowed(); Events.emit('vow', { id, kind });
    tell(`Hearthbond: ${name(id)}`);
    setTimeout(() => tell((s.home?.level || 0) >= MOVE_IN_LEVEL ? `${short(id)} will move in tomorrow.` : `${short(id)} will move in once your house has room for two (the Timber House).`), 1600);
  },

  // ---------------- The talk menu: change your answer before the vow; answer a vow you put off
  menu(id, speaker, add, again) {
    if (!this.on(id)) return [];
    const b = G.save.bonds[id], R = ROMANCE[id], out = [];
    if (b.vowLater && !b.vow && b.events?.[10]) {
      const kind = b.turn === 'more' && !this.partner() && !this.spokenFor(id) ? 'love' : 'kin';
      const prompt = kind === 'love' ? 'Are you ready to be my Hearthbond?' : 'Will you swear to be my kin?';
      out.push({ label: 'About the vow…', fx: () => {
        // Rebuild the menu after the answer, so agreeing can't offer the same vow twice.
        const [{ choice }] = this.vowQuestion(id, kind);
        // A changed relationship needs the other proposal, including its setting and keepsake.
        const changed = kind !== b.vowLater && EVENTS[id].find((e) => e.vow === kind && !e.locked);
        const intro = changed ? heartScene(changed) : [[speaker, prompt]];
        add(...intro, { choice: choice.map(({ label, then, fx }) => ({
          label, fx: () => { fx(); add(...then, again()); },
        })) });
      } });
    }
    if (b.turn != null && !b.vow && heartsOf(id) >= 5) {
      const taken = this.partner() && this.partner() !== id, sub = [];
      if (b.turn !== 'more' && !taken && !this.spokenFor(id)) sub.push({ label: "I want to be more than friends.", fx: () => { this.setTurn(id, 'more'); add([speaker, R.change?.more || '...Oh. Yes. All right.'], again()); } });
      if (b.turn !== 'kin') sub.push({ label: "You're family to me.", fx: () => { this.setTurn(id, 'kin'); add([speaker, R.change?.kin || 'Family, then. That is no small thing.'], again()); } });
      if (sub.length) out.push({ label: 'About us…', fx: () => add({ choice: [...sub, { label: 'Never mind', fx: () => add(again()) }] }) });
    }
    if (this.canAskFair(id)) {
      const f = this.nextFair();
      out.push({ label: `Spend ${FESTIVALS[f.fid].name} with me?`, fx: () => add([speaker, this.askFair(id)], again()) });
    }
    return out;
  },

  // ---------------- Courting: festivals
  // The next fair held in the coming week, today included.
  nextFair() {
    const s = G.save;
    for (let d = 0; d <= 7; d++) {
      const day = s.time.day + d, t = dateOf(day), fid = Object.keys(FESTIVALS).find((k) => FESTIVALS[k].season === t.season && FESTIVALS[k].day === t.day);
      if (!fid) continue;
      const st = FESTIVALS[fid].state; if (!(st === 'kept' || st === 'quiet' || s.festivals?.[fid])) continue;
      return { fid, day, key: `${fid}@${t.year}` };
    }
    return null;
  },
  canAskFair(id) {
    if (!this.close(id) || !ROMANCE[id]?.festival) return false;
    const f = this.nextFair(), r = this.state(); return !!f && r.fest?.key !== f.key;
  },
  askFair(id) {
    const f = this.nextFair(), F = ROMANCE[id].festival, fest = FESTIVALS[f.fid].name;
    if (f.day === G.save.time.day && Time.hour() >= 18) return F.no.replaceAll('{fest}', fest); // too late in the day to keep it
    this.state().fest = { key: f.key, id, fid: f.fid, day: f.day, done: false };
    tell(`${short(id)} will keep the ${fest} with you.`);
    return F.yes.replaceAll('{fest}', fest);
  },
  // The fair itself: the first time you talk to her on the day.
  dueFair(id) {
    const f = G.save.romance?.fest; return !!f && f.id === id && !f.done && f.day === G.save.time.day && festivalOn(G.save) === f.fid;
  },
  fairScene(id) {
    const f = this.state().fest, fest = FESTIVALS[f.fid].name; f.done = true;
    return ROMANCE[id].festival.day.map(([w, t]) => [w, t.replaceAll('{fest}', fest)]);
  },
  fairDone(id) { this.pts(id, PTS.fest); tell(`You kept the ${FESTIVALS[this.state().fest.fid].name} with ${short(id)}.`); },

  // ---------------- Courting: the keepsake at 8 hearts
  dueKeep(id) { const r = this.state(); return this.close(id) && heartsOf(id) >= 8 && !!ROMANCE[id]?.keepsake && !r.keeps[id]; },
  keepScene(id) { return ROMANCE[id].keepsake.lines; },
  keepDone(id) { this.state().keeps[id] = G.save.time.day; this.pts(id, PTS.keep); Events.emit('flag', { id: `love_keep_${id}` }); }, // keeps.js checks on 'flag'

  // ---------------- Courting: supper for two. The first two evenings after "something more" have their own scenes.
  supperScene(id) {
    const S = ROMANCE[id]?.supper; if (!this.close(id) || !S?.length) return null;
    const r = this.state(), n = r.suppers[id] || 0; if (n >= S.length) return null;
    r.suppers[id] = n + 1; return S[n];
  },

  // ---------------- Courting: places that matter to her, walking out together
  update(dt) {
    if ((this.t = (this.t || 0) + dt) < 0.5) return; this.t = 0;
    const s = G.save, c = s?.company?.day === s?.time.day && s.company.id; if (!c || !this.close(c) || !G.world || G.cutscene || G.ui?.dialogue?.active || G.game?.transitioning) return;
    const P = ROMANCE[c]?.places; if (!P?.length) return;
    const here = G.world.def.id, p = G.player.pos, her = G.entities.find((e) => e.kind === 'npc' && e.id === c && e.visibleNow);
    if (!her || Math.hypot(her.pos.x - p.x, her.pos.z - p.z) > 8) return;
    if (G.entities.some((e) => e.kind === 'enemy' && !e.dead && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 12)) return; // not in a fight
    const seen = (this.state().places[c] ||= []);
    const i = P.findIndex((pl, k) => !seen.includes(k) && pl.map === here && (!pl.near || (() => { const w = G.world.def.waypoints?.[pl.near]; return w && Math.hypot(w[0] - p.x, w[1] - p.z) < 6; })()));
    if (i < 0) return;
    seen.push(i); her.talking = true;
    G.ui.dialogue.play(P[i].lines, () => { her.talking = false; this.pts(c, PTS.place); });
  },

  // ---------------- At home, once she has moved in
  // She is at home and awake: mornings until an hour after she would go out, and evenings until bed.
  homeLine(id) {
    if (!this.livesWithYou(id) || !G.world?.def.home) return null;
    const H = ROMANCE[id]?.home; if (!H) return null;
    const list = Time.hour() < 12 ? H.breakfast : H.evening; return list[(G.save.time.day + id.length) % list.length];
  },
};
