// Checks every talk file (src/data/talk/) before it ships: run `npm run lint:talk` (or `node tools/talk_lint.mjs`).
// Fails on unknown facts, bad values, duplicate ids, flags nothing sets, exchanges whose speakers never meet,
// and lines that give away a mystery before its chapter. Then prints a coverage report. Spec: TALK_SYSTEM.md §14.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TALK, EXCHANGES, TOWN } from '../src/data/talk/index.js';
import { NPCS, VILLAGERS } from '../src/data/npcs.js';
import { QUESTS } from '../src/data/story.js';
import { NEWS_TYPES } from '../src/systems/memory.js';
import { SUPPER } from '../src/data/talk/_supper.js';
import { KEEPSAKES, SPOTS, CASE_EMPTY, KEEP_TOAST } from '../src/data/keepsakes.js';
import { STYLES, DEFAULT_STYLE, styleOf } from '../src/data/rooms.js';
import { ITEMS } from '../src/data/items.js';
import {
  factDef, parseCond, FUTURE_FLAGS, REVEALS, LINE_FIELDS, BEAT_FIELDS, EXCHANGE_FIELDS, FILE_FIELDS,
  LINE_GROUPS, MOODS, WEEKDAYS, arcOf,
} from '../src/systems/talk_schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [], warnings = [], notes = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---- What the game knows about ----
const people = new Set(Object.keys(TALK));
const waypointsUsed = new Set();
const schedules = {};
for (const [id, d] of Object.entries(NPCS)) schedules[id] = d.schedule.filter(Array.isArray);
for (const v of VILLAGERS) schedules[v.name.toLowerCase()] = [[0, v.at]];
for (const s of Object.values(schedules)) for (const [, w] of s) waypointsUsed.add(w);
const spotAt = (id, h) => { const s = schedules[id]; if (!s) return null; let w = s[0][1]; for (const [hr, x] of s) if (h % 24 >= hr) w = x; return w; }; // as npc.js does

