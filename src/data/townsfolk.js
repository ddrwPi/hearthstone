// Unnamed townsfolk (WORLD_PLAN.md §6, step 4b). Drawn like the cast (art-src/townsfolk/, tools/process_sheet.py)
// and moved like the cast (entities/npc.js, systems/whereabouts.js), but they have no bond, no portrait and no
// dialogue box: they speak a line over their head, from `lines`, when you pass or talk to them.
//
// `home`: a building on the town map ({ b, district }), a district they live deeper in ({ gate: district }: they
// go home through its gate), or the road out ({ edge: spot }: farms and travellers, who come and go by the west road).
// `hours`: [out, in]. `days`: the weekdays they come into the square (every day if absent). `lively`: a child, who
// runs and roams further from a spot. The cast and the unnamed townsfolk share the town map's waypoints.
//
// Who lives where, the hours, the days and every line are placeholders for Drew.
export const TOWNSFOLK = [
  { id: 'tf_farmer', name: 'Farmer', sheet: 'tf_farmer', home: { edge: 'gate_w' }, hours: [7, 17], days: ['Sun', 'Root', 'Gale'],
    schedule: [[7, 'gate_w'], [8, 'tf_stall_ne'], [10, 'store_front'], [12, 'west_garden'], [14, 'tf_board'], [16, 'forge_front']],
    lines: ['My knee always aches before it rains.', 'Tobin charges a fair price. Don\'t tell him I said so.', 'Turnips don\'t care what rank you are.', 'Good day.'] },
  { id: 'tf_farmwife', name: 'Farmwife', sheet: 'tf_farmwife', home: { edge: 'gate_w' }, hours: [7, 17], days: ['Sun', 'Moon', 'Gale'],
    schedule: [[7, 'gate_w'], [8, 'tf_stall_e'], [10, 'apoth_front'], [12, 'tf_flowers_w'], [14, 'tf_flowers_e'], [16, 'gate_w']],
    lines: ['I\'m three eggs short, and the hens know it.', 'Lio\'s salve did my hands a world of good.', 'Is that your place up the east road?', 'Mind the cart ruts by the gate.'] },
  // Recoloured from the two above (tools/recolor_sheet.py): other farms, on the other days, so a body is never in
  // the square twice at once.
  { id: 'tf_farmer_b', name: 'Farmer', sheet: 'tf_farmer_b', home: { edge: 'gate_w' }, hours: [7, 17], days: ['Moon', 'Ember', 'Hearth'],
    schedule: [[7, 'gate_w'], [8, 'store_front'], [10, 'tf_board'], [12, 'tf_bench_w'], [14, 'tf_stall_ne'], [16, 'forge_front']],
    lines: ['I sold the goat. I didn\'t expect to miss her.', 'There used to be good grazing by the wood.', 'Have you seen the price of hay?', 'Can\'t stop. The cows need milking.'] },
  { id: 'tf_farmwife_b', name: 'Farmwife', sheet: 'tf_farmwife_b', home: { edge: 'gate_w' }, hours: [7, 17], days: ['Ember', 'Root', 'Star'],
    schedule: [[7, 'gate_w'], [8, 'apoth_front'], [10, 'tf_stall_e'], [12, 'tf_flowers_w'], [14, 'tf_flowers_e'], [16, 'gate_w']],
    lines: ['My eldest wants to be an Ascendant. I wish he was half as keen on farming.', 'Butter\'s dear this year.', 'You\'ve a kind face. Eat something.', 'Good day to you.'] },
  { id: 'tf_labourer', name: 'Labourer', sheet: 'tf_labourer', home: { gate: 'residential' }, hours: [6, 21], days: ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Star'],
    schedule: [[6, 'plaza_e'], [8, 'tf_lamp_s'], [12, 'tf_bench_w'], [13, 'east_road'], [16, 'tf_flowers_e'], [18, 'east_road']],
    lines: ['I\'ve been hauling stone since sunup.', 'Garrick wants the yard swept. Garrick can sweep it.', 'How handy are you with a shovel?', 'Hot work, this.'] },
  { id: 'tf_marketwoman', name: 'Market woman', sheet: 'tf_marketwoman', home: { gate: 'market' }, hours: [7, 19], days: ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Star'],
    schedule: [[7, 'tf_stall_e'], [12, 'tf_flowers_e'], [13, 'tf_stall_ne'], [17, 'west_garden']],
    lines: ['Apples! First of the season, near enough.', 'Two for a copper, and I\'m robbing myself.', 'You look like you need an apple, dear.', 'Wren\'s been by twice. That girl never sits.'] },
  { id: 'tf_oldman', name: 'Old man', sheet: 'tf_oldman', home: { b: 'cottage_b', district: 'residential', bed: 21 }, hours: [8, 18],
    schedule: [[8, 'tf_bench_s'], [11, 'tf_coop'], [13, 'tf_bench_w'], [16, 'tf_stage']],
    lines: ['In my day the fountain ran warm in winter.', 'Old Bram kept a fine garden up that lane.', 'Sit a while. Nobody sits any more.', 'Hm? Oh. Good day.'] },
  { id: 'tf_oldwoman', name: 'Old woman', sheet: 'tf_oldwoman', home: { b: 'cottage_b', district: 'residential', bed: 21 }, hours: [8, 18],
    schedule: [[8, 'apoth_front'], [10, 'terrace_bench'], [13, 'store_porch'], [15, 'pond_walk']],
    lines: ['Have you had a bite to eat, dear?', 'My husband feeds the ducks. The ducks are fat.', 'Wear a scarf. It\'s getting chilly.', 'Such a polite young thing.'] },
  { id: 'tf_boy', name: 'Boy', sheet: 'tf_boy', home: { gate: 'residential' }, hours: [8, 19], lively: true,
    schedule: [[8, 'fountain_side'], [10, 'pond'], [12, 'knight_circle'], [14, 'tf_stage'], [16, 'tf_coop']],
    lines: ['Have you ever seen a real monster?', 'I saw a frog THIS big.', 'Race you to the fountain!', 'I\'m going to be S-rank. Probably.'] },
  { id: 'tf_girl', name: 'Girl', sheet: 'tf_girl', home: { gate: 'residential' }, hours: [8, 19], lively: true,
    schedule: [[8, 'pond'], [10, 'east_garden'], [12, 'tf_coop'], [14, 'plaza_w'], [16, 'tf_bench_s']],
    lines: ['Miss Odessa says I read too fast.', 'Don\'t tell the boy at the pond where I hid!', 'Your boots are muddy.', 'Do monsters have mothers?'] },
  { id: 'tf_clerk', name: 'Bureau clerk', sheet: 'tf_clerk', home: { gate: 'gatequarter' }, hours: [8, 18], days: ['Moon', 'Ember', 'Root', 'Gale', 'Star'],
    schedule: [[8, 'tf_board'], [10, 'terrace_bench'], [12, 'tf_stall_ne'], [13, 'tf_board'], [17, 'plaza_e']],
    lines: ['I\'ve filled in the same form three times today.', 'We put fresh notices on the bounty board every morning.', 'Please don\'t lean on the notices.', 'Rank before name, Ascendant.'] },
  { id: 'tf_warden', name: 'Gate warden', sheet: 'tf_warden', home: { gate: 'residential' }, hours: [6, 22],
    schedule: [[6, 'gate_w'], [12, 'artisan_out'], [14, 'gate_w'], [18, 'tf_lamp_s']],
    lines: ['Road\'s clear as far as the bridge.', 'Sergeant Hale wants a word with that pedlar. Again.', 'Keep to the path after dark.', 'Kindly move along.'] },
  // The two at the Gate Quarter arch, who were painted there before: posted, day and night, rain or shine. The
  // second is the warden above recoloured; they are never in the same street.
  { id: 'tf_arch_w', name: 'Gate warden', sheet: 'tf_warden_b', home: { gate: 'gatequarter' }, hours: [0, 24], offHours: [6, 14], post: true, allWeather: true, schedule: [[0, 'tf_arch_w']], // offHours: Jessamy Thorpe holds this post from six to two (step 4f)
    lines: ['Give your rank and name at the arch. It\'ll let you through if you\'re cleared to enter.', 'Quiet shift. Let\'s keep it that way.', 'Mind the pylons. They bite.'] },
  { id: 'tf_arch_e', name: 'Gate warden', sheet: 'tf_warden', home: { gate: 'gatequarter' }, hours: [0, 24], post: true, allWeather: true, schedule: [[0, 'tf_arch_e']],
    lines: ['You can clear each gate once a day. Take your finds to the appraiser.', 'The sergeant makes his rounds on the hour.', 'I like seeing folk come back in one piece.'] },
  { id: 'tf_pedlar', name: 'Pedlar', sheet: 'tf_pedlar', home: { edge: 'gate_w' }, hours: [9, 18], days: ['Sun', 'Gale'],
    schedule: [[9, 'gate_w'], [10, 'east_road'], [13, 'tf_stall_ne'], [15, 'store_porch'], [17, 'gate_w']],
    lines: ['Ribbons, needles, a very good pan!', 'Whoever named the long road got that right.', 'If Jory asks, I sold the lot.', 'Everything\'s for sale but the hat.'] },
  { id: 'tf_pilgrim', name: 'Pilgrim', sheet: 'tf_pilgrim', home: { edge: 'gate_w' }, hours: [8, 17], days: ['Moon', 'Star'],
    schedule: [[8, 'gate_w'], [9, 'fountain_side'], [11, 'plaza_n'], [14, 'tf_stage'], [16, 'gate_w']],
    lines: ['Every hearth is a small shrine.', 'I\'m on my way to visit what\'s left of the old altars.', 'Keep your fire lit, friend.', 'Peace on your road.'] },
];

