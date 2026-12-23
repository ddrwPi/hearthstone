// The land outside the town (WORLD_PLAN.md §2 to §4): what each area holds and what it says.
// Draft text for Drew to revise (tone: story/README.md, "Tone rules for writers").
//
// Save: `save.land` (systems/land.js, landDefaults):
//   areas[id] = { hearth: 0 cold | 1 cleared | 2 lit, rift: 0 open | day it closed, view: bool, secret: bool }
//   areas.millwater also keeps wheel, flourDay and cave (unset, 'penny' or 'open'). Its secret is the bread shelf.
//   names     = [nameId, ...]       names read aloud, in the order read: the player's own Hearthroll
//   fragments = [fragmentId, ...]   Hearth Fragments found, in the order found
//   hollow    = { from: day, stones: 0..7, stoneDay: day }   the Crimson Hollow healing, and Bram's cairn
//   seen[id]  = [rowBits, ...]     which cells of an area's map you have walked near (SEEN_CELL tiles a side), for Bram's map
//   lantern   = bool               Bram's lantern raised (it stays up between visits)
//
// An area is THIN until its hearth is lit, KEPT once it is, and HELD once its rift is closed and every name in it
// has been read as well (WORLD_PLAN.md §4).

// Each area, keyed by its map id.
export const AREAS = {
  forest: {
    name: 'The Whisperwood', seal: 'ember', hearthFragment: 'ember_camp', lookoutFragment: 'ember_lookout',
    // what the System calls the camp in the waypoint list once its hearth is lit
    camp: { label: "The charcoal-burners' camp", entry: 'camp' },
    names: ['merrow', 'crow'], // every name to read before it is held
    // Places on Bram's map, in the map's own tiles; each shows once you have walked near it.
    marks: [
      { id: 'road', label: 'To Emberhollow', x: 60, z: 24.5, icon: 'road' },
      { id: 'camp', label: "Charcoal-burners' camp", x: 30, z: 40, icon: 'hearth' },
      { id: 'ruin', label: 'The Merrow house', x: 14.5, z: 37, icon: 'ruin' },
      { id: 'knoll', label: "Burners' Knoll", x: 55, z: 6.5, icon: 'view' },
      { id: 'rift', label: 'Wild rift', x: 49.5, z: 42.2, icon: 'rift' },
      { id: 'hollow', label: 'The Crimson Hollow', x: 11, z: 7, icon: 'hollow' },
      { id: 'ford', label: 'The ford', x: 36.5, z: 44.5, icon: 'ford' },
      { id: 'crow', label: 'A stone by the ford', x: 41.6, z: 42.6, icon: 'stone' },
      { id: 'west', label: 'Deepwood (E)', x: 1, z: 23.5, icon: 'road' },
      { id: 'yard', label: 'Timber yard', x: 16.5, z: 54.6, icon: 'ruin' },
      { id: 'pond', label: 'Fishing pond', x: 50, z: 60, icon: 'ford' },
      { id: 'mill_west', label: 'Millwater', x: 27, z: 73, icon: 'road' },
      { id: 'mill_east', label: 'Millwater', x: 44, z: 73, icon: 'road' },
    ],
  },
  millwater: {
    name: 'Millwater', seal: 'ember', hearthText: 'millHearth', lookoutText: 'ridge',
    camp: { label: 'The old mill', entry: 'mill' },
    names: ['vale'],
    marks: [
      { id: 'wood_west', label: 'Whisperwood', x: 27, z: 2.6, icon: 'road' },
      { id: 'wood_east', label: 'Whisperwood', x: 44, z: 2.6, icon: 'road' },
      { id: 'mill', label: 'Mill hearth', x: 26.5, z: 17.5, icon: 'hearth' },
      { id: 'cave', label: 'Millwater Cave', x: 34.5, z: 10, icon: 'den' },
      { id: 'wheel', label: 'Mill wheel', x: 36, z: 20, icon: 'ruin' },
      { id: 'quarry', label: 'Old quarry', x: 8.5, z: 8.5, icon: 'ruin' },
      { id: 'ridge', label: 'East ridge', x: 63.5, z: 25.5, icon: 'view' },
      { id: 'rift', label: 'Island rift', x: 36.5, z: 36.2, icon: 'rift' },
      { id: 'vale', label: "Miller's stone", x: 10.5, z: 51.5, icon: 'stone' },
      { id: 'shed', label: 'Flour shed', x: 62, z: 52.5, icon: 'ruin' },
    ],
  },
  // The old forest west of the Whisperwood (WORLD_PLAN.md §3, step 3). Its wild rift, in the thornlings' clearing,
  // is where Rhea Voss is met (step 4f). Held = hearth lit, every name read and the rift closed.
  deepwood: {
    name: 'The Deepwood', seal: 'ember', hearthText: 'watchfire',
    camp: { label: "Elswyth's Stand", entry: 'stand' },
    names: ['fenn', 'tey', 'elswyth'],
    rank: 'E', // the Bureau's wardens turn F-ranks back at the edge (WORLD_PLAN.md §3)
    marks: [
      { id: 'road', label: 'To the Whisperwood', x: 55, z: 22.5, icon: 'road' },
      { id: 'stand', label: "Elswyth's Stand", x: 9.5, z: 10, icon: 'ruin' },
      { id: 'fire', label: 'Her watch-fire', x: 6, z: 12.6, icon: 'hearth' },
      { id: 'oldest', label: 'The oldest tree', x: 13.5, z: 8.2, icon: 'stone' },
      { id: 'fenn', label: 'A tree by the road', x: 40, z: 19.6, icon: 'stone' },
      { id: 'tey', label: 'A tree by the road', x: 20.5, z: 19.6, icon: 'stone' },
      { id: 'den', label: "Brindle's den", x: 22, z: 34, icon: 'den' }, // a plain mark: it is not a rift
      { id: 'rift', label: 'Wild rift', x: 32.5, z: 13.2, icon: 'rift' },
    ],
  },
};
export const SEEN_CELL = 3;

