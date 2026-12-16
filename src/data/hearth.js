// The words of the house: the System's morning line, and Bram's things (further down). No imports, so the maps,
// the homestead and the game can all read it.
// What the System says on waking in your own house (HOUSE_PLAN.md §3). One line a morning, about the hearth.
// Chapter 1 register: Bureau words and capitals, a report and not a welcome. It says "the hearth" and never what
// the hearth keeps, and it names nobody. Text only: none of these are voiced.
export const HEARTH_MORNING = {
  // By house level; a level with two lines takes turns by the day.
  level: [
    ['Hearth status: COLD. Rest quality: POOR. No benefit recorded.'],
    ['Hearth status: LIT. Output: LOW. Steady through the night.', 'Hearth status: LIT. One fire. One Host. Recorded.'],
    ['Hearth status: LIT. Output: MODERATE. Heat recorded in the upper room.', 'Hearth status: LIT. Banked at dusk, burning at dawn. No fault found.'],
    ['Hearth status: LIT. Output: HIGH. Reading exceeds the scale for a domestic fire.', 'Hearth status: LIT. Output: HIGH. Every room recorded as warm.'],
  ],
  // Chapter 2 (CHAPTER2_PLAN.md): the same report, and now it compares. "Still clinical, worried about
  // temperatures" (story/mysteries.md). It still says "the hearth" and names nobody.
  level2: [
    ['Hearth status: COLD. Temperature within: as without. No benefit recorded.'],
    ['Hearth status: LIT. Temperature within: steady. Temperature without: lower than yesterday.', 'Hearth status: LIT. One fire, holding. Reading beyond the door: falling.'],
    ['Hearth status: LIT. Temperature within: steady on both floors. Without: falling.', 'Hearth status: LIT. The difference between this house and the lane has widened. Recorded.'],
    ['Hearth status: LIT. Output: HIGH. Heat is leaving by the door and is not coming back.', 'Hearth status: LIT. Every room warm. The readings outside do not agree with the season.'],
  ],
  // What happened the day before comes first (save.home.day, set by supper, the Warden's Core and keepsakes).
  core: 'Hearth status: LIT. Anchor accepted by the fire. Output: CHANGED.',
  supper: 'Hearth status: LIT. Output above baseline. Cause: company at the table.',
  supper2: 'Hearth status: LIT. Temperature rose at the table last night. Cause: company.',
  // Once the lantern has told you whose house this is (Chapter 2, flag bram_known): it names what it keeps.
  known: ['Ember seal: held. Keeper: none. Host: present. Temperature within: holding.', 'Ember seal: held. The house is warmer than the town by more than the fire explains.'],
  keep: 'Hearth status: LIT. New object recorded in the house. Significance: NOT MEASURABLE.',
  // Added when the night earned the rest bonus (any mended house).
  rested: 'Host rested: maximum HP +10%, quicker step until next sleep.',
  restedCore: 'Host rested: maximum HP and RP +10%, quicker step until next sleep.',
};

// The morning line for a house at `level`, on `day`, after a day in which `did` happened. `core` is save.home.core:
// with the Warden's Core in the fire a night's rest restores RP as well. `ch` is the chapter the story is in.
export function hearthMorning(level, day, did = {}, core = null, ch = 1, known = false) {
  const M = HEARTH_MORNING, levels = ch >= 2 ? M.level2 : M.level, pool = known && level >= 1 ? M.known : levels[level] || levels[0];
  const line = did.core ? M.core : did.keep ? M.keep : did.supper ? (ch >= 2 ? M.supper2 : M.supper) : pool[day % pool.length]; // the rarer thing first
  return level >= 1 ? `${line} ${core === 'hearth' ? M.restedCore : M.rested}` : line;
}

// ---------------------------------------------------------------- Bram's things (HOUSE_PLAN.md §2, §3)
// Everything below is narrator or System text for Chapter 1, text only. What it must not give away
// (story/mysteries.md): who the Warden was, what the hearth keeps, and the cat's name. The town already calls the
// house "Bram's place", so his name can be said; what became of him cannot.