// Flags the game sets: scanned from the source, plus quest rewards and lines' own `sets`.
const flagsSet = new Set();
function scan(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== 'talk') scan(p); continue; }
    if (!f.name.endsWith('.js')) continue;
    const src = fs.readFileSync(p, 'utf8');
    for (const re of [/flags\.([a-z0-9_]+)\s*=(?!=)/g, /flags\[['"]([a-z0-9_]+)['"]\]\s*=(?!=)/g, /emit\('flag',\s*\{\s*id:\s*'([a-z0-9_]+)'/g, /\bflag:\s*'([a-z0-9_]+)'/g]) {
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
    if (key.startsWith('quest.') && !QUESTS[key.slice(6)]) err(where, `no quest ${key.slice(6)}`);
    if (key.startsWith('npc.knows.') && !NEWS_TYPES.includes(key.slice(10))) err(where, `memory has no news type ${key.slice(10)} (one of ${NEWS_TYPES.join(', ')})`);
    if (key === 'npc.beat' && person) for (const b of vals) if (!(TALK[person].beats || []).some((x) => x.id === b.replace(/^!=/, ''))) err(where, `${person} has no beat ${b}`);
    if (key === 'place.spot') for (const s of vals) if (!waypointsUsed.has(s.replace(/^!=/, ''))) warn(where, `nobody's schedule uses spot ${s}`);
  }
}

function texts(l) {
  const out = [];
  for (const k of ['say', 'missed', 'bark']) if (typeof l[k] === 'string') out.push(l[k]);
  for (const m of l.more || []) out.push(m);
  for (const t of l.then || []) if (Array.isArray(t)) out.push(t[1]);
  for (const t of l.lines || []) if (Array.isArray(t)) out.push(t[1]);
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

function checkLine(where, l, person, fields = LINE_FIELDS) {
  for (const k of Object.keys(l)) if (!fields.includes(k)) err(where, `unknown field ${k}`);
  if (typeof l.say !== 'string' && !Array.isArray(l.then)) err(where, 'needs `say` (or a `then` scene)');
  if (l.more && (!Array.isArray(l.more) || l.more.some((m) => typeof m !== 'string'))) err(where, '`more` is a list of strings');
  if (l.once != null && typeof l.once !== 'boolean') err(where, '`once` is true or false');
  if (l.cooldown != null && !(typeof l.cooldown === 'number' && l.cooldown >= 0)) err(where, '`cooldown` is a number of days');
  if (l.weight != null && !(typeof l.weight === 'number' && l.weight > 0)) err(where, '`weight` is a positive number');
  if (l.mood != null && !MOODS.includes(l.mood)) err(where, `mood must be one of ${MOODS.join(', ')}`);
  checkWhen(where, l.when, person);
  checkText(where, l);
}

// ---- Per person ----
const coverage = [];
for (const [key, file] of Object.entries(TALK)) {
  const W = `${key}.js`;
  if (file.id !== key) err(W, `id is ${file.id}, expected ${key}`);
  for (const k of Object.keys(file)) if (!FILE_FIELDS.includes(k)) err(W, `unknown top-level field ${k}`);
  if (!NPCS[key] && !VILLAGERS.some((v) => v.name.toLowerCase() === key)) warn(W, `${key} isn't in npcs.js, so nobody can talk to them yet`);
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
    if (!b.opens && !b.gate) err(where, 'a beat needs `opens` (clock) or `gate` (waits for you)');
    if (b.opens && b.gate) err(where, 'a beat has `opens` or `gate`, not both');
    if (b.opens) {
      const o = b.opens;
      if (o.flag != null && !flagKnown(o.flag)) err(where, `opens on flag ${o.flag}, which nothing sets (and isn't a future chapter flag)`);
      if (o.flag == null && o.day == null && o.quest == null) err(where, '`opens` needs a flag, a quest or a day');
      if (o.quest != null && !QUESTS[o.quest]) err(where, `opens after quest ${o.quest}, which doesn't exist`);
      if (!b.missed) warn(where, 'clock beats need a `missed` line, told if you weren\'t around');
      if (b.closes?.flag && !flagKnown(b.closes.flag)) err(where, `closes on flag ${b.closes.flag}, which nothing sets`);
    }
    checkWhen(where, b.gate, key); checkWhen(where, b.when, key);
    if (typeof b.say !== 'string' && !Array.isArray(b.then)) err(where, 'needs `say` (or a `then` scene)');
    if (!b.bark) warn(where, 'every beat needs a `bark`');
    if (!b.more?.length) warn(where, 'every beat needs two or three `more` lines');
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
  const hourOk = (h) => { const c = x.when?.['time.hour']; if (c == null) return true; const conds = (Array.isArray(c) ? c : [c]).map(parseCond); return conds.some((cc) => ({ '=': h === cc.val, '!=': h !== cc.val, '>=': h >= cc.val, '<=': h <= cc.val, '>': h > cc.val, '<': h < cc.val })[cc.op]); };
  let meet = false;
  // Townsfolk are out from 06:00 to 22:00.
  for (let h = 6; h <= 21 && !meet; h++) if (hourOk(h) && x.who.every((w) => spotAt(w, h) === x.where)) meet = true;
  if (!meet) err(where, `${x.who.join(' and ')} are never at ${x.where} together at those hours`);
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
console.log(`Room styles: ${Object.keys(STYLES).length} (${Object.values(STYLES).map((x) => x.name).join('; ')}).`);
const noBeats = coverage.filter((r) => !r.beats).map((r) => r.who);
if (noBeats.length) console.log(`No story beats yet: ${noBeats.join(', ')}.`);
if (notes.length) console.log('\nNotes:\n  ' + notes.join('\n  '));
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ` + warnings.join('\n  '));
if (errors.length) { console.log(`\n${errors.length} error(s):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log(`\nPassed${warnings.length ? ' with warnings' : ''}.`);
