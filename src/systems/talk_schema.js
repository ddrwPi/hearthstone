// Talk system rules shared by the game and tools/talk_lint.mjs: every fact a line may test, how a `when`
// condition is read, and the fields a line may carry. Its only import, data/calendar.js, has none, so Node can
// load it. Spec: TALK_SYSTEM.md.

import { FESTIVALS } from '../data/calendar.js';
export const FESTIVAL_IDS = Object.keys(FESTIVALS);
export const WEEKDAYS = ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'];
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const MOODS = ['bright', 'fine', 'low', 'busy'];
export const RANK_ORDER = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

// Every fact a line can test. `type` is num, str or bool; `values` lists the only strings a str fact can hold,
// so the lint script can catch `'time.weather': 'snow'`.
export const FACTS = {
  'time.hour': { type: 'num', note: '6 to 25: the day runs to 02:00, so 1 AM is 25' },
  'time.weekday': { type: 'str', values: WEEKDAYS },
  'time.season': { type: 'str', values: SEASONS },
  'time.day': { type: 'num', note: 'day of the season, 1 to 30' },
  'time.dayCount': { type: 'num', note: 'days since the game began; the first morning is 1' },
  'time.year': { type: 'num' },
  'time.weather': { type: 'str', values: ['sun', 'cloud', 'rain'] },
  'time.festival': { type: 'str', values: FESTIVAL_IDS, note: 'the festival held today (data/calendar.js), or absent' },
  'time.festivalDay': { type: 'str', values: FESTIVAL_IDS, note: "the festival whose date today is, held or not (a lapsed one people remember)" },
  'place.map': { type: 'str', note: "the speaker's map" },
  'place.spot': { type: 'str', note: "the speaker's current schedule spot (a waypoint name)" },
  'story.chapter': { type: 'num', note: 'highest chapter started: 1, or N once flag chN_started is set' },
  'story.arc': { type: 'num', note: '1 for Ch 1–3, 2 for Ch 4–7, 3 for Ch 8–10' },
  'you.rank': { type: 'str', values: RANK_ORDER },
  'you.level': { type: 'num' },
  'you.hpPct': { type: 'num', note: '0 to 1' },
  'you.gold': { type: 'num' },
  'you.home': { type: 'num', note: 'homestead level' },
  'you.weapon': { type: 'str', note: 'equipped weapon item id' },
  'you.brought': { type: 'num', note: 'people recruited to live in town (0 until recruitment is built)' },
  'you.company': { type: 'str', note: 'the id of the friend walking with you today, if any' },
  'you.newWeapon': { type: 'bool', note: 'the weapon you carry was new to them today or yesterday' },
  'you.pet': { type: 'str', values: ['cat', 'dog', 'rabbit'], note: 'the animal walking with you, or absent' },
  'npc.hearts': { type: 'num', note: '0 to 10' },
  'npc.mood': { type: 'str', values: MOODS, note: "today's mood, rolled each morning (systems/life.js)" },
  'npc.awayDays': { type: 'num', note: 'days since you last talked to them; absent if you never have' },
  'npc.beat': { type: 'str', note: 'their current story beat id, or absent' },
  'npc.met': { type: 'bool' },
  'npc.talks': { type: 'num', note: 'conversations you\'ve had with them before this one' },
  'npc.saidToday': { type: 'bool', note: 'you already talked to them today (before this conversation)' },
  'npc.giftToday': { type: 'bool' },
  // Step 4g, the romance road (WORLD_PLAN.md §7, systems/romance.js)
  'npc.turn': { type: 'str', values: ['more', 'kin', 'later'], note: 'your answer at their turn (5 hearts): something more, family, or not yet; absent before it' },
  'npc.vow': { type: 'str', values: ['love', 'kin'], note: 'the Hearthbond you swore with them, or absent' },
  'npc.courting': { type: 'bool', note: 'you said something more at their turn, they are at 6+ hearts, and no romantic vow is sworn with anyone' },
  'npc.livesWithYou': { type: 'bool', note: 'your Hearthbond, moved into your house' },
  'you.partner': { type: 'str', note: 'the id of your romantic Hearthbond, or absent' },
  'town.festivalsRestored': { type: 'num', note: '0 until festivals are built' },
};

// Families of facts named by a prefix.
export const PREFIX_FACTS = {
  'flag.': { type: 'bool', note: 'any save flag' },
  'you.courting.': { type: 'bool', note: 'you are currently courting the named NPC' },
  'ss.': { type: 'num', note: 'side-story step reached (story/side_stories.md); 0 if not started' },
  'quest.': { type: 'str', values: ['active', 'done'], note: 'absent if never started' },
  'npc.knows.': { type: 'str', values: ['saw', 'heard'], note: 'the newest memory of that type from the last 14 days' },
  'town.open.': { type: 'bool', note: 'a town district is open (market, artisan, gatequarter, gardens, residential, leisure, coach, combat)' },
};

export function factDef(key) {
  if (FACTS[key]) return FACTS[key];
  for (const [p, d] of Object.entries(PREFIX_FACTS)) if (key.startsWith(p) && key.length > p.length) return d;
  return null;
}

// ---- Conditions ----
// A `when` object: every key must pass. A plain value means equals; '>=5', '<=5', '>5', '<5', '!=x' compare;
// an array means any of its entries; '!' means absent or false (so does a plain `false`).
const OPS = ['>=', '<=', '!=', '>', '<'];

