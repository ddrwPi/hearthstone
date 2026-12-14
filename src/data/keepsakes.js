// Keepsakes (HOUSE_PLAN.md §5): the things that come to stay in the house. Each is earned once, has one fixed
// spot, and can be looked at to be told where it came from. They appear by themselves; one whose spot the house
// does not have yet waits (`tier`) and appears when the house grows. The engine is src/systems/keeps.js, the
// spots are in src/world/interiors.js, and tools/talk_lint.mjs reads every line here.
//
// No imports, like data/hearth.js. Text only, and all of it can play in Chapter 1, so the same rules hold: no
// later chapter's names, nothing about who the Warden was or what the hearth keeps.
//
//   name   : what the prompt and the toast call it
//   spot   : which place it belongs to. Things that share a spot are looked at together (SPOTS below)
//   tier   : the house level from which that spot exists
//   caseFrom : the house level from which it is kept in the display case instead (the Manor has one)
//   earned : (save) => has it been earned? Left out for the koi, which is given on the catch itself
//   from   : the guest who brings it to their first supper; `gift` is what plays at that table before they go
//   lines  : the look-at, a list or (save) => list
//   art    : its sprite (public/sprites/flora); `box` is drawn where one is missing, [width, height, depth, surface] (props.js)
const RANK_NAMES = { E: 'E', D: 'D', C: 'C', B: 'B', A: 'A', S: 'S' };
const hosted = (id) => (s) => !!s.home?.hosted?.[id];
const named = (s) => Object.values(s.appraised || {}).filter(Boolean).length;

export const KEEPSAKES = {
  // ---------------------------------------------------------------- brought to a first supper
  turnip_jar: {
    name: 'Jar of Pickled Turnips', spot: 'mantel', tier: 1, from: 'tobin', earned: hosted('tobin'), art: 'keep_jar', box: [0.2, 0.3, 0.2, 'crystal'],
    gift: [
      ['narrator', 'Before he goes, Tobin takes a jar out of his coat and stands it on the mantel: turnips, pickled, the lid sealed with wax.'],
      ['tobin', "That's for the house, not the pot. Don't open it till you need it."]],
    lines: [
      "A jar of pickled turnips, the lid sealed with wax and Tobin's thumbprint.",
      'He would not say what needing it looks like. You suspect he does not know either, and put it there in case.'],
  },
  moonpetal_pot: {
    name: 'Potted Moonpetal', spot: 'sill', tier: 1, from: 'lio', earned: hosted('lio'), art: 'keep_moonpetal', box: [0.24, 0.34, 0.2, 'leaves'],
    gift: [
      ['narrator', 'Lio has had a clay pot in her lap all evening. She carries it to the windowsill and turns it twice before she is happy with it.'],
      ['lio', "It's a moonpetal. I grew it in soil from your garden, so really it's yours. It kept leaning this way. I think it wants to live here. Is that silly? It's a bit silly."]],
    lines: [
      'A moonpetal in a clay pot, grown in soil from your own garden. Lio turned it twice before she would leave it.',
      'It opens a little after dark, when the fire is low. It leans toward the hearth, not the window.'],
  },
  fire_irons: {
    name: 'Fire Irons', spot: 'irons', tier: 1, from: 'garrick', earned: hosted('garrick'), art: 'keep_irons', box: [0.26, 0.95, 0.2, 'metal'],
    gift: [
      ['narrator', 'Garrick came up the road with something long under his arm, wrapped in sacking. He stands it by the hearth now and pulls the sacking off: a poker, tongs and a shovel, on a stand.'],
      ['garrick', "You've been poking that fire with a stick. I've seen the stick. Don't thank me."]],
    lines: [
      'A poker, tongs and a shovel on an iron stand. Plain work, and heavier than they look.',
      "Garrick's mark is stamped on the underside of the stand, where you would have to go looking to find it."],
  },
  reading_lamp: {
    name: 'Reading Lamp', spot: 'bedside', tier: 1, from: 'mira', earned: hosted('mira'), art: 'keep_lamp', box: [[0.5, 0.5, 0.45, 'wood'], [0.22, 0.42, 0.22, 'roof_teal', 0.5]], // on its own small table
    gift: [
      ['narrator', 'Mira has kept a parcel under her chair all evening. She puts it on the table with both hands: a reading lamp with a green shade.'],
      ['mira', "I told myself I'd bring nothing. I panicked. It's a lamp. For reading in bed. I signed for it, it's all in order, please don't look at the form."]],
    lines: [
      'A reading lamp with a green shade, the kind the Bureau issues one to a desk.',
      "The requisition tag is still tied to it, filled in, in full, in Mira's hand. Purpose: reading. Location: not the Bureau."],
  },
  whetstone: {
    name: 'Whetstone', spot: 'mantel', tier: 1, from: 'sable', earned: hosted('sable'), art: 'keep_whetstone', box: [0.3, 0.09, 0.14, 'stone_dark'],
    gift: [
      ['narrator', 'At some point in the evening Sable took out a whetstone and put an edge on your kitchen knife, without asking and without losing her place in what she was saying. When she stands to go, the whetstone stays on the mantel.'],
      ['sable', "Your knife was an insult to the food. Leave the stone there. I'll ask when I want it."]],
    lines: [
      'A whetstone, worn hollow down the middle by years of the same blade.',
      'Sable left it here the first night she ate at your table. She has not asked for it back. You have not offered.'],
  },
  // ---------------------------------------------------------------- earned out in the world
  rift_cinder: {
    name: 'Rift Cinder', spot: 'mantel', caseFrom: 3, tier: 1, earned: (s) => !!s.flags?.warden_defeated, art: 'keep_cinder', box: [0.18, 0.14, 0.16, 'chaos_glow'],
    lines: (s) => [
      s.home.level >= 3 ? 'Under the glass, on a square of red cloth of its own among the odds and ends: a cinder from the floor of the Crimson Rift, no bigger than your thumb.' : 'A cinder from the floor of the Crimson Rift, no bigger than your thumb.',
      'It was warm when you picked it up, the day the rift closed. It is still warm. You have stopped checking.'],
  },
  rank_cert: {
    name: 'Rank Certificate', spot: 'wall', tier: 1, earned: (s) => !!RANK_NAMES[s.rank], art: 'keep_cert', box: [0.5, 0.38, 0.04, 'timber'],
    lines: (s) => [
      `A certificate from the Bureau of Ascendancy, framed. Rank ${RANK_NAMES[s.rank] || 'E'}, entered by M. Ashdown, Assessor.`,
      'There is a very small ink dot after her name. It began as something else and was made into a full stop.'],
  },
  trial_pennant: {
    name: 'Trial Pennant', spot: 'wall', tier: 1, earned: (s) => (s.trials?.best || 0) >= 5, art: 'keep_pennant', box: [0.32, 0.8, 0.04, 'roof_red'],
    lines: [
      'The pennant of the trial ring, five knots in its cord, one for each trial.',
      'They give one to whoever clears the last. The cloth still smells of the dust of the ring.'],
  },
  gate_token: {
    name: 'Gate Token', spot: 'wall', tier: 1, earned: (s) => Object.values(s.gates?.clears || {}).some((n) => n > 0), art: 'keep_token', box: [0.16, 0.16, 0.05, 'metal'],
    lines: [
      'A stamped brass token on a peg: the first gate you walked back out of.',
      'The Gate Chamber presses one on everybody who comes out of their first. Proof, the guard says, for the day you stop believing it.'],
  },
  koi_board: {
    name: 'Mounted Koi', spot: 'wall', tier: 1, art: 'keep_koi', box: [0.8, 0.3, 0.05, 'plaza'],
    lines: [
      'A board cut to the outline of the first moon koi you landed, traced round the fish itself that night and painted pale.',
      'It is bigger than anybody believes. That is why you traced it.'],
  },
  curio_shelf: {
    name: 'Curio Shelf', spot: 'shelf', tier: 2, earned: (s) => named(s) >= 5, art: 'curioshelf', box: [1.3, 1.9, 0.5],
    lines: (s) => [
      `A shelf for what has come back from the Appraisal Office with a name: ${named(s)} kinds of find so far, and the ticket from each, in the appraiser's small, furious hand.`,
      'The ones you sold are here too, as tickets. It turns out you kept those.'],
  },
  pet_basket: {
    name: 'Pet Basket', spot: 'basket', tier: 2, earned: (s) => !!s.pets?.owned?.length, art: 'keep_basket', box: [0.7, 0.24, 0.55, 'barrel'],
    lines: [
      'A basket by the fire, with an old blanket folded into it.',
      'It has been slept in. Whoever it was is not admitting to it.'],
  },
};