// ---- What they say about what is plain to see (systems/voices.js, step 4c). The cast's own are in
// talk/_remarks.js. `kid: true` lines are for children only. Placeholders for Drew.
export const REMARKS = {
  hurt: [{ say: 'You\'re bleeding, love. Find a healer.' }, { say: 'Sit down before you fall down.' }, { say: 'Somebody fetch a healer!' }, { say: 'Is that YOUR blood?', kid: true }],
  late: [{ say: 'Bit late to be out, isn\'t it?' }, { say: 'Lamps are lit. Get on home.' }, { say: 'Shouldn\'t you be in bed?', kid: true }],
  weapon: [{ say: 'What happened to your old weapon?' }, { say: 'That\'s a fine piece you\'re carrying.' }, { say: 'Ooh. Can I hold it? Please?', kid: true }],
  pet_cat: [{ say: 'Your cat looks right at home here.' }, { say: 'Kitty!', kid: true }],
  pet_dog: [{ say: 'Good dog! Who\'s a good dog?' }, { say: 'Can I pet your dog? Can I?', kid: true }],
  pet_rabbit: [{ say: 'There\'s a rabbit following you. Oh, it\'s yours.' }, { say: 'A RABBIT!', kid: true }],
  company: [{ say: 'Out for a walk with {who}?' }, { say: 'Good day to you both.' }, { say: 'Where are you two off to?', kid: true }],
  rain: [{ say: 'Wet enough for you?' }, { say: 'Get under cover or you\'ll catch your death.' }],
};

