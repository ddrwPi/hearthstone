// Checks every talk file (src/data/talk/) before it ships: run `npm run lint:talk` (or `node tools/talk_lint.mjs`).
// Fails on unknown facts, bad values, duplicate ids, flags nothing sets, exchanges whose speakers never meet,
// and lines that give away a mystery before its chapter. Then prints a coverage report. Spec: TALK_SYSTEM.md §14.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TALK, EXCHANGES, TOWN } from '../src/data/talk/index.js';
import { FESTIVALS, parseDate } from '../src/data/calendar.js';
import { EVENTS } from '../src/data/talk/_events.js';
import { NPCS, VILLAGERS, villagerId } from '../src/data/npcs.js';
import { QUESTS } from '../src/data/story.js';
import { NEWS_TYPES } from '../src/systems/memory.js';
import { SUPPER } from '../src/data/talk/_supper.js';
import { HEART_FILES, NEVER, ROMANCE } from '../src/data/talk/hearts/index.js';
import { COMPANY_LINES } from '../src/data/outings.js';
import { getMap } from '../src/world/maps.js';
import { KEEPSAKES, SPOTS, CASE_EMPTY, KEEP_TOAST } from '../src/data/keepsakes.js';
import { STYLES, DEFAULT_STYLE, styleOf } from '../src/data/rooms.js';
import { ITEMS } from '../src/data/items.js';
import {
  factDef, parseCond, passes, FUTURE_FLAGS, REVEALS, LINE_FIELDS, BEAT_FIELDS, EXCHANGE_FIELDS, FILE_FIELDS,
  LINE_GROUPS, MOODS, WEEKDAYS, arcOf,
} from '../src/systems/talk_schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [], warnings = [], notes = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---- What the game knows about ----
const people = new Set(Object.keys(TALK));
const waypointsUsed = new Set();
const schedules = {}, walkers = {}; // walkers: id -> { week, villager, allWeather, hideUntilFlag }
for (const [id, d] of Object.entries(NPCS)) { schedules[id] = d.schedule.filter(Array.isArray); walkers[id] = d; }
for (const v of VILLAGERS) { schedules[villagerId(v)] = v.schedule || [[0, v.at]]; walkers[villagerId(v)] = { ...v, villager: true }; }
// A weekday or festival entry is a schedule ([hour, spot] pairs), or { when, at }, or a list of those (life.js).
const routineAlts = (e) => (Array.isArray(e) && Array.isArray(e[0]) ? [{ at: e }] : Array.isArray(e) ? e : [e]);
for (const d of [...Object.values(NPCS), ...VILLAGERS]) for (const e of [...Object.values(d.week || {}), ...Object.values(d.fest || {})]) for (const a of routineAlts(e)) for (const [, w] of a.at || []) waypointsUsed.add(w); // weekday and festival schedules
for (const s of Object.values(schedules)) for (const [, w] of s) waypointsUsed.add(w);
// Where someone stands at an hour on a weekday, as npc.js does: that day's `week` schedule if they have one. The
// story's own moves (story2.js spotFor) and a supper invitation are left out: they are one-off days.
const spotAt = (id, h, day) => { const wk = walkers[id]?.week?.[day], s = (wk && routineAlts(wk).find((a) => !a.when)?.at) || schedules[id]; if (!s) return null; let w = s[0][1]; for (const [hr, x] of s) if (h % 24 >= hr) w = x; return w; };
// Out and about, as npc.js shouldBeVisible: townsfolk from 06:00 to 22:00, Sable at her gate from 16:00 to 23:00;
// villagers go indoors in the rain unless they're `allWeather`.
const outAt = (id, h, weather) => (id === 'sable' ? h >= 16 && h < 23 : h >= 6 && h < 22) && !(weather === 'rain' && (walkers[id]?.villager || walkers[id]?.rainIndoors) && !walkers[id].allWeather);
// People kept away until a flag is set (`hideUntilFlag`), and what in a `when` makes sure it has been: the flag
// itself, or one the story only sets later (story.js and story2.js: the coach comes before the Academy, the
// Guildmaster, the cold and the cracked ward; the chapter's end comes after all of them).
const LATER_CH2 = ['coach_arrived', 'reassayed', 'academy_open', 'gaunt_arrived', 'cold_began', 'ward_broken', 'ch2_done'];
const ARRIVES = {
  ch1_done: { ch: 2, flags: ['ch1_done', ...LATER_CH2, 'bram_known', 'lantern_returned'], quests: ['q2_word', 'q2_kept', 'q2_coach', 'q2_lessons', 'q2_price', 'q2_cold', 'q2_grate'] },
  coach_arrived: { ch: 3, flags: LATER_CH2, quests: ['q2_lessons', 'q2_price', 'q2_cold', 'q2_grate'] },
  gaunt_arrived: { ch: 3, flags: ['gaunt_arrived', 'ch2_done'], quests: ['q2_price'] },
  ward_broken: { ch: 3, flags: ['ward_broken', 'ch2_done'], quests: ['q2_grate'] },
};
function arrivedBy(when, flag) {
  const a = ARRIVES[flag]; if (!a) return when?.[`flag.${flag}`] === true;
  if (gateChapter(when) >= a.ch) return true;
  if (a.flags.some((f) => when?.[`flag.${f}`] === true)) return true;
  return a.quests.some((q) => { const v = when?.[`quest.${q}`]; return v != null && (Array.isArray(v) ? v : [v]).every((x) => x === 'active' || x === 'done'); });
}
const keptOut = (when, flag) => { const v = when?.[`flag.${flag}`]; return v === '!' || v === false; };