// The places keepsakes share: what the look-at is called when more than one thing is there.
export const SPOTS = { mantel: 'Mantel', wall: 'Keepsakes on the Wall' };

export const keepHas = (s, id) => !!s?.home?.keeps?.includes(id);
export const keepIf = (id) => (s) => keepHas(s, id);
// What is at a spot, in the order it was listed above.
const spotOf = (s, id) => { const k = KEEPSAKES[id]; return k.caseFrom && s.home.level >= k.caseFrom ? 'case' : k.spot; };
export const keepsAt = (s, spot) => Object.keys(KEEPSAKES).filter((id) => keepHas(s, id) && spotOf(s, id) === spot);
export const keepLines = (s, id) => { const L = KEEPSAKES[id].lines; return typeof L === 'function' ? L(s) : L; };
// The look-at for a spot: named for the one thing there, or for the place if there are several.
export function spotRead(s, spot, at = {}) {
  const ids = keepsAt(s, spot); if (!ids.length) return null;
  return { name: ids.length === 1 ? KEEPSAKES[ids[0]].name : SPOTS[spot] || KEEPSAKES[ids[0]].name, label: 'Look', lines: ids.flatMap((id) => keepLines(s, id)), ...at };
}

// The Manor's display case, before there is anything that deserves it (the drawn case already has things in it).
export const CASE_EMPTY = ['A glass case on turned legs. You have put a few odds and ends in it, for the look of the thing.', 'Nothing in it has a story yet. A house this size expects you to have done something worth putting under glass.'];

// What the toast says of a new one: where it is, or what it is waiting for.
export const KEEP_TOAST = {
  now: (name) => `New keepsake at home: ${name}`,
  ruin: (name) => `Keepsake earned: ${name}. It needs a mended house.`,
  small: (name) => `Keepsake earned: ${name}. It needs a bigger house.`,
  many: (placed, waiting) => placed ? `${placed} keepsakes have found their places at home.${waiting ? ` ${waiting} more need a bigger house.` : ''}` : `${waiting} keepsakes earned. They need a mended house.`,
};