// Bram's map: the valley as Bram drew it, before you walked any of it. Positions are fractions of the sheet.
// `area` is a map you can walk now; the rest are his marks for places not yet built (WORLD_PLAN.md §3).
export const VALLEY = [
  { id: 'town', label: 'Emberhollow', x: 0.57, y: 0.47, kind: 'town' },
  { id: 'homestead', label: 'Homestead', x: 0.66, y: 0.69, kind: 'home' },
  { id: 'forest', area: 'forest', label: 'The Whisperwood', x: 0.33, y: 0.47, kind: 'wood' },
  { id: 'deepwood', area: 'deepwood', label: 'Deepwood', x: 0.11, y: 0.44, kind: 'wood', note: 'her road. not past the second stone' },
  { id: 'millwater', area: 'millwater', label: 'Millwater', x: 0.29, y: 0.75, kind: 'mill', note: 'both banks lead to the mill' },
  { id: 'watchhill', label: 'Watch Hill', x: 0.52, y: 0.12, kind: 'hill', note: 'the old fire ring' },
  { id: 'lamps', label: "Lamplighters' Path", x: 0.27, y: 0.2, kind: 'road', note: 'NO', cross: true },
  { id: 'farms', label: 'The Old Farms', x: 0.82, y: 0.6, kind: 'farms', note: 'Whitlocks still. the rest gone' },
  { id: 'eastroad', label: 'East Road', x: 0.79, y: 0.42, kind: 'road' },
  { id: 'fen', label: 'Fen Edge', x: 0.54, y: 0.8, kind: 'fen', note: 'nearer every year' },
  { id: 'south', label: 'South road', x: 0.6, y: 0.91, kind: 'road' },
  { id: 'kingsroad', label: "King's Road", x: 0.97, y: 0.44, kind: 'road' },
];

// The seven seals, for counting fragments (story/world.md).
export const SEALS = { sun: 'Sun', moon: 'Moon', ember: 'Ember', root: 'Root', gale: 'Gale', hearth: 'Hearth', star: 'Star' };
export const FRAGMENTS_PER_SEAL = 7;

