// Talk: chooses what someone says (TALK_SYSTEM.md §7–8). Every line is data in src/data/talk/; this file holds
// no dialogue. Quest hooks and heart events stay in Bonds.talk and come first; this picks everything after them.
import { G, Events } from '../core/state.js';
import { TALK, TOWN } from '../data/talk/index.js';
import { NPCS } from '../data/npcs.js';
import { Facts } from './facts.js';
import { talkSave, talkId } from './memory.js';
import { checkWhen, passes, specificity, COOLDOWN, MISSED_DAYS } from './talk_schema.js';
import { dateOf, dayCountOf, parseDate } from '../data/calendar.js';

export { talkId };

const today = () => G.save.time.day;
const fileOf = (id) => TALK[id] || { id };
const townLines = (id, group) => TOWN.filter((l) => (l.group || 'smalltalk') === group && (l.who === 'any' || l.who?.includes(id)));

// Ties are broken by day, person and how many times you've talked, so reloading a save gives the same line.
function seedFor(id) {
  const n = G.save.bonds[id]?.talkCount ?? talkSave().n[id] ?? 0;
  return today() * 7 + id.length + n;
}

// ---- Beats (§7) ----
// A clock beat has `opens` ({ flag, days }, { quest, days }, { day } or { yearly: 'Spring 14' }) and usually
// `closes` ({ days } after opening, { day } or { flag }); it happens whether you're there or not. A gated beat has
// `gate` (a `when`) and waits for you. A yearly beat (a birthday) comes round every year: its state is kept per
// year (`beatKey`). A big beat (`size: 3`) that would open on a crowded day slides (life.js `pace`).
export const beatKey = (beat) => (beat.opens?.yearly ? `${beat.id}@${dateOf(today()).year}` : beat.id);
export function beatWindow(beat) {
  if (!beat.opens) return null;
  const t = talkSave(), o = beat.opens;
  let open;
  if (o.yearly) { const [season, day] = parseDate(o.yearly); open = dayCountOf(dateOf(today()).year, season, day); }
  else if (o.day != null) open = o.day;
  else if (o.flag) {
    if (!G.save.flags[o.flag] || t.flagDay[o.flag] == null) return { open: null, close: null };
    open = t.flagDay[o.flag] + (o.days || 0);
  } else if (o.quest) {
    const d = t.flagDay['q:' + o.quest];
    if (d == null || !G.save.quests?.completed?.includes(o.quest)) return { open: null, close: null };
    open = d + (o.days || 0);
  } else open = 1 + (o.days || 0);
  open += t.slide?.[beatKey(beat)] || 0; // held back by pacing (per year, for a yearly beat)
  const c = beat.closes || {};
  let close = Infinity;
  if (c.days != null) close = open + c.days;
  else if (c.day != null) close = c.day;
  else if (c.flag && G.save.flags[c.flag]) close = Math.max(open, t.flagDay[c.flag] ?? today());
  return { open, close };
}

// 'waiting', 'open', 'told', 'missed' (window passed, not yet told), 'missed_told' or 'lapsed' (missed more than
// a week ago: old news nobody brings up). The debug overlay can force 'open' or 'missed'.
export function beatState(id, beat, f) {
  const st = talkSave().beats[id]?.[beatKey(beat)];
  if (st) return st;
  const w = beatWindow(beat);
  if (!w) return passes(beat.gate, f) ? 'open' : 'waiting';
  if (w.open == null || today() < w.open) return 'waiting';
  if (today() < w.close) return 'open';
  return today() < w.close + MISSED_DAYS ? 'missed' : 'lapsed';
}

// The beat they're in the middle of: the last one told, while its window is still open.
function currentBeat(id, f) {
  const t = talkSave(), bid = t.cur[id]; if (!bid) return null;
  const beat = fileOf(id).beats?.find((b) => b.id === bid);
  if (!beat || t.beats[id]?.[beatKey(beat)] !== 'told') return null;
  // A repair, a new relationship or a quest ending can make yesterday's advice obsolete.
  if (!passes(beat.gate, f) || !passes(beat.when, f)) return null;
  const w = beatWindow(beat);
  return !w || today() < w.close ? beat : null;
}

// ---- Lines ----
// Why a line can't play right now, or null if it can. `relax` ignores cooldowns (the last-resort pass).
function blocked(line, group, f, relax = false) {
  if (!passes(line.when, f)) return 'when';
  if (line.mood && f['npc.mood'] !== line.mood) return 'mood';
  const said = talkSave().said[line.id];
  if (line.once && said != null) return 'once';
  if (!relax && said != null && today() - said < (line.cooldown ?? COOLDOWN[group] ?? 7)) return 'cooldown';
  return null;
}