export function parseCond(v) {
  if (Array.isArray(v)) return { any: v.map(parseCond) };
  if (v === '!' || v === false) return { absent: true };
  if (typeof v === 'string') {
    for (const op of OPS) if (v.startsWith(op)) {
      const rest = v.slice(op.length).trim();
      const num = rest !== '' && !isNaN(+rest) ? +rest : null;
      return { op, val: num ?? rest, num: num !== null };
    }
  }
  return { op: '=', val: v };
}

export function testCond(got, cond) {
  if (cond.any) return cond.any.some((c) => testCond(got, c));
  if (cond.absent) return got === undefined || got === null || got === false;
  if (got === undefined || got === null) return cond.op === '!=';
  switch (cond.op) {
    case '=': return got === cond.val;
    case '!=': return got !== cond.val;
    case '>=': return got >= cond.val;
    case '<=': return got <= cond.val;
    case '>': return got > cond.val;
    case '<': return got < cond.val;
  }
  return false;
}

const parsed = new WeakMap();
// Every condition in a `when`, with whether it passed. Used by the selector and the debug overlay.
export function checkWhen(when, facts) {
  if (!when) return [];
  let p = parsed.get(when);
  if (!p) { p = Object.entries(when).map(([k, v]) => [k, v, parseCond(v)]); parsed.set(when, p); }
  return p.map(([key, want, c]) => ({ key, want, got: facts[key], ok: testCond(facts[key], c) }));
}
export const passes = (when, facts) => checkWhen(when, facts).every((c) => c.ok);
// How specific a line is: the number of facts it tests (a `mood` field counts as one).
export const specificity = (line) => (line.when ? Object.keys(line.when).length : 0) + (line.mood ? 1 : 0);

// ---- Content shape ----
export const LINE_FIELDS = ['id', 'when', 'say', 'then', 'more', 'once', 'cooldown', 'weight', 'sets', 'mood', 'group', 'who'];
export const BEAT_FIELDS = ['id', 'opens', 'closes', 'gate', 'when', 'say', 'then', 'more', 'missed', 'bark', 'sets', 'size', 'feel'];
export const EXCHANGE_FIELDS = ['id', 'who', 'where', 'when', 'lines', 'cooldown'];
export const FILE_FIELDS = ['id', 'gossipDelay', 'gossipMinSize', 'temper', 'beats', 'react', 'situational', 'greet', 'smalltalk', 'about', 'topicNames', 'barks'];
export const LINE_GROUPS = ['react', 'situational', 'greet', 'smalltalk', 'barks'];
export const MISSED_DAYS = 7; // a missed beat is told only in the week after its window closes; then it lapses
export const COOLDOWN = { react: 0, situational: 7, greet: 7, smalltalk: 7, about: 7, barks: 2 };

// Flags for chapters that aren't built yet. A beat or line may wait on these; it simply never plays until the
// chapter ships. Anything else a line names must be a flag the game actually sets.
export const FUTURE_FLAGS = [];
for (let n = 2; n <= 10; n++) FUTURE_FLAGS.push(`ch${n}_started`, `ch${n}_done`);

// Words that give away a mystery, and the first chapter allowed to say them (story/mysteries.md and the
// chapter outlines in story/main_story.md). A line using one must be gated to that chapter or later, by
// story.chapter, story.arc, or a chN_started / chN_done flag. Case-sensitive, whole words.
export const REVEALS = [
  { word: 'Keeper', ch: 2, why: 'Thessaly explains Keepers (Ch 2). "Hearthkeeper" as Tobin\'s fairy tale is fine.' },
  { word: 'Keepers', ch: 2, why: 'as above' },
  { word: 'Thessaly', ch: 2, why: 'she comes out of the tower in Ch 2' },
  { word: 'Lisle', ch: 2, why: 'arrives on the Gale-day wagon, Ch 2' },
  { word: 'Calloway', ch: 2, why: 'arrives on the Gale-day wagon, Ch 2' },
  { word: 'Percy', ch: 2, why: 'arrives on the Gale-day wagon, Ch 2' },
  { word: 'Gaunt', ch: 2, why: 'arrives in Ch 2' },
  { word: 'Soot', ch: 2, why: "Bram's cat is named early in Ch 2" },
  { word: 'Kindlestone', ch: 3, why: 'the stolen stone is traced in Ch 3' },
  { word: 'Hearthroll', ch: 3, why: 'Tobin finds it in his attic, Ch 3' },
  { word: 'Cinderling', ch: 3, why: 'Ch 3 boss' },
  { word: 'Heartstone', ch: 4, why: "what the crystals are made of (Ch 4)" },
  { word: 'Isolde', ch: 4, why: 'her lab, Ch 4' },
  { word: 'Edmund', ch: 4, why: 'the Records Hall, Ch 4' },
  { word: 'Rook', ch: 4, why: 'Arc II villain' },
  { word: 'Vesper', ch: 4, why: 'met at the Spire, Ch 4' },
  { word: 'Otti', ch: 4, why: 'arrives as a defector, Ch 4' },
  { word: 'Kestrel Four', ch: 5, why: 'Kestrel Ford, Ch 5' },
  { word: 'Dane', ch: 5, why: 'the Ashen Warden, Ch 5' },
  { word: 'Hollowing', ch: 6, why: 'Ch 6' },
  { word: 'hollowing', ch: 6, why: 'Ch 6' },
  { word: 'Singing Well', ch: 6, why: 'the fountain hums, Ch 6' },
  { word: 'Elin', ch: 8, why: "Sable's name, Larkspur, Ch 8" },
  { word: 'Larkspur', ch: 8, why: 'Ch 8' },
  { word: 'Junie', ch: 8, why: "Vesper's daughter, Ch 8" },
];
export const arcOf = (ch) => (ch <= 3 ? 1 : ch <= 7 ? 2 : 3);