// The fire, looked at. With the core laid in it the fire is a deeper gold (the rift's light "turns gold" when
// the Warden falls, story.js).
const FIRE_LOOK = [null,
  'The fire is small and steady. The stones round it are older than the walls.',
  'The fire fills the grate now. You can feel it from the foot of the stairs.',
  'The great hearth. The fire in it does not seem to mind how much wood it is given. The stones at the back are older than the walls.',
];
export function hearthLines(s, tier) {
  if (s.flags?.bram_known && s.home.core === 'hearth') return ['The fire burns a deep, even gold. Bram is in it, or what was left of him to give.', 'It is not a sad fire. It is the warmest thing in the house, and the stones under it are older than the town.'];
  if (s.flags?.bram_known) return [FIRE_LOOK[tier] || FIRE_LOOK[1], 'Under this fire, down through the floor, the watch-fire stones. Bram kept it lit for forty years. Now you do.'];
  if (s.home.core === 'hearth') return ['The fire burns a deep, even gold and asks for very little wood.', 'Among the coals something round and dark lies still. It does not look like a thing that is burning. It looks like a thing that is home.'];
  return [FIRE_LOOK[tier] || FIRE_LOOK[1]];
}

// The same, in a few words, for the head of the cooking panel (the fire cannot be looked at while you cook at it).
export function hearthSub(s, tier) {
  if (s.home.core === 'hearth') return 'A deep gold fire, with something dark and still among the coals.';
  return [null, 'A small, steady fire.', 'A full grate.', 'The great hearth.'][tier] || 'A small, steady fire.';
}

// Bram's chair: in every tier, always turned to the fire. Its lines move on with Chapter 1. It is the planted
// answer to "Something inside remembers you" (mysteries.md:21), so it notices and never explains.
export function chairLines(s) {
  const f = s.flags || {}, h = s.home, heard = !!s.quests?.active?.q_rift?.done?.[0];
  if (f.bram_known) return h.core === 'hearth' ? [ // Chapter 2: you know whose chair it is
    "Bram's chair. Bram Oakes, who walked into the wood with a lantern and held the rift shut for ten years.",
    'You sit in it, for the first time. The fire with him in it is warm on your shins. It seems right.']
    : ["Bram's chair. Bram Oakes, who walked into the wood with a lantern and held the rift shut for ten years.",
      "You sit in it, for the first time, for a minute. It does not fit you. You don't think it minds."];
  if (h.level === 0) return [
    'A high-backed chair, still turned toward the cold grate. Ten winters of rain have been at it. The seat is worn to the shape of somebody.',
    "In town they call this Bram's place. This would be Bram's chair."];
  if (h.core === 'hearth') return [
    "Bram's chair, in front of a fire gone deep gold. The seat is warm, as if somebody has only just got up.",
    'You still have not sat in it.'];
  if (h.core === 'blade') return [
    "Bram's chair faces the fire. You have taken to standing the blade in the corner beside it when you come in.",
    'It is a foolish thing to do for a sword. You do it every evening.'];
  if (f.warden_defeated) return [
    "Bram's chair is where it was. The house is quieter since the rift closed, like a breath let go.",
    s.inv?.some((i) => i.id === 'warden_core') ? 'The thing in your pack beats a little faster in this corner of the room. You notice it, and then you stop noticing.' : 'You catch yourself nodding to it when you come in.'];
  if (heard) return [
    "Bram's chair faces the fire, as it has for longer than you have been alive.",
    'Something inside remembers you, the System said at the rift. You could not say why you think of that here.'];
  return [
    "Bram's chair, dried out and set back where its feet have marked the boards. It faces the fire.",
    "You have not sat in it. Nobody has said you can't."];
}

// The cellar hatch: there from the cottage on, and shut. Chapter 2 opens it.
export const HATCH_LINES = [
  'A hatch in the boards by the west wall, with an iron ring. The wood has swollen tight in its frame.',
  'You pull until your shoulders complain. It does not move. Whatever Bram kept down there has kept ten years, and will keep a while longer.',
];