// A tremor in town (Chapter 1, while the rift is open): said by whoever is near.
export const TREMOR_LINES = ['Another one...', 'Mind the windows!', 'From the wood again.', 'Did you feel that?', 'Hold on to something.', 'It\'s getting worse.'];
// The few who watch a trial in the ring, when you win it.
export const CHEERS = ['Well fought!', 'Ha! Did you see that?', 'Again! Do it again!', 'What a finish!'];
// A friend at five hearts calls out when they see you.
export const CALLS = ['{name}!', '{name}! Over here!', 'There you are, {name}.', 'Good to see you, {name}!'];
// The note under the bowl on your step the morning after you were carried home (systems/notice.js): from the friend
// you are closest to, at two hearts or more; `_` when nobody is that close yet.
export const SOUP = {
  _: 'Get well. From a neighbour.',
  tobin: 'Eat all of it. I\'ll know.',
  mira: 'Rest. That is not a request. Your paperwork can wait, which I do not say lightly.',
  garrick: 'Keep that elbow in next time. Eat up.',
  lio: 'Eat it warm. Then sleep. Then come and let me look at you.',
  wren: 'You SCARED everyone! Mum made you stew. I hardly spilled a drop!',
  hollis: 'I brought the stew. If you need a lift too, just ask.',
  pell: 'Grandpa says stew fixes most things and a nap fixes the rest.',
  sable: 'Don\'t do that again.',
};