// Flags the game sets: scanned from the source, plus quest rewards and lines' own `sets`.
const flagsSet = new Set();
function scan(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== 'talk') scan(p); continue; }
    if (!f.name.endsWith('.js')) continue;
    const src = fs.readFileSync(p, 'utf8');
    for (const re of [/\braise\(['"]([a-z0-9_]+)['"]\)/g, /flags\.([a-z0-9_]+)\s*=(?!=)/g, /flags\[['"]([a-z0-9_]+)['"]\]\s*=(?!=)/g, /emit\('flag',\s*\{\s*id:\s*'([a-z0-9_]+)'/g, /\bflag:\s*'([a-z0-9_]+)'/g]) {
      for (const m of src.matchAll(re)) flagsSet.add(m[1]);
    }
  }
}
scan(path.join(ROOT, 'src'));
for (const q of Object.values(QUESTS)) if (q.rewards?.flag) flagsSet.add(q.rewards.flag);
const allLines = [];
for (const file of Object.values(TALK)) for (const g of [...LINE_GROUPS, 'beats']) for (const l of file[g] || []) if (l.sets) flagsSet.add(l.sets);
const flagKnown = (id) => flagsSet.has(id) || FUTURE_FLAGS.includes(id) || /^seen_[a-z0-9_]+$/.test(id);

// ---- Checks ----
const ids = new Map();
function checkId(where, line, prefix) {
  if (typeof line.id !== 'string' || !/^[a-z0-9_]+$/.test(line.id)) return err(where, `bad or missing id ${JSON.stringify(line.id)}`);
  if (ids.has(line.id)) err(where, `duplicate id ${line.id} (also in ${ids.get(line.id)})`);
  ids.set(line.id, where);
  if (prefix && !line.id.startsWith(prefix)) warn(where, `id ${line.id} should start with ${prefix} (TALK_SYSTEM.md §13)`);
}

function checkValue(where, key, def, v) {
  if (Array.isArray(v)) { if (!v.length) err(where, `${key}: empty list`); return v.forEach((x) => checkValue(where, key, def, x)); }
  const c = parseCond(v);
  if (c.absent) return;
  if (def.type === 'bool') { if (v !== true) err(where, `${key} is true/false; use true, false or '!'`); return; }
  if (def.type === 'num') {
    if (c.op === '=' ? typeof v !== 'number' : !c.num) err(where, `${key} is a number; got ${JSON.stringify(v)}`);
    return;
  }
  if (c.op !== '=' && c.op !== '!=') err(where, `${key} is text; only equals or != work, not ${c.op}`);
  else if (typeof c.val !== 'string') err(where, `${key} is text; got ${JSON.stringify(v)}`);
  else if (def.values && !def.values.includes(c.val)) err(where, `${key} can't be ${JSON.stringify(c.val)} (one of ${def.values.join(', ')})`);
}

function checkWhen(where, when, person) {
  if (when == null) return;
  if (typeof when !== 'object' || Array.isArray(when)) return err(where, '`when` must be an object');
  for (const [key, v] of Object.entries(when)) {
    const def = factDef(key);
    if (!def) { err(where, `unknown fact ${key}`); continue; }
    checkValue(where, key, def, v);
    const vals = (Array.isArray(v) ? v : [v]).filter((x) => typeof x === 'string' && x !== '!');
    if (key.startsWith('flag.') && !flagKnown(key.slice(5))) err(where, `flag ${key.slice(5)} is never set by the game (and isn't a future chapter flag)`);
    if (key.startsWith('you.courting.') && !ROMANCE[key.slice('you.courting.'.length)]) err(where, `unknown courtship ${key}`);
    if (key.startsWith('quest.') && !QUESTS[key.slice(6)]) err(where, `no quest ${key.slice(6)}`);
    if (key.startsWith('npc.knows.') && !NEWS_TYPES.includes(key.slice(10))) err(where, `memory has no news type ${key.slice(10)} (one of ${NEWS_TYPES.join(', ')})`);
    if (key === 'npc.beat' && person) for (const b of vals) if (!(TALK[person].beats || []).some((x) => x.id === b.replace(/^!=/, ''))) err(where, `${person} has no beat ${b}`);
    if (key === 'place.spot') for (const s of vals) if (!waypointsUsed.has(s.replace(/^!=/, ''))) warn(where, `nobody's schedule uses spot ${s}`);
  }
}

function texts(l) {
  const out = [];
  for (const k of ['say', 'missed', 'bark']) if (typeof l[k] === 'string') out.push(l[k]);
  // Some non-talk checks use a flat list of extra strings. NPC follow-ups have two speakers.
  for (const m of Array.isArray(l.more) ? l.more : []) out.push(...(Array.isArray(m) ? m : [m]));
  function collect(scene) {
    for (const t of scene || []) {
      if (Array.isArray(t)) out.push(t[1]);
      else for (const option of t.choice || []) { out.push(option.label); collect(option.then); }
    }
  }
  collect(l.then);
  collect(l.lines);
  return out;
}

// The earliest chapter a line can play in, from its conditions.
const ARC_START = { 1: 1, 2: 4, 3: 8 };
function gateChapter(...whens) {
  let ch = 1;
  const lo = (v, f) => { for (const x of Array.isArray(v) ? v : [v]) { const c = parseCond(x); if (c.op === '=' && typeof c.val === 'number') ch = Math.max(ch, f(c.val)); else if (c.op === '>=') ch = Math.max(ch, f(c.val)); else if (c.op === '>') ch = Math.max(ch, f(c.val + 1)); } };
  for (const w of whens) {
    if (!w) continue;
    if (w['story.chapter'] != null) lo(w['story.chapter'], (n) => n);
    if (w['story.arc'] != null) lo(w['story.arc'], (a) => ARC_START[a] || 1);
    for (const [k, v] of Object.entries(w)) { const m = k.match(/^flag\.ch(\d+)_(started|done)$/); if (m && v === true) ch = Math.max(ch, +m[1]); }
    if (w._opensFlag) { const m = w._opensFlag.match(/^ch(\d+)_(started|done)$/); if (m) ch = Math.max(ch, +m[1]); }
  }
  return ch;
}

function checkSpoilers(where, l, ...whens) {
  const ch = gateChapter(...whens);
  for (const t of texts(l)) for (const r of REVEALS) {
    if (r.ch > ch && new RegExp(`\\b${r.word}\\b`).test(t)) err(where, `says "${r.word}" before Ch ${r.ch} (${r.why}); gate it with story.chapter >= ${r.ch}`);
  }
  return ch;
}

function checkText(where, l) {
  for (const t of texts(l)) {
    if (typeof t !== 'string' || !t.trim()) err(where, 'empty text');
    for (const m of String(t).matchAll(/\{([^}]*)\}/g)) if (m[1] !== 'name') err(where, `unknown placeholder {${m[1]}}; only {name} works`);
  }
}