// The Warden's Core at the hearth. The System may say three things about it and no more: it is an anchor, a
// person held it, they have finished holding.
export const CORE = {
  hint: "Object in Host's possession: ANCHOR. The hearth has noticed.",
  menu: 'The thing in your pack is beating faster. The fire has leaned toward you.',
  intro: [
    ['narrator', "You take the Warden's Core out of your pack. It is warm, and it beats, slowly, like something asleep. The fire leans toward it."],
    ['system', 'Object identified: ANCHOR.'],
    ['system', 'A person held it. For a long time.'],
    ['system', 'They have finished holding.'],
    ['system', 'The hearth will take it, and will not give it back. A forge will take it also. Host to decide.'],
  ],
  lay: [
    ['narrator', 'You set it down among the coals. It does not burn. It settles, the way a stone settles into a riverbed, and the slow beat inside it stops.'],
    ['narrator', 'The fire draws a breath. When it lets go, the flames have turned a deeper gold, and the room is warmer than a fire that size can account for.'],
    ['system', 'Anchor accepted. Hearth output: CHANGED.'],
    ['system', 'Rest benefit amended: maximum RP +10% after a night under this roof.'],
  ],
  keep: [
    ['narrator', 'You close your hand round it and put it back in your pack. The fire settles.'],
    ['system', 'Anchor retained. The workbench lists a Riftsteel Blade.'],
  ],
};

// The black cat. Once the house is mended she turns up on some days: on the roof, or asleep by the fire if the
// core lies in it (and then on wet days too). On those days the sill of the shut cottage is empty. Returns
// 'roof', 'fire' or null. She is never named here: her name is Chapter 2's.
export function sootAt(s) {
  const h = s?.home; if (!h || h.level < 1) return null;
  let x = Math.imul(s.time.day ^ 0x9e37, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  const rain = s.time.weather === 'rain', comes = (x >>> 0) % 5 < 2; // about two days in five, in no order a person could learn
  if (h.core === 'hearth') return comes || rain ? 'fire' : null;
  return comes && !rain ? 'roof' : null;
}
const CAT = {
  roof: [
    ['There is a black cat on your roof, on the warm slates by the chimney. Nobody asked her.',
      'She is the size and the colour of the cat on the sill of the shut cottage. She looks at the house the way that one looks at everybody: as if she is keeping count.'],
    ['The black cat is on the ridge again. She watches the chimney smoke for a while, and seems to find it adequate.',
      'She does not come down. You get the feeling she knows the way.'],
  ],
  fire: [
    ['The black cat is asleep on the hearthstone, in the one spot where the warmth is best. She found it without looking.',
      'You are not to pick her up. She has made that clear without waking.'],
    ['She opens one eye, confirms it is only you, and shuts it.',
      'She sleeps facing the chair.'],
  ],
};
// Once Tobin has told you her name (Chapter 2, flag soot_named).
const SOOT = {
  roof: [['Soot is on your roof, on the warm slates by the chimney, keeping count.', "Ten years on a stranger's sill waiting for this house to be worth coming home to. She seems to think it nearly is."],
    ['Soot is on the ridge. She looks down at you, and then at the chimney smoke, and finds both adequate.', 'She knows the way down. She does not need it yet.']],
  fire: [['Soot is asleep on the hearthstone, in the one spot where the warmth is best. Bram named her for the state of his hearth rug. It shows.', 'You are not to pick her up.'],
    ['Soot opens one eye, confirms it is only you, and shuts it.', 'She sleeps facing the chair.']],
};
export const catLines = (s, where) => (s.flags?.soot_named ? SOOT : CAT)[where][s.time.day % 2];
export const SILL = {
  cat: 'The shutters are closed. A cat watches you from the sill and does not think much of what it sees.',
  soot: 'The shutters are closed. Soot watches you from the sill: her old post, for the days she is not at yours.',
  empty: 'The shutters are closed. The sill is empty. There is a worn patch on it the size of a cat.',
};

// The Warden's Core at the hearth once you know whose it was (Chapter 2): the same choice, said plainly.
export const CORE_KNOWN = [
  ['narrator', "You take the Warden's Core out of your pack. It is warm, and it beats, slowly, like something asleep. The fire leans toward it."],
  ['system', 'Object identified: ANCHOR. Holder: Bram Oakes, ten years.'],
  ['system', 'He has finished holding.'],
  ['system', 'The hearth will take him back, and will not give him up again. A forge will take him also. Host to decide.'],
];