// Hearth Fragments found out in the land: a carving, a page, a rhyme. Two or three sentences each (story/mysteries.md).
export const FRAGMENTS = {
  ember_camp: {
    seal: 'ember', area: 'forest', kind: 'A carving', where: 'Cut into the charcoal-burners\' hearthstone',
    text: 'SHE LEFT IT BURNING. WE KEEP IT BURNING. Under the letters, someone has scratched a small fire, and under that, in a child\'s hand, a smaller one.',
  },
  ember_ruin: {
    seal: 'ember', area: 'forest', kind: 'A page', where: 'Folded under a stone in the Merrow house',
    text: 'Ivo says the knight walked in at the place where the wood goes quiet, and that the quiet is her still standing there. I told him it is only the trees. He took his hat off when we passed it all the same.',
  },
  ember_cart: {
    seal: 'ember', area: 'forest', kind: 'A carving', where: 'On the cart rail at the timber yard',
    text: "Pip Merrow rode to the mill on this cart. Pip Merrow drove it home. Someone has cut a little horse beside his name, with six legs for speed.",
  },
  ember_quarry: {
    seal: 'ember', area: 'millwater', kind: 'A tally', where: 'Cut into the rock above the quarry',
    text: "Forty blocks for the bridge. Two round stones for the mill. One small stone for the knight to sit on while we mend her boot.",
  },
  ember_mill: {
    seal: 'ember', area: 'millwater', kind: 'A receipt', where: 'Inside the lid of a flour chest',
    text: "One sack to the watch, paid in full. The knight tried to pay twice. I put the second penny in her loaf where she would find it.",
  },
  ember_lookout: {
    seal: 'ember', area: 'forest', kind: 'A rhyme', where: 'Carved round the lookout post',
    text: 'One fire in the hollow, one on the hill, one in your window, keep them all still. Keep one for the knight, who has none of her own.',
  },
};

// Names read aloud out in the land: one line each on the player's Hearthroll.
export const NAMES = {
  merrow: { area: 'forest', line: 'Ivo and Bett Merrow, charcoal-burners of the Whisperwood, and their boy Pip.' },
  crow: { area: 'forest', line: 'Tamsin Crow, who kept the ford, and carried folk across it when the water was high.' },
  vale: { area: 'millwater', stoneText: 'vale', line: 'Edda Vale, miller of Millwater. She kept a sack of flour by the door for anyone who came hungry.' },
  fenn: { area: 'deepwood', line: 'Aldo Fenn, woodcutter, who cut only what had already fallen.' },
  tey: { area: 'deepwood', line: 'Mab and Orrin Tey, twins, who went in after a goat and did not come out.' },
  elswyth: { area: 'deepwood', line: 'Elswyth, who walked in here with her shield. The tree knows no more than that.' },
};

// The land's three states, and how each looks (a saturation and a tint for the colour grade).
export const STATES = {
  thin: { name: 'Thin', sat: 0.6, tint: [0.93, 0.97, 1.05] },
  kept: { name: 'Kept', sat: 1, tint: [1, 1, 1] },
  held: { name: 'Held', sat: 1.08, tint: [1.03, 1.0, 0.96] },
};
// What held land adds (guesses: REVISIT.md). Hearth Power per area kept and per area held; and the Hearth Ward.
export const LAND_POWER = { kept: 10, held: 30 };
export const WARD_PER_HELD = { heal: 3, secs: 0.5 };