function checkFollowUps(where, l) {
  if (l.more === undefined) return;
  if (!Array.isArray(l.more) || l.more.some((pair) => !Array.isArray(pair) || pair.length !== 2 || pair.some((s) => typeof s !== 'string' || !s.trim()))) {
    err(where, '`more` needs [player line, NPC reply] pairs');
  }
}

function checkLine(where, l, person, fields = LINE_FIELDS) {
  for (const k of Object.keys(l)) if (!fields.includes(k)) err(where, `unknown field ${k}`);
  if (typeof l.say !== 'string' && !Array.isArray(l.then)) err(where, 'needs `say` (or a `then` scene)');
  checkFollowUps(where, l);
  if (l.once != null && typeof l.once !== 'boolean') err(where, '`once` is true or false');
  if (l.cooldown != null && !(typeof l.cooldown === 'number' && l.cooldown >= 0)) err(where, '`cooldown` is a number of days');
  if (l.weight != null && !(typeof l.weight === 'number' && l.weight > 0)) err(where, '`weight` is a positive number');
  if (l.mood != null && !MOODS.includes(l.mood)) err(where, `mood must be one of ${MOODS.join(', ')}`);
  checkWhen(where, l.when, person);
  checkText(where, l);
}

// ---- Routines (npcs.js `schedule`, `week`, `fest`; read by systems/life.js) ----
{
  const mapSrc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/world/maps.js'), 'utf8');
  const block = mapSrc.slice(mapSrc.indexOf('m.waypoints = {'), mapSrc.indexOf('};', mapSrc.indexOf('m.waypoints = {')));
  const spots = new Set([...block.matchAll(/(\w+): \[/g)].map((m) => m[1]));
  // A room's spots ('tavern:corner'): `m.waypoints = {...}` inside that room's builder in interiors.js (systems/whereabouts.js ROOMS).
  const intSrc = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/world/interiors.js'), 'utf8');
  for (const room of ['tavern', 'library', 'appraisal']) {
    const body = intSrc.slice(intSrc.indexOf(`function ${room}()`)), wb = body.slice(body.indexOf('m.waypoints = {'), body.indexOf('};', body.indexOf('m.waypoints = {')));
    if (body.indexOf('m.waypoints = {') < body.indexOf('return finish')) for (const m of wb.matchAll(/(\w+): \[/g)) spots.add(`${room}:${m[1]}`);
  }
  const checkSched = (where, sch) => {
    if (!Array.isArray(sch) || !sch.length || sch.some((x) => !Array.isArray(x) || x.length !== 2)) return err(where, 'a schedule is a list of [hour, spot]');
    sch.forEach(([h, w], i) => {
      if (!spots.has(w)) err(where, `${w} isn't a town waypoint (m.waypoints in maps.js) or a room's ('tavern:corner', interiors.js)`);
      if (i && h <= sch[i - 1][0]) err(where, 'hours must go up');
    });
  };
  const checkEntry = (where, e, id) => routineAlts(e).forEach((a, i) => {
    if (a.when) checkWhen(`${where}[${i}].when`, a.when, id);
    checkSched(`${where}[${i}]`, a.at);
  });
  for (const [id, d] of [...Object.entries(NPCS), ...VILLAGERS.map((v) => [villagerId(v), v])]) {
    if (d.schedule) checkSched(`npcs.js ${id}.schedule`, d.schedule.filter(Array.isArray));
    for (const [day, e] of Object.entries(d.week || {})) { if (!WEEKDAYS.includes(day)) err(`npcs.js ${id}.week`, `${day} is not a weekday`); checkEntry(`npcs.js ${id}.week.${day}`, e, id); }
    for (const [f, e] of Object.entries(d.fest || {})) { if (!FESTIVALS[f]) err(`npcs.js ${id}.fest`, `${f} is not a festival (data/calendar.js)`); checkEntry(`npcs.js ${id}.fest.${f}`, e, id); }
  }
}

// ---- Per person ----
const coverage = [];
for (const [key, file] of Object.entries(TALK)) {
  const W = `${key}.js`;
  if (file.id !== key) err(W, `id is ${file.id}, expected ${key}`);
  for (const k of Object.keys(file)) if (!FILE_FIELDS.includes(k)) err(W, `unknown top-level field ${k}`);
  if (file.temper) { // the morning mood's leanings (systems/life.js)
    const tp = file.temper;
    for (const [k, v] of Object.entries(tp)) {
      if (MOODS.includes(k)) { if (!(typeof v === 'number' && v >= 0)) err(`${W} temper`, `${k} is a weight of 0 or more`); }
      else if (['rain', 'cloud', 'sun'].includes(k)) { if (!MOODS.includes(v)) err(`${W} temper`, `${k} leans toward a mood: ${MOODS.join(', ')}`); }
      else err(`${W} temper`, `unknown key ${k}`);
    }
    if (!MOODS.some((m) => tp[m] > 0)) err(`${W} temper`, 'needs at least one mood with weight');
  } else warn(W, 'no temper: their mood is rolled from the town default');
  if (!NPCS[key] && !VILLAGERS.some((v) => villagerId(v) === key)) warn(W, `${key} isn't in npcs.js, so nobody can talk to them yet`);
  const row = { who: key, lines: 0, beats: 0, byCh: {} };
  for (const g of LINE_GROUPS) {
    const list = file[g] ?? [];
    if (!Array.isArray(list)) { err(W, `${g} must be a list`); continue; }
    for (const l of list) {
      const where = `${W} ${g} ${l.id || '?'}`;
      checkId(where, l, key + '_'); checkLine(where, l, key);
      const ch = checkSpoilers(where, l, l.when); row.lines++; row.byCh[ch] = (row.byCh[ch] || 0) + 1;
      if (g === 'react' && !Object.keys(l.when || {}).some((k) => k.startsWith('npc.knows.'))) warn(where, 'a reaction needs an npc.knows.<type> condition, or it never plays');
      if (g === 'barks' && l.say?.split(/\s+/).length > 8) notes.push(`${where}: bark is ${l.say.split(/\s+/).length} words (aim for about 8)`);
    }
  }
  for (const [topic, list] of Object.entries(file.about || {})) {
    if (!Array.isArray(list)) { err(W, `about.${topic} must be a list`); continue; }
    for (const l of list) { const where = `${W} about.${topic} ${l.id || '?'}`; checkId(where, l, key + '_'); checkLine(where, l, key); checkSpoilers(where, l, l.when); row.lines++; }
  }
  for (const b of file.beats || []) {
    const where = `${W} beat ${b.id || '?'}`;
    checkId(where, b, key + '_');
    for (const k of Object.keys(b)) if (!BEAT_FIELDS.includes(k)) err(where, `unknown field ${k}`);
    if (b.feel != null && !MOODS.includes(b.feel)) err(where, `feel (the mood the beat leans them toward) must be one of ${MOODS.join(', ')}`);
    if (!b.opens && !b.gate) err(where, 'a beat needs `opens` (clock) or `gate` (waits for you)');
    if (b.opens && b.gate) err(where, 'a beat has `opens` or `gate`, not both');
    if (b.opens) {
      const o = b.opens;
      if (o.flag != null && !flagKnown(o.flag)) err(where, `opens on flag ${o.flag}, which nothing sets (and isn't a future chapter flag)`);
      if (o.flag == null && o.day == null && o.quest == null && o.yearly == null) err(where, '`opens` needs a flag, a quest, a day or a yearly date');
      if (o.yearly != null && !parseDate(o.yearly)) err(where, `yearly date ${o.yearly} must read like 'Spring 14'`);
      if (o.yearly != null && (o.flag != null || o.day != null || o.quest != null)) err(where, 'a yearly beat opens on its date alone');
      if ((b.size || 1) >= 3 && o.yearly) warn(where, 'a big yearly beat will slide off its date on a crowded day');
      if (o.quest != null && !QUESTS[o.quest]) err(where, `opens after quest ${o.quest}, which doesn't exist`);
      if (!b.missed) warn(where, 'clock beats need a `missed` line, told if you weren\'t around');
      if (b.closes?.flag && !flagKnown(b.closes.flag)) err(where, `closes on flag ${b.closes.flag}, which nothing sets`);
    }
    checkWhen(where, b.gate, key); checkWhen(where, b.when, key);
    if (typeof b.say !== 'string' && !Array.isArray(b.then)) err(where, 'needs `say` (or a `then` scene)');
    if (!b.bark) warn(where, 'every beat needs a `bark`');
    if (!b.more?.length) warn(where, 'every beat needs two or three `more` lines');
    checkFollowUps(where, b);
    checkText(where, b);
    const ch = checkSpoilers(where, b, b.gate, b.when, b.opens?.flag ? { _opensFlag: b.opens.flag } : null);
    row.beats++; row.byCh[ch] = (row.byCh[ch] || 0) + 1;
  }
  coverage.push(row);
}

// ---- Town lines ----
for (const l of TOWN) {
  const where = `_town.js ${l.id || '?'}`;
  checkId(where, l, 'town_'); checkLine(where, l, null);
  if (l.who !== 'any' && !(Array.isArray(l.who) && l.who.every((w) => people.has(w)))) err(where, "`who` is 'any' or a list of people with talk files");
  if (l.group && !['situational', 'smalltalk', 'greet', 'barks'].includes(l.group)) err(where, `unknown group ${l.group}`);
  checkSpoilers(where, l, l.when);
}

// ---- Exchanges ----
for (const x of EXCHANGES) {
  const where = `_exchanges.js ${x.id || '?'}`;
  checkId(where, x, 'x_');
  for (const k of Object.keys(x)) if (!EXCHANGE_FIELDS.includes(k)) err(where, `unknown field ${k}`);
  if (!Array.isArray(x.who) || x.who.length < 2) { err(where, '`who` lists two or more people'); continue; }
  for (const w of x.who) if (!people.has(w)) err(where, `${w} has no talk file`);
  if (!Array.isArray(x.lines) || x.lines.length < 2 || x.lines.length > 4) err(where, 'two to four lines');
  for (const L of x.lines || []) if (!x.who.includes(L[0])) err(where, `${L[0]} speaks but isn't in \`who\``);
  checkWhen(where, x.when, null); checkText(where, x); checkSpoilers(where, x, x.when);
  // Do they really meet there? Try every weekday, hour (the day runs to 25:00) and weather the `when` allows.
  const clock = Object.fromEntries(Object.entries(x.when || {}).filter(([k]) => ['time.hour', 'time.weekday', 'time.weather'].includes(k)));
  let meet = false;
  for (const day of WEEKDAYS) for (let h = 6; h <= 25 && !meet; h++) for (const weather of ['sun', 'cloud', 'rain']) {
    if (meet || !passes(clock, { 'time.hour': h, 'time.weekday': day, 'time.weather': weather })) continue;
    if (x.who.every((w) => outAt(w, h, weather) && spotAt(w, h, day) === x.where)) meet = true;
  }
  if (!meet) err(where, `${x.who.join(' and ')} are never at ${x.where} together at those hours`);
  // Someone who only comes with a flag: the exchange must wait for it, or it is tested in saves they aren't in yet.
  for (const w of x.who) {
    const f = walkers[w]?.hideUntilFlag; if (!f) continue;
    if (keptOut(x.when, f)) err(where, `${w} isn't in town until flag ${f}, which this exchange rules out`);
    else if (!arrivedBy(x.when, f)) err(where, `${w} isn't in town until flag ${f}; gate the exchange on flag.${f} (or a later flag or quest)`);
  }
}

// ---- Heart events (src/data/talk/_events.js, played by Bonds.talk) ----
const events = { n: 0, lines: 0, locked: 0 };
{
  const SLOTS = [3, 5, 7, 10], seenIds = new Set();
  const people = new Set([...Object.keys(NPCS), ...VILLAGERS.map(villagerId), 'player', 'narrator', 'system']);
  // Every [speaker, text] in a scene, choices included.
  const flat = (arr, out = []) => { for (const L of arr || []) { if (Array.isArray(L)) out.push(L); else if (L?.choice) for (const c of L.choice) flat(c.then, out); } return out; };
  for (const [id, list] of Object.entries(EVENTS)) {
    const W = `_events.js ${id}`;
    if (!NPCS[id]) err(W, `${id} isn't a bondable person in npcs.js`);
    if (!Array.isArray(list)) { err(W, 'a list of events'); continue; }
    let last = 0;
    for (const e of list) {
      const where = `${W} ${e.id}`; events.n++;
      for (const k of Object.keys(e)) if (!['id', 'hearts', 'when', 'lines', 'reward', 'locked', 'turn', 'vow'].includes(k)) err(where, `unknown field ${k}`);
      if (e.turn != null && (e.turn !== true || e.hearts !== 5)) err(where, '`turn: true` is only for a 5-heart event that is her turn');
      if (e.vow != null && (!['love', 'kin'].includes(e.vow) || e.hearts !== 10)) err(where, "`vow` is 'love' or 'kin', on a 10-heart event");
      if (!e.id || seenIds.has(e.id)) err(where, 'needs a unique id'); seenIds.add(e.id);
      if (!String(e.id).startsWith(`${id}_heart${e.hearts}`)) err(where, `ids are ${id}_heart${e.hearts}[...]`);
      if (!SLOTS.includes(e.hearts)) err(where, 'hearts is 3, 5, 7 or 10');
      if (e.hearts < last) err(where, 'events go in heart order'); last = e.hearts;
      if (e.locked != null) { events.locked++; if (typeof e.locked !== 'string') err(where, '`locked` says what the slot waits for'); if (e.lines) err(where, 'a locked slot has no lines yet'); continue; }
      const scene = flat(e.lines);
      if (!Array.isArray(e.lines) || !scene.length) { err(where, 'needs `lines` (or `locked`)'); continue; }
      for (const L of scene) { if (L.length !== 2 || typeof L[1] !== 'string') err(where, 'a line is [speaker, text]'); else if (!people.has(L[0])) err(where, `${L[0]} isn't someone who can speak`); }
      if (!scene.some((L) => L[0] === id)) warn(where, `${id} never speaks in their own heart event`);
      events.lines += scene.length;
      if (e.when) checkWhen(`${where}.when`, e.when, id);
      checkText(where, { lines: scene }); checkSpoilers(where, { lines: scene }, e.when, NPCS[id]?.hideUntilFlag ? { [`flag.${NPCS[id].hideUntilFlag}`]: true } : null);
      const r = e.reward || {};
      for (const it of [r.item, ...Object.keys(r.items || {})].filter(Boolean)) if (!ITEMS[it]) err(`${where}.reward`, `${it} isn't an item`);
    }
    for (const h of SLOTS) if (!list.some((e) => e.hearts === h)) warn(W, `no slot at ${h} hearts`);
  }
  for (const id of Object.keys(NPCS)) if (!EVENTS[id]) warn('_events.js', `${id} has no heart events`);
}

// ---- Supper (src/data/talk/_supper.js, played by src/systems/supper.js) ----
// Every line here can play in Chapter 1, so no reveal word of a later chapter is allowed anywhere in it.
const bondable = Object.keys(NPCS), SUPPER_SLOTS = ['accept', 'busy', 'arrive', 'seated', 'alone', 'stood'], TASTES = ['love', 'like', 'neutral', 'dislike'];
const SUPPER_SHARED = ['any', 'routine', 'pairs', 'pairAny', 'tobinFirst', 'narr'];
const supper = { lines: 0, people: [], pairs: 0 };
function supperTexts(where, list) {
  if (!Array.isArray(list) || !list.length || list.some((t) => typeof t !== 'string')) return err(where, 'a list of one or more lines');
  supper.lines += list.length; checkText(where, { more: list }); checkSpoilers(where, { more: list });
}
function supperScene(where, scene, who, lo, hi) {
  if (!Array.isArray(scene) || scene.some((L) => !Array.isArray(L) || L.length !== 2)) return err(where, 'a scene is a list of [speaker, text]');
  if (scene.length < lo || scene.length > hi) err(where, `${lo} to ${hi} lines, has ${scene.length}`);
  for (const [w] of scene) if (!who.includes(w) && w !== 'narrator' && w !== 'player') err(where, `${w} speaks but is not at this table`);
  supper.lines += scene.length; checkText(where, { lines: scene }); checkSpoilers(where, { lines: scene });
}
function supperPerson(id, e, self) {
  const where = `_supper.js ${id}`;
  for (const k of Object.keys(e)) if (![...SUPPER_SLOTS, 'taste', 'private'].includes(k)) err(where, `unknown field ${k}`);
  for (const k of SUPPER_SLOTS) if (e[k]) supperTexts(`${where}.${k}`, e[k]);
  if (e.taste) for (const t of TASTES) supperTexts(`${where}.taste.${t}`, e.taste[t]);
  if (e.taste) for (const k of Object.keys(e.taste)) if (!TASTES.includes(k)) err(where, `taste.${k}: one of ${TASTES.join(', ')}`);
  if (e.private) {
    if (!Array.isArray(e.private) || e.private.length !== 3) err(where, 'private: three scenes (hearts 3-4, 5-6, 7 and up)');
    else e.private.forEach((sc, i) => { supperScene(`${where}.private[${i}]`, sc, [self], id === 'any' ? 2 : 4, 7); if (Array.isArray(sc) && !sc.some((L) => L[0] === self)) err(`${where}.private[${i}]`, `${self} never speaks`); });
  }
  return [...SUPPER_SLOTS, 'taste', 'private'].filter((k) => !e[k]);
}
for (const [id, e] of Object.entries(SUPPER)) {
  if (SUPPER_SHARED.includes(id)) continue;
  if (!bondable.includes(id)) { err(`_supper.js ${id}`, 'not a bondable person in npcs.js'); continue; }
  const missing = supperPerson(id, e, id);
  if (missing.length === SUPPER_SLOTS.length + 2) notes.push(`_supper.js: ${id} has no supper lines of their own (uses the stand-ins)`);
  else { supper.people.push(id); if (missing.length) warn(`_supper.js ${id}`, `no ${missing.join(', ')}: falls back to the stand-ins`); }
}
for (const id of bondable) if (!SUPPER[id]) notes.push(`_supper.js: ${id} has no entry (uses the stand-ins)`);
{ const missing = supperPerson('any', SUPPER.any || {}, 'guest'); if (missing.length) err('_supper.js any', `the stand-ins must give everything; missing ${missing.join(', ')}`); }
for (const [id, days] of Object.entries(SUPPER.routine || {})) {
  if (!bondable.includes(id)) err(`_supper.js routine.${id}`, 'not a bondable person');
  for (const [day, list] of Object.entries(days)) { if (!WEEKDAYS.includes(day)) err(`_supper.js routine.${id}`, `${day} is not a weekday`); supperTexts(`_supper.js routine.${id}.${day}`, list); }
}
for (const [key, scenes] of Object.entries(SUPPER.pairs || {})) {
  const where = `_supper.js pairs.${key}`, pair = key.split('+');
  if (pair.length !== 2 || pair.some((x) => !bondable.includes(x))) { err(where, 'the key is two bondable people joined by +'); continue; }
  if (key !== [...pair].sort().join('+')) err(where, `the key must be in alphabetical order (${[...pair].sort().join('+')})`);
  if (!Array.isArray(scenes) || scenes.length !== 2) { err(where, 'two scenes for each pair'); continue; }
  scenes.forEach((sc, i) => { supperScene(`${where}[${i}]`, sc, pair, 4, 6); for (const x of pair) if (Array.isArray(sc) && !sc.some((L) => L[0] === x)) err(`${where}[${i}]`, `${x} never speaks`); });
  supper.pairs++;
}
{ const want = []; for (let i = 0; i < supper.people.length; i++) for (let j = i + 1; j < supper.people.length; j++) want.push([supper.people[i], supper.people[j]].sort().join('+'));
  for (const k of want) if (!SUPPER.pairs?.[k]) warn('_supper.js pairs', `no scenes for ${k}: they play a stand-in exchange`); }
(SUPPER.pairAny || []).forEach((sc, i) => supperScene(`_supper.js pairAny[${i}]`, sc, ['a', 'b'], 2, 6));
if (!SUPPER.pairAny?.length) err('_supper.js pairAny', 'at least one stand-in exchange');
{ const t = SUPPER.tobinFirst || {}; supperTexts('_supper.js tobinFirst.arrive', t.arrive); supperTexts('_supper.js tobinFirst.seated', t.seated); supperScene('_supper.js tobinFirst.scene', t.scene, ['tobin'], 3, 9); }
{ const n = SUPPER.narr || {}, out = [];
  try { out.push(n.set('Turnip Stew', 1), n.set('Turnip Stew', 3), ...n.alone, ...n.close(0), ...n.close(1), ...n.close(3), n.left); } catch (e) { err('_supper.js narr', `set(dish, n), close(guests), alone and left are needed (${e.message})`); }
  if (out.length) supperTexts('_supper.js narr', out); }

// ---- The romance road (src/data/talk/hearts/, played by src/systems/romance.js) ----
const romance = { people: 0, lines: 0 };
{
  const people = new Set([...Object.keys(NPCS), ...VILLAGERS.map(villagerId), 'player', 'narrator', 'system']);
  const SHAPE = ['turn', 'more', 'kin', 'later', 'change', 'places', 'supper', 'festival', 'keepsake', 'vowed', 'kinVowed', 'wait', 'home'];
  const FILE = ['id', 'events', 'supper', 'company', 'romance', 'spoken'];
  const maps = {}; const wps = (m) => (maps[m] ||= new Set(Object.keys(getMap(m).waypoints || {})));
  const COMPANY_KEYS = ['yes', 'no', 'done', 'home', 'town', 'forest', 'deepwood', 'camp', 'ruin', 'ford', 'hollow', 'hollowBram', 'knoll', 'fight', 'resting', 'tired'];
  for (const h of HEART_FILES) {
    const id = h.id, W = `hearts/${id}.js`, r = h.romance || {}, gate = NPCS[id]?.hideUntilFlag ? { [`flag.${NPCS[id].hideUntilFlag}`]: true } : null;
    if (!NPCS[id]) { err(W, `${id} isn't a bondable person in npcs.js`); continue; }
    if (NEVER.has(id)) err(W, `${id} is never a love interest`);
    for (const k of Object.keys(h)) if (!FILE.includes(k)) err(W, `unknown field ${k}`);
    for (const k of Object.keys(r)) if (!SHAPE.includes(k)) err(`${W} romance`, `unknown field ${k}`);
    romance.people++;
    // A scene: a list of [speaker, text]; `fest` allows {fest}.
    const scene = (where, sc, lo, hi, fest = false) => {
      if (!Array.isArray(sc) || sc.some((L) => !Array.isArray(L) || L.length !== 2 || typeof L[1] !== 'string')) return err(where, 'a scene is a list of [speaker, text]');
      if (sc.length < lo || sc.length > hi) warn(where, `${lo} to ${hi} lines, has ${sc.length}`);
      for (const [w] of sc) if (!people.has(w)) err(where, `${w} isn't someone who can speak`);
      romance.lines += sc.length; text(where, sc.map((L) => L[1]), fest);
    };
    const text = (where, list, fest = false) => {
      for (const t of list) {
        if (typeof t !== 'string' || !t.trim()) { err(where, 'empty text'); continue; }
        for (const m of t.matchAll(/\{([^}]*)\}/g)) if (m[1] !== 'name' && !(fest && m[1] === 'fest')) err(where, `unknown placeholder {${m[1]}}`);
      }
      checkSpoilers(where, { more: list }, gate);
    };
    const line = (where, t, fest) => (typeof t === 'string' ? (romance.lines++, text(where, [t], fest)) : err(where, 'one line of text'));
    const hasTurnEvent = (EVENTS[id] || []).some((e) => e.hearts === 5 && e.turn);
    if (!hasTurnEvent && !r.turn) err(`${W} romance`, 'needs `turn` (or a 5-heart event with turn: true)');
    if (r.turn) scene(`${W} romance.turn`, r.turn, 3, 8);
    for (const k of ['more', 'kin']) if (!r[k]) err(`${W} romance`, `needs \`${k}\``); else scene(`${W} romance.${k}`, r[k], 1, 5);
    if (r.later) scene(`${W} romance.later`, r.later, 1, 3);
    if (r.change) for (const k of ['more', 'kin']) line(`${W} romance.change.${k}`, r.change[k]);
    for (const [i, p] of (r.places || []).entries()) {
      const where = `${W} romance.places[${i}]`;
      if (!['town', 'forest', 'deepwood'].includes(p.map)) err(where, 'map is town, forest or deepwood (where a friend walks with you)');
      else if (p.near && !wps(p.map).has(p.near)) err(where, `${p.near} isn't a waypoint on ${p.map}`);
      scene(where, p.lines, 2, 6);
    }
    if (r.supper) { if (!Array.isArray(r.supper) || r.supper.length !== 2) err(`${W} romance.supper`, 'two scenes'); else r.supper.forEach((sc, i) => scene(`${W} romance.supper[${i}]`, sc, 4, 9)); }
    if (r.festival) { line(`${W} romance.festival.yes`, r.festival.yes, true); line(`${W} romance.festival.no`, r.festival.no, true); scene(`${W} romance.festival.day`, r.festival.day, 2, 6, true); }
    if (r.keepsake) {
      const k = r.keepsake, where = `${W} romance.keepsake`;
      if (!k.name) err(where, 'needs a name'); if (!SPOTS[k.spot]) err(where, `spot is one of ${Object.keys(SPOTS).join(', ')}`);
      scene(where, k.lines, 2, 6); if (!Array.isArray(k.look) || !k.look.length) err(where, '`look` is a list of lines'); else text(where, k.look);
    }
    if (r.vowed) scene(`${W} romance.vowed`, r.vowed, 1, 5); if (r.kinVowed) scene(`${W} romance.kinVowed`, r.kinVowed, 1, 4);
    if (r.wait) line(`${W} romance.wait`, r.wait);
    if (r.home) for (const k of ['breakfast', 'evening']) { const L = r.home[k]; if (!Array.isArray(L) || !L.length) err(`${W} romance.home`, `${k}: a list of lines`); else { romance.lines += L.length; text(`${W} romance.home.${k}`, L); } }
    if (h.spoken) scene(`${W} spoken`, h.spoken, 1, 5);
    const ten = (EVENTS[id] || []).filter((e) => e.hearts === 10 && !e.locked);
    if (ten.length && (!ten.some((e) => e.vow === 'love') || !ten.some((e) => e.vow === 'kin'))) err(W, "the 10-heart slot needs a 'love' and a 'kin' variant");
    if (ten.length && (!r.vowed || !r.kinVowed || !r.wait)) err(`${W} romance`, 'a written vow needs `vowed`, `kinVowed` and `wait`');
    if (h.company) for (const [k, v] of Object.entries(h.company)) { if (!COMPANY_KEYS.includes(k)) err(`${W} company`, `unknown field ${k}`); for (const t of [v].flat()) line(`${W} company.${k}`, t); }
    if (!COMPANY_LINES[id]) warn(W, 'no walking-out lines (company), so she cannot be asked out');
  }
}

// ---- Keepsakes (src/data/keepsakes.js, given by src/systems/keeps.js) ----
// Their look-at lines and the gifts at a first supper can all play in Chapter 1, like supper itself.
const KEEP_FIELDS = ['name', 'spot', 'caseFrom', 'tier', 'from', 'earned', 'gift', 'lines', 'art', 'box'];
const keeps = { n: 0, lines: 0 };
{ // a save in which everything has been earned, to read the lines that depend on it
  const all = { rank: 'E', flags: { warden_defeated: true }, trials: { best: 5 }, gates: { clears: { e: 1 } }, appraised: { a: 1, b: 1, c: 1, d: 1, e: 2 }, pets: { owned: ['cat'], out: 'cat' },
    home: { level: 3, keeps: Object.keys(KEEPSAKES), hosted: Object.fromEntries(bondable.map((id) => [id, 1])) } };
  const givers = {};
  for (const [id, k] of Object.entries(KEEPSAKES)) {
    const where = `keepsakes.js ${id}`; keeps.n++;
    for (const f of Object.keys(k)) if (!KEEP_FIELDS.includes(f)) err(where, `unknown field ${f}`);
    if (typeof k.name !== 'string' || !k.name) err(where, 'needs a name');
    if (typeof k.spot !== 'string') err(where, 'needs a spot');
    if (![1, 2, 3].includes(k.tier)) err(where, 'tier is the house level its spot exists from: 1, 2 or 3');
    if (!k.art || !Array.isArray(k.box)) err(where, 'needs `art` and a `box` to draw until it has art');
    if (k.earned && typeof k.earned !== 'function') err(where, '`earned` is a test on the save');
    if (k.earned && k.earned({ home: { hosted: {} }, flags: {}, rank: 'F' })) err(where, 'is earned by a new save');
    if (k.earned && !k.earned(all)) err(where, 'is not earned by a save that has done everything');
    let lines = null; try { lines = typeof k.lines === 'function' ? k.lines(all) : k.lines; } catch (e) { err(where, `lines(save) threw: ${e.message}`); }
    if (lines) { supperTexts(`${where}.lines`, lines); supper.lines -= lines.length; keeps.lines += lines.length; }
    if (typeof k.lines === 'function') { try { const low = k.lines({ ...all, rank: 'F', appraised: {}, home: { ...all.home, level: 1 } }); checkText(where, { more: low }); checkSpoilers(where, { more: low }); } catch (e) { err(where, `lines(save) threw on a small save: ${e.message}`); } }
    if (k.from) {
      if (!bondable.includes(k.from)) err(where, `from: ${k.from} is not a bondable person`);
      if (givers[k.from]) err(where, `${k.from} already brings ${givers[k.from]}`); givers[k.from] = id;
      if (!k.earned) err(where, 'a gift is earned by its giver having been hosted');
      const before = supper.lines; supperScene(`${where}.gift`, k.gift, [k.from], 1, 3); keeps.lines += supper.lines - before; supper.lines = before;
      if (Array.isArray(k.gift) && !k.gift.some((L) => L[0] === k.from)) err(`${where}.gift`, `${k.from} never speaks`);
    } else if (k.gift) err(where, 'a gift needs `from`');
  }
  for (const id of supper.people) if (!givers[id]) warn('keepsakes.js', `${id} comes to supper and brings nothing the first time`);
  for (const sp of Object.keys(SPOTS)) if (!Object.values(KEEPSAKES).some((k) => k.spot === sp)) err('keepsakes.js SPOTS', `nothing is kept at ${sp}`);
  const extra = [...CASE_EMPTY, KEEP_TOAST.now('x'), KEEP_TOAST.ruin('x'), KEEP_TOAST.small('x'), KEEP_TOAST.many(3, 0), KEEP_TOAST.many(3, 1), KEEP_TOAST.many(0, 3)];
  checkText('keepsakes.js', { more: extra }); checkSpoilers('keepsakes.js', { more: extra });
}

// ---- Room styles (src/data/rooms.js) ----
// Names and descriptions show on the Home Board and the Workbench in Chapter 1. Each style names two textures and,
// but for the default, a rug and a hanging; a texture nothing generates would stop the room being built.
const STYLE_FIELDS = ['name', 'desc', 'floor', 'wall', 'rug', 'hanging', 'cost', 'gold'];
{ const gen = fs.readFileSync(path.join(ROOT, 'src/art/textures.js'), 'utf8'), hasTex = (n) => new RegExp(`^  ${n}\\(\\)`, 'm').test(gen);
  if (!STYLES[DEFAULT_STYLE]) err('rooms.js', `no default style ${DEFAULT_STYLE}`);
  if (styleOf({ home: { style: 'nonsense' } }) !== STYLES[DEFAULT_STYLE] || styleOf(null) !== STYLES[DEFAULT_STYLE]) err('rooms.js', 'an unknown style must fall back to the default');
  for (const [id, st] of Object.entries(STYLES)) {
    const where = `rooms.js ${id}`;
    for (const f of Object.keys(st)) if (!STYLE_FIELDS.includes(f)) err(where, `unknown field ${f}`);
    if (typeof st.name !== 'string' || !st.name || typeof st.desc !== 'string' || !st.desc) err(where, 'needs a name and a desc');
    for (const part of ['floor', 'wall']) if (!hasTex(st[part])) err(where, `${part}: no texture ${st[part]} in textures.js`);
    for (const part of ['rug', 'hanging']) if (st[part] && !hasTex(st[part])) err(where, `${part}: no stand-in texture ${st[part]} in textures.js`);
    if (id === DEFAULT_STYLE) { if (st.cost || st.gold) err(where, 'the default style is free'); }
    else {
      if (!st.cost || !Object.keys(st.cost).length) err(where, 'needs a cost: it is made at the Workbench');
      for (const [k, n] of Object.entries(st.cost || {})) if (!ITEMS[k] || !(n > 0)) err(where, `cost: ${k} × ${n} is not an item and a number`);
      if (!st.rug || !st.hanging) warn(where, 'has no rug or no hanging');
    }
    checkText(where, { more: [st.name, st.desc] }); checkSpoilers(where, { more: [st.name, st.desc] });
  }
}

// ---- Report ----
console.log('Talk lint\n');
console.log('Person      lines  beats  by earliest chapter');
for (const r of coverage) console.log(`${r.who.padEnd(11)} ${String(r.lines).padStart(5)}  ${String(r.beats).padStart(5)}  ${Object.entries(r.byCh).map(([c, n]) => `Ch${c}: ${n}`).join('  ')}`);
console.log(`\n${Object.keys(TALK).length} people, ${ids.size} ids, ${TOWN.length} town lines, ${EXCHANGES.length} exchanges.`);
console.log(`Supper: ${supper.lines} lines; ${supper.people.length} people with their own lines (${supper.people.join(', ')}); ${supper.pairs} pairs.`);
console.log(`Keepsakes: ${keeps.n}, with ${keeps.lines} lines.`);
console.log(`Heart events: ${events.n} slots, ${events.locked} locked; ${events.lines} lines.`);
console.log(`Romance: ${romance.people} women on the road, ${romance.lines} lines.`);
console.log(`Room styles: ${Object.keys(STYLES).length} (${Object.values(STYLES).map((x) => x.name).join('; ')}).`);
const noBeats = coverage.filter((r) => !r.beats).map((r) => r.who);
if (noBeats.length) console.log(`No story beats yet: ${noBeats.join(', ')}.`);
if (notes.length) console.log('\nNotes:\n  ' + notes.join('\n  '));
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ` + warnings.join('\n  '));
if (errors.length) { console.log(`\n${errors.length} error(s):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log(`\nPassed${warnings.length ? ' with warnings' : ''}.`);