// Most specific first, then highest weight; ties broken by the seed.
function best(cands, seed, extra = () => 0) {
  if (!cands.length) return null;
  const score = (c) => [extra(c), specificity(c.line), c.line.weight ?? 1];
  const cmp = (a, b) => { const x = score(a), y = score(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };
  const sorted = [...cands].sort(cmp);
  const top = sorted.filter((c) => cmp(c, sorted[0]) === 0);
  return top[Math.abs(seed) % top.length];
}

function fromGroup(id, group, lines, f, seed, { relax = false } = {}) {
  const ok = lines.filter((l) => !blocked(l, group, f)).map((line) => ({ line, group }));
  if (ok.length || !relax) return best(ok, seed);
  // Everything is on cooldown: say the one said longest ago rather than nothing.
  const said = talkSave().said;
  const tired = lines.filter((l) => !blocked(l, group, f, true)).map((line) => ({ line, group }));
  return best(tired, seed, (c) => -(said[c.line.id] ?? -1e9));
}

function beatChoice(id, f) {
  const beats = fileOf(id).beats || [], said = talkSave().said;
  if (beats.some((b) => said[b.id] === today())) return null; // one new beat a day per person
  const t = talkSave(), bigTaken = (b) => (b.size || 1) >= 3 && t.bigBeatDay === today() && t.bigBeatId !== beatKey(b); // one big beat a day, town-wide
  // Beats with a closing window go first, soonest to close first, since they can't wait; then missed beats,
  // which lapse after a week; then open-ended gated beats, in file order.
  const open = [], missed = [], gated = [];
  for (const beat of beats) {
    const st = beatState(id, beat, f);
    if (st === 'open' && passes(beat.when, f) && !bigTaken(beat)) (beatWindow(beat) ? open : gated).push(beat);
    else if (st === 'missed' && beat.missed && passes(beat.when, f)) missed.push(beat);
  }
  const closes = (b) => beatWindow(b).close;
  open.sort((a, b) => (closes(a) < closes(b) ? -1 : closes(a) > closes(b) ? 1 : 0)); // stable; Infinity-safe
  if (open.length) return { line: open[0], group: 'beat', beat: open[0] };
  if (missed.length) return { line: { id: missed[0].id, say: missed[0].missed }, group: 'beat', beat: missed[0], missed: true };
  return gated.length ? { line: gated[0], group: 'beat', beat: gated[0] } : null;
}

// The news a reaction is about: the newest memory of a type it names that this person knows. `used` if they've
// already reacted to it.
function newsFor(id, line, f) {
  const known = f._known || {};
  const types = Object.keys(line.when || {}).filter((k) => k.startsWith('npc.knows.')).map((k) => k.slice(10));
  const entry = types.map((ty) => known[ty]?.entry).find(Boolean);
  return entry ? { entry, used: !!talkSave().reacted[id]?.[entry.id] } : null;
}

function reactChoice(id, f, seed) {
  const cands = [];
  for (const line of fileOf(id).react || []) {
    if (blocked(line, 'react', f)) continue;
    const news = newsFor(id, line, f);
    if (news && !news.used) cands.push({ line, group: 'react', entry: news.entry });
  }
  // Biggest news first, then newest.
  return best(cands, seed, (c) => c.entry.size * 1e6 + +c.entry.id.slice(1));
}

function record(id, c) {
  const t = talkSave(), d = today();
  if (c.line?.id) t.said[c.line.id] = d;
  if (c.beat) {
    (t.beats[id] ||= {})[beatKey(c.beat)] = c.missed ? 'missed_told' : 'told';
    if (!c.missed) t.cur[id] = c.beat.id;
    if (!c.missed && (c.beat.size || 1) >= 3) { t.bigBeatDay = d; t.bigBeatId = beatKey(c.beat); }
  }
  if (c.entry) (t.reacted[id] ||= {})[c.entry.id] = d;
  if (!c.missed && c.line?.more?.length) t.more[id] = { from: c.line.id, i: 0, day: d };
  const sets = c.line?.sets;
  if (sets && !G.save.flags[sets]) { G.save.flags[sets] = true; Events.emit('flag', { id: sets }); }
}

export const Talk = {
  file: fileOf,
  has: (id) => !!TALK[id],

  facts(id) {
    const f = Facts.build(id, fileOf(id));
    f['npc.beat'] = currentBeat(id, f)?.id ?? null;
    return f;
  },

  // kind: 'main' | 'small' (small talk only) | 'greet' | 'bark' | 'remark' (talk/_remarks.js) | 'about:<topic>'. Returns { line, group, beat?, entry?, missed? } or null.
  // With commit (the default) the choice is recorded: cooldowns start, beats are told, reactions are used up.
  pick(id, kind, f = this.facts(id), { commit = true } = {}) {
    const file = fileOf(id), seed = seedFor(id);
    let c = null;
    if (kind === 'main') {
      c = beatChoice(id, f)
        || reactChoice(id, f, seed)
        || fromGroup(id, 'situational', [...(file.situational || []), ...townLines(id, 'situational')], f, seed)
        || fromGroup(id, 'smalltalk', [...(file.smalltalk || []), ...townLines(id, 'smalltalk')], f, seed, { relax: true });
    } else if (kind === 'small') {
      c = fromGroup(id, 'smalltalk', [...(file.smalltalk || []), ...townLines(id, 'smalltalk')], f, seed, { relax: true });
    } else if (kind === 'greet') {
      c = fromGroup(id, 'greet', [...(file.greet || []), ...townLines(id, 'greet')], f, seed);
    } else if (kind === 'bark') {
      const beat = currentBeat(id, f);
      const extra = beat?.bark ? [{ id: beat.id + '_bark', say: beat.bark }] : [];
      c = fromGroup(id, 'barks', [...(file.barks || []), ...extra, ...townLines(id, 'barks')], f, seed, { relax: true });
    } else if (kind === 'remark') { // what is plain to see (talk/_remarks.js): each once a day, the most pressing first
      c = fromGroup(id, 'barks', townLines(id, 'barks').filter((l) => l.id.startsWith('town_remark_')), f, seed);
    } else if (kind.startsWith('about:')) {
      c = fromGroup(id, 'about', file.about?.[kind.slice(6)] || [], f, seed, { relax: true });
    }
    if (c && commit) record(id, c);
    return c;
  },

  // A choice as dialogue lines. `speaker` defaults to the person (villagers speak as their entity id).
  render(c, speaker) {
    if (!c) return [];
    if (c.line.then && !c.missed) return [...c.line.then]; // a copy: callers may edit what they're given
    return [[speaker, c.line.say]];
  },

  // Each follow-up is [the player's menu line, the NPC's reply]. Previewing never advances it.
  followUp(id, f = this.facts(id)) {
    const m = talkSave().more[id];
    const src = m && this.lookup(id, m.from);
    if (!src?.more?.[m.i]) return null;
    if (fileOf(id).beats?.includes(src)) {
      if (currentBeat(id, f) !== src) return null;
    } else if (m.day !== today() || !passes(src.when, f) || (src.mood && src.mood !== f['npc.mood'])) return null;
    return src.more[m.i];
  },
  more(id) {
    const next = this.followUp(id);
    if (!next) return null;
    talkSave().more[id].i++;
    return { line: { say: next[1] }, group: 'more' };
  },
  lookup(id, lineId) {
    const file = fileOf(id);
    for (const g of [file.beats, file.react, file.situational, file.greet, file.smalltalk, file.barks, ...Object.values(file.about || {})]) {
      const l = g?.find((x) => x.id === lineId); if (l) return l;
    }
    return null;
  },

  // "Ask about…": people (and later places) this person has something to say about right now.
  topics(id, f = this.facts(id)) {
    const file = fileOf(id), out = [];
    for (const [topic, lines] of Object.entries(file.about || {})) {
      if (lines.some((l) => !blocked(l, 'about', f, true))) out.push({ id: topic, name: file.topicNames?.[topic] || NPCS[topic]?.name || topic[0].toUpperCase() + topic.slice(1) });
    }
    return out;
  },

  // Call once per conversation, after its lines are chosen.
  noteTalk(id) {
    const t = talkSave(); t.lastTalk[id] = today(); t.n[id] = (t.n[id] || 0) + 1;
  },

  // Everything the debug overlay shows: facts, beats, and every line with why it can or can't play.
  explain(id) {
    const f = this.facts(id), file = fileOf(id), t = talkSave();
    const row = (line, group) => ({ id: line.id, say: line.say ?? '(scene)', checks: checkWhen(line.when, f), why: blocked(line, group, f) || 'ok', spec: specificity(line), weight: line.weight ?? 1, said: t.said[line.id] });
    const groups = {
      beats: (file.beats || []).map((b) => ({ id: b.id, say: b.say, state: beatState(id, b, f), window: beatWindow(b), checks: checkWhen(b.gate || b.when, f) })),
      react: (file.react || []).map((l) => { const r = row(l, 'react'), n = newsFor(id, l, f); if (r.why === 'ok' && n?.used) r.why = 'already reacted'; return r; }),
      situational: [...(file.situational || []), ...townLines(id, 'situational')].map((l) => row(l, 'situational')),
      smalltalk: [...(file.smalltalk || []), ...townLines(id, 'smalltalk')].map((l) => row(l, 'smalltalk')),
      greet: [...(file.greet || []), ...townLines(id, 'greet')].map((l) => row(l, 'greet')),
      barks: (file.barks || []).map((l) => row(l, 'barks')),
    };
    for (const [topic, lines] of Object.entries(file.about || {})) groups['about:' + topic] = lines.map((l) => row(l, 'about'));
    return {
      id, facts: f, groups, mood: f['npc.mood'], beat: f['npc.beat'], hasMore: !!this.followUp(id, f),
      next: { main: this.pick(id, 'main', f, { commit: false }), greet: this.pick(id, 'greet', f, { commit: false }), bark: this.pick(id, 'bark', f, { commit: false }) },
    };
  },
};