// What the Whisperwood's pieces say.
export const LAND_TEXT = {
  hearth: {
    cold: ['A ring of blackened stones, choked with wet ash and a winter\'s worth of leaves. Somebody cooked here every night for years.', 'Nobody has for a long time.'],
    clearAsk: 'Clear out the old ash',
    cleared: ['You scoop out the ash and leaves with your hands until the stones show. Underneath, the hearthstone is cut with letters.'],
    needWood: (n) => `It wants kindling before it will take a flame. Three Timber would do it. You have ${n}.`,
    lightAsk: 'Lay the kindling and light it (3 Timber)',
    lit: ['The kindling catches on the second try. The smoke goes straight up, the way it does when nothing is pulling at it.', 'Round the clearing, the colour seems to come back a shade.'],
    litSystem: 'Hearth relit. The charcoal-burners\' camp can be reached from any waypoint.',
    sit: 'The fire is going. You sit by it a while.',
    sitDone: 'You already rested here today. The fire does not mind you staying.',
    rested: 'HP and RP fully restored.',
    saved: 'Your place is kept.',
  },
  coldSpot: ['A patch of the wood where your breath smokes and the leaves are white with frost in the middle of the day. Standing in it, you feel your strength stop coming back.'],
  clamp: ['A charcoal clamp: a mound of turf over stacked wood, left to smoulder and never opened. It went cold years ago with the charcoal still inside.'],
  ruin: {
    doorpost: ['A doorpost still standing where the house is not. Letters are cut into it, half grown over with moss.', 'You rub the moss off with your thumb.', 'MERROW. IVO. BETT. PIP, a notch for every summer, six of them.'],
    readAsk: 'Read the names aloud',
    read: ['You read them aloud. Your voice sounds strange in the wood, and then it doesn\'t.', 'The names on the post seem easier to read than they were.'],
    readSystem: 'Names added to your Hearthroll: the Merrows.',
    again: ['MERROW. IVO. BETT. PIP. You read them aloud again. It seems the polite thing to do.'],
  },
  rift: {
    open: ['A tear in the air, no wider than a door, crackling at the edges. The ground round it has gone the colour of old bruises.'],
    guardian: { name: 'Ashjaw', title: 'Guardian of the wild rift' },
    rises: 'Something heavy shoulders its way out of the tear.',
    closed: ['The tear folds in on itself like a letter being put away. What is left is a faint line in the air, and birdsong starting up somewhere close.'],
    closedSystem: 'Wild rift closed. The Grey has let go of this corner of the wood.',
    after: ['A faint line in the air where the tear was. The grass under it is growing back green.'],
  },
  lookout: {
    read: ['From up here you can see the smoke of Emberhollow\'s chimneys over the trees to the east, and the Bureau\'s roof catching the light.', 'North, past the wood, a bare hill with something standing on its top.'],
    first: 'Lookout found: the Burners\' Knoll.',
  },
  secret: {
    glint: 'Something in the old hearth of the Merrow house catches the moonlight.',
    dig: ['You pry up the hearthstone. Under it is a tin box, rusted shut, and inside it a purse with a drawstring nobody has pulled in years.', 'Ivo and Bett\'s savings. There is nobody left to give it to but the town.'],
    found: 'Found 120 gold and an Old Kingdom Coin.',
    day: ['A cracked hearthstone, the only part of the house that was ever warm.'],
  },
  fragmentFound: (f) => `Hearth Fragment found: ${f.kind.toLowerCase()} (${SEALS[f.seal]} seal).`,
  lantern: {
    raise: 'You raise the lantern.', lower: 'You lower the lantern.',
    none: 'You have nothing to raise.',
    lightAsk: 'Light it from the lantern (1 Timber)',
    needWood: (n) => `The lantern will light it from a single stick of Timber. You have ${n}.`,
  },
  namestone: {
    worn: ['A standing stone by the ford, worn smooth by a hundred floods. If anything was ever cut into it, the water has had it.'],
    lit: ['In the lantern light, letters come up out of the stone like frost on a window.', 'TAMSIN CROW. SHE KEPT THE FORD.'],
    readAsk: 'Read the name aloud',
    read: ['You read it aloud. The letters stay, even when you lower the lantern a little to look.'],
    readSystem: 'Name added to your Hearthroll: Tamsin Crow.',
    again: ['TAMSIN CROW. SHE KEPT THE FORD.'],
  },
  vale: {
    worn: ['There is a handprint in the stone, white as flour. Something glimmers under it when you shade it from the sun.'],
    lit: ['The lantern picks out the flour in each cut.', 'EDDA VALE. MILLER.'],
    readAsk: 'Read the name aloud',
    read: ['As you say her name, a little puff of flour lifts out of the letters.'],
    readSystem: 'Edda Vale has a place on your Hearthroll.',
    again: ['EDDA VALE. MILLER.'],
  },
  cave: {
    last: ['An awl, a wooden foot and a strip of leather cut to fit a very small heel.', 'Someone has chiselled a seat out of a scrap of bridge stone. A muddy boot print runs right up the side.'],
    cloth: ['A little flame is stitched into the corner of a bread cloth. Something round has worn a hole in the fold.'],
    unfold: 'Unfold the cloth',
    penny: ['A penny falls out, with a few hard crumbs still stuck to the rim.'],
    clue: ['You have the penny from the bread cloth. Across the water, a millstone stands on edge against the rock.'],
    board: ['Someone carved a note into the breadboard. “Edda, I found it in the heel of my loaf. Try the little millstone across the water.”'],
    slot: ['A copper slot runs through the hub. Twelve ears of wheat fan out around it.', 'A scrap of red checked cloth has caught on a rivet. There is more of it by the scales across the water.'],
    fit: ['The penny fits the slot exactly.'],
    drop: 'Slip the penny into the millstone',
    opened: 'The penny rattles down a chute. The stone rolls aside.',
    shelf: ['Your penny lies in a blue dish. Someone has pinned a note to the tally of loaves. Two lines, in two different hands.'],
    note: 'Read the note',
    reply: ['The knight wrote, “I paid twice, Edda. Give the next loaf to whoever comes in wet.”', 'Edda wrote back, “That was you. You left a puddle all the way to the scales.”'],
    found: 'Millwater secret found. You kept the Old Kingdom Coin and copied the exchange into your journal.',
    after: ['The bread shelf is dry, even here behind the falls. You can still make out the last two lines.'],
  },
  millHearth: {
    cold: ['A cold fire under the mill wall. Someone used the last of the kindling to prop up a broken stool.'],
    clearAsk: 'Clear the hearth',
    cleared: ['You shovel out a pan of ash. Two little paw prints cross the stone underneath.'],
    lit: ['A mouse bolts out of the wall. You have the fire to yourself.'],
    litSystem: 'Mill hearth relit. You can travel to the old mill from any waypoint.',
    sit: 'The stones are warm enough to sit on.',
  },
  mill: {
    jammed: ['Two logs are wedged under the wheel. You tug at one and the river pushes it back. The water is running uphill.', 'Downstream, a violet light shines through the trees on the island.'],
    ready: ['The current runs south again. One end of the log has come loose.'],
    clear: 'Pull the logs free',
    freed: ['You heave the logs onto the bridge. The wheel turns a quarter turn, sticks, then rolls on. Flour trickles into the bin.'],
    reward: 'The mill will have a bag of Flour for you each day. Collect it here at the wheel.',
    collect: ['You fill a bag with fresh flour and fold the top over twice.'],
    empty: ['A fine dust coats the bin. There will be more flour tomorrow.'],
  },
  ridge: {
    read: ['You can see clear across the island. A cart bridge reaches it from the west. The stones of the east ford are just below you.'],
    first: 'You found the east ridge above Millwater.',
  },
  watchfire: {
    cold: ['A ring of fire-blackened stones on the top of the rise, older than the ruin behind it. The ash in it has gone to soil and grown moss.', 'Somebody kept a fire here, facing into the wood, for a long time.'],
    clearAsk: 'Clear the moss out of the ring',
    cleared: ['You pull the moss out by handfuls. The stones underneath are cracked right through from heat, the way stones only crack after years of it.'],
    needWood: (n) => `It wants kindling. Three Timber would do it. You have ${n}.`,
    lightAsk: 'Lay the kindling and light it (3 Timber)',
    lit: ['The fire takes. For a moment, out past the light, the wood seems to lean in to look.', 'Then it settles back, and the trees are just trees.'],
    litSystem: "Watch-fire relit. Elswyth's Stand can be reached from any waypoint.",
    sit: 'Her fire is going. You sit with your back to the ruin, facing into the wood, the way she must have.',
    sitDone: 'You already rested here today.',
    rested: 'HP and RP fully restored.',
    saved: 'Your place is kept.',
  },
  tree: {
    whisper: (n) => ({ fenn: '...Aldo...', tey: '...Mab... Orrin...', elswyth: '...Elswyth...' }[n]),
    bark: ['Old bark, grey and deep-furrowed. When the wind moves through the branches it sounds almost like somebody saying a name.'],
    // Before Bram's lantern (Ch 2): the names cannot be read yet, so no area is held in Chapter 1 (by design).
    barkDark: ['Old bark, grey and deep-furrowed. There are marks in it, too regular for weather.', 'Daylight slides off them. Whatever is written here wants a different kind of light.'],
    lit: (name) => ['In the lantern light, the furrows in the bark run together into letters.', name],
    names: { fenn: 'ALDO FENN. WOODCUTTER.', tey: 'MAB TEY. ORRIN TEY.' },
    readAsk: 'Say the name back',
    read: ['You say it back. The tree goes quiet, the way a person does when they have been understood.'],
    readSystem: (who) => `Name added to your Hearthroll: ${who}.`,
    again: ['The tree is quiet now.'],
    oldest: ['The oldest tree in the wood, broader than three people could reach round. It does not whisper.', 'It says it, plainly, in a voice like a door opening:', 'ELSWYTH.'],
    oldestRead: ['ELSWYTH.', 'The wood is quiet round it.'],
  },
  stand: {
    ruin: ['A watch-post of fitted stone, three walls left standing. The door faces into the wood, not out of it.', 'High on the back wall, where the hearth was, a crest is cut: a shield with a flame on it.'],
  },
  remnant: {
    brindle: { name: 'Old Brindle', title: 'What is left of the Hearthwardens\' dog' },
    wakes: 'Something big and grey gets up out of the bracken, slowly, like an old dog does.',
    down: ['Old Brindle lies down, carefully, the way old dogs do, and does not get up.', 'Round its neck, under the grey, is a collar with a brass tag: the shield and flame.'],
    downSystem: 'Remnant laid to rest. Its record is in the Hall of Records.',
  },
  edge: "The Deepwood requires Rank E. The road to Millwater is open. Take the south fork over the rise.",
  held: (name) => `${name} is held. It adds to your house's seal.`,
  deepRiftNews: 'Word from the Deepwood: a wild rift has opened in the thornlings\' clearing. The wood is kept, not held, until it is closed.',
  kept: (name) => `${name} is kept. The colour is coming back.`,
  map: {
    title: "Bram's Map",
    sub: 'Pinned to the wall by four tacks and a nail. Bram drew it; you are filling it in.',
    wall: ['A map of the valley in Bram\'s hand, the ink gone brown. Some places are crossed out. Some have notes beside them that only make sense to him.'],
    open: 'Look closer', travel: 'Go there', here: 'You are here.',
  },
  hollow: {
    // Shown by the scar of the Crimson Rift once its Warden has fallen. The System speaks plainly here.
    scar: ['Where the rift burned there is a thin violet line in the air, at the height of a man\'s heart. The grass round it is coming back.'],
    sitAsk: 'Sit a while',
    stoneAsk: 'Lay a stone for Bram', stoneAskEarly: 'Lay a stone', // before the Ch 2 reveal nobody knows whose place this is
    stoneDone: 'You have laid a stone today. Tomorrow, another.',
    stoneFull: 'The cairn is as high as it needs to be.',
    stone: (n) => n === 1 ? 'You find a flat stone by the path and set it down under the scar. It looks very small on its own.' : n === 7 ? 'The seventh stone. The cairn stands knee-high now, the way they build them on the King\'s Road for people who did not come home.' : 'You add a stone to the cairn. It sits better than the last one did.',
    system: [
      'Bram Oakes held this place for ten years. He did not know anyone would come.',
      'The Grey does not hate. It forgets. This place is remembering.',
      'Host: your heart rate is lower here. Noted.',
      'Seven fires were lit to hold the world. One of them is in your house.',
      'Nothing is owed here. You can just sit.',
      'He would have liked your roof.',
    ],
  },
};
