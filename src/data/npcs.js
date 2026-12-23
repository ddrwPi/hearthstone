// Routines that go into a district wait for it to be open (closed districts are walled off): `{ when: OPEN('market'),
// at: [...] }`, with the everyday schedule or a later alternative as the fallback (systems/life.js).
const OPEN = (d) => ({ [`town.open.${d}`]: true });

// Wren's mornings are at the bakery with Nell once the Market District is open, and on the north plaza until then.
// Each option is [when, the rest of her day]; the first that holds wins, and the last has no `when`.
const bakeryDay = (...opts) => opts.flatMap(([when, rest]) => [
  { when: { ...when, ...OPEN('market') }, at: [[6, 'bakery_front'], ...rest] },
  when ? { when, at: [[6, 'plaza_n'], ...rest] } : { at: [[6, 'plaza_n'], ...rest] },
]);
const LANTERNS = [[19, 'plaza_w'], [20, 'plaza_s'], [21, 'store_front']]; // Moon-day nights: Wren and Pell light the window lanterns
// The same weekday entry for all seven days (a routine that waits for a district, as every day's), to which a day can
// then be given its own.
const WEEK = ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'];
const EVERY = (entry) => Object.fromEntries(WEEK.map((d) => [d, entry]));
const LESSONS = [[7, 'plaza_s'], [9, 'lessons'], [12, 'terrace_bench'], [13, 'lessons'], [15, 'tf_bench_s'], [17, 'fountain_side'], [18, 'terrace_bench']]; // Odessa's school days
const LINNET_WORK = [[8, 'appraisal:desk'], [13, 'tf_bench_w'], [14, 'appraisal:desk'], [18, 'west_garden']];

// Bondable characters. `look.sheet` names drawn art in public/sprites/<sheet>.png; the rest of the look is the
// generator fallback used if that file is missing. Heart events are in src/data/talk/_events.js.
// What everyone says in conversation lives in src/data/talk/<id>.js (TALK_SYSTEM.md).
export const NPCS = {
  mira: {
    name: 'Mira Ashdown', title: 'Bureau Assessor', color: '#e0a070',
    portrait: 'portraits/mira.png',
    look: { sheet: 'mira', skin: '#f8dcc4', hair: '#e0643a', hairStyle: 'bob', eyes: '#22a070', eyeStyle: 'soft', blush: true, cut: 'coat', outfit: '#25408a', accent: '#f2c860', inner: '#f4eee0', pants: '#232845', boots: '#5a3424', gloves: '#f2eee6', acc: 'scarf', accColor: '#d8343e' },
    loves: ['honey_cake', 'moonpetal', 'hearth_pie'], likes: ['herb_tea', 'berry_jam', 'turnip', 'koi'], dislikes: ['slime_gel', 'chaos_shard', 'hound_fang'],
    schedule: [[6, 'mira_home'], [8, 'bureau_desk'], [12, 'fountain_side'], [13, 'bureau_desk'], [18, 'plaza_e'], [21, 'mira_home']],
    week: { // story/characters.md, "Her week"
      Moon: { when: OPEN('gardens'), at: [[6, 'mira_home'], [8, 'bureau_desk'], [12, 'fountain_side'], [13, 'bureau_desk'], [18, 'plaza_e'], [19, 'library:club'], [21, 'mira_home']] }, // book club at the Library
      Hearth: [[6, 'mira_home'], [13, 'plaza_s'], [18, 'fountain_side'], [21, 'mira_home']], // bakes badly, reads in the plaza; after supper, the fountain
      Star: [[6, 'mira_home'], [8, 'bureau_desk'], [12, 'fountain_side'], [13, 'bureau_desk'], [19, 'plaza_e'], [21, 'mira_home']], // assay day: the desk till seven
    },
    fest: { quiet_day: [[6, 'mira_home'], [10, 'plaza_s'], [12, 'fountain_side'], [14, 'plaza_s'], [18, 'plaza_e'], [21, 'mira_home']] }, // no desk

  },
  garrick: {
    name: 'Garrick Vane', title: 'Blacksmith', color: '#c8a070',
    portrait: 'portraits/garrick.png',
    look: { sheet: 'garrick', skin: '#c88660', hair: '#9a9aa8', hairStyle: 'swept', eyes: '#7a4a24', eyeStyle: 'sharp', build: 'broad', cut: 'apron', outfit: '#7a4a2c', inner: '#c4542e', accent: '#d0a050', pants: '#3a3240', boots: '#3a2620', acc: 'beard', extra: 'headband', accColor: '#34344a' },
    loves: ['iron_ore', 'turnip_stew', 'grilled_fish'], likes: ['stone', 'wood', 'trout', 'honey'], dislikes: ['moonpetal', 'berry_jam'],
    schedule: [[6, 'forge_front'], [12, 'plaza_w'], [13, 'forge_front'], [19, 'fountain_side'], [21, 'forge_front']],
    week: {
      Sun: [{ when: OPEN('market'), at: [[6, 'forge_front'], [9, 'jory_cart'], [11, 'plaza_e'], [12, 'plaza_w'], [13, 'forge_front'], [19, 'fountain_side'], [21, 'forge_front']] }, // ore off Jory's cart, then the plaza market
        { at: [[6, 'forge_front'], [9, 'plaza_e'], [12, 'plaza_w'], [13, 'forge_front'], [19, 'fountain_side'], [21, 'forge_front']] }],
      Ember: [[6, 'forge_front'], [19, 'fountain_side'], [21, 'forge_front']], // the big forge: he doesn't stop to eat
      Hearth: [{ when: { 'flag.ch5_done': true, ...OPEN('leisure') }, at: [[6, 'forge_front'], [8, 'pond'], [12, 'forge_front'], [14, 'tavern:bar'], [21, 'forge_front']] }, // with Hollis, after Chapter 5
        { at: [[6, 'forge_front'], [8, 'pond'], [12, 'forge_front'], [14, 'pond'], [19, 'fountain_side'], [21, 'forge_front']] }], // fishing alone (back at noon for whoever comes by)
    },
    fest: { quiet_day: [[6, 'forge_front'], [8, 'pond'], [19, 'fountain_side'], [21, 'forge_front']] }, // the forge cold for once

  },
  lio: {
    name: 'Lio Fen', title: 'Herbalist', color: '#9ad080',
    portrait: 'portraits/lio.png',
    look: { sheet: 'lio', skin: '#f6dcc6', hair: '#58b05a', hairStyle: 'ponytail', eyes: '#c07a2a', eyeStyle: 'soft', blush: true, cut: 'robe', outfit: '#f2ead2', accent: '#3e9a54', inner: '#f8f2e0', pants: '#5a7a4a', boots: '#6a4a2a', belt: '#7a5a34', gear: [['flower', '#ff7ab0'], ['pack', '#a07040']] },
    loves: ['moonpetal', 'herb_tea', 'berry_jam'], likes: ['herb', 'berry', 'honey', 'thornbud'], dislikes: ['iron_ore', 'stone', 'warden_core'],
    schedule: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [19, 'pond'], [21, 'apoth_front']],
    week: {
      Moon: [{ when: { 'flag.ch6_done': true }, at: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [19, 'pond'], [20, 'gate_w']] }, // forages at night now
        { at: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [17, 'gate_w'], [19, 'apoth_front']] }], // forages at dusk, home before dark
      Root: [[6, 'pond'], [8, 'apoth_front'], [19, 'pond'], [21, 'apoth_front']], // the open clinic, all day
      Hearth: { when: OPEN('residential'), at: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [16, 'inn_front'], [19, 'pond'], [21, 'apoth_front']] }, // tea with Mother Agathe
    },
    fest: {
      lanternfall: [{ when: OPEN('gardens'), at: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [18, 'memorial_front'], [21, 'apoth_front']] }, // a lantern for her grandmother
        { at: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [18, 'pond'], [21, 'apoth_front']] }],
      quiet_day: [[6, 'pond'], [10, 'plaza_s'], [15, 'pond'], [21, 'apoth_front']],
    },

  },
  tobin: {
    name: 'Old Tobin', title: 'Provisioner', color: '#e8d090',
    portrait: 'portraits/tobin.png',
    look: { sheet: 'tobin', skin: '#e8b890', hair: '#f2eee6', hairStyle: 'short', eyes: '#3a3a3a', eyeStyle: 'old', cut: 'vest', outfit: '#a8602a', inner: '#eadcbc', accent: '#e0b048', pants: '#5c4a38', boots: '#4a2e1c', acc: 'beard', extra: 'hat', accColor: '#d8b45a', gear: [['satchel', '#8a5a30']] },
    loves: ['turnip', 'honey_cake', 'trout'], likes: ['egg', 'berry', 'wood', 'minnow'], dislikes: ['chaos_shard', 'slime_gel'],
    schedule: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'store_front'], [20, 'fountain_side'], [21, 'store_front']],
    week: {
      Sun: [[6, 'store_front'], [8, 'plaza_e'], [18, 'store_front'], [20, 'fountain_side'], [21, 'store_front']], // market day, the best day of his week
      Root: [{ when: OPEN('residential'), at: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'bath_front'], [18, 'store_front'], [20, 'fountain_side'], [21, 'store_front']] }, // the Soakers
        { at: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'pond'], [17, 'store_front'], [20, 'fountain_side'], [21, 'store_front']] }], // the bathhouse shut: feet in the pond
      Hearth: [[6, 'store_front'], [14, 'store_porch'], [20, 'fountain_side'], [21, 'store_front']], // shuts early; chess with Marten on the porch
      Star: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'store_front'], [19, 'store_porch']], // stories on the porch after dark
    },
    fest: {
      harvest_weigh: [{ when: OPEN('leisure'), at: [[6, 'store_front'], [8, 'grounds_board'], [18, 'store_front'], [20, 'fountain_side'], [21, 'store_front']] }, // holds it alone, by the board
        { at: [[6, 'store_front'], [8, 'store_porch'], [18, 'store_front'], [20, 'fountain_side'], [21, 'store_front']] }], // the scales out on his porch
      lanternfall: [{ when: OPEN('gardens'), at: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'store_front'], [18, 'memorial_front'], [21, 'store_front']] }, // a lantern for Maisie
        { at: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'store_front'], [18, 'pond'], [21, 'store_front']] }],
      quiet_day: [[6, 'store_porch'], [20, 'fountain_side'], [21, 'store_front']], // the store shut
    },

  },
  sable: {
    name: 'Sable', title: 'A-Rank Ascendant', color: '#c080ff',
    portrait: 'portraits/sable.png',
    look: { sheet: 'sable', skin: '#f0d8cc', hair: '#2c2644', hairStyle: 'long', eyes: '#c060ff', eyeStyle: 'sharp', build: 'slim', cut: 'armor', outfit: '#5a5674', accent: '#a070e8', inner: '#2a2238', pants: '#221e30', boots: '#2e2640', gloves: '#2e2640', acc: 'cape', accColor: '#6a2e9a', gear: [['circlet', '#f070ff']] },
    loves: ['chaos_shard', 'warden_core', 'koi'], likes: ['hound_fang', 'grilled_fish', 'trout'], dislikes: ['moonpetal', 'honey_cake', 'turnip'],
    schedule: [[0, 'gate_w']], hideUntilFlag: 'ch1_done',
  },
  // ---- Townsfolk who became bondable in the talk system's step 6 (story/townsfolk.md, "Bondable townsfolk").
  wren: { // 17. Kin only: her 10 hearts make you an honorary Ashby (story/townsfolk.md)
    name: 'Wren Ashby', title: 'Town Gossip', color: '#f0c040', rainIndoors: true, // indoors in the rain, as they were as villagers
    loves: ['honey_cake', 'berry_jam', 'old_coin'], likes: ['bread', 'cider', 'berry'], dislikes: ['slime_gel', 'hound_fang', 'iron_ore'],
    portrait: 'portraits/wren.png', look: { sheet: 'wren', skin: '#f4cdb0', hair: '#f0c040', hairStyle: 'ponytail', eyes: '#3a6ad0', eyeStyle: 'soft', blush: true, cut: 'dress', outfit: '#d04848', accent: '#fff0c8', pants: '#5a4030', boots: '#7a4a2a', gear: [['satchel', '#a8703a']] }, schedule: [[6, 'plaza_n']],
    week: {
      Sun: [{ when: OPEN('market'), at: [[6, 'bakery_front'], [11, 'jory_cart'], [13, 'plaza_e'], [15, 'plaza_n']] }, // gossip at Jory's cart, then the plaza market
        { at: [[6, 'plaza_n'], [11, 'tf_stall_ne'], [13, 'plaza_e'], [15, 'plaza_n']] }],
      Moon: bakeryDay([null, [[11, 'plaza_n'], ...LANTERNS]]),
      Ember: bakeryDay([null, [[11, 'plaza_n']]]),
      Root: bakeryDay([null, [[11, 'plaza_n']]]),
      Gale: bakeryDay([OPEN('coach'), [[9, 'coach_stop'], [11, 'bureau_desk'], [12, 'plaza_n']]], [null, [[11, 'bureau_desk'], [12, 'plaza_n']]]), // the wagon, then "anything for Ashby?"
      Hearth: bakeryDay([OPEN('residential'), [[11, 'plaza_n'], [17, 'inn_front']]], [null, [[11, 'plaza_n']]]), // supper at the inn with her mother
      Star: bakeryDay([null, [[11, 'plaza_n']]]),
    },
    fest: {
      lanternfall: bakeryDay([OPEN('gardens'), [[11, 'plaza_n'], [18, 'memorial_front']]], [null, [[11, 'plaza_n'], [18, 'pond']]]), // a lantern for her father
      quiet_day: [[6, 'plaza_n'], [12, 'fountain_side'], [16, 'plaza_n']],
    },
  },
  hollis: { // 50, F-rank, carries a shield
    name: 'Hollis Brand', title: 'Bureau Porter', color: '#5aa86a', rainIndoors: true, // indoors in the rain, as they were as villagers
    loves: ['hearth_pie', 'cider', 'grilled_fish'], likes: ['bread', 'stone', 'wood', 'egg'], dislikes: ['moonpetal', 'hound_fang'],
    portrait: 'portraits/hollis.png', look: { sheet: 'hollis', skin: '#b87a58', hair: '#2a2228', hairStyle: 'wild', eyes: '#5a3a20', build: 'broad', cut: 'tunic', outfit: '#3e8a4e', accent: '#e0c070', pants: '#4a4048', boots: '#5a3420', gear: [['shield', '#2a5ab0'], ['mantle', '#8a3a30']] }, schedule: [[6, 'plaza_w'], [8, 'bureau_porter'], [12, 'plaza_w']], // Bureau porter till noon, then fixing things on the west plaza
    week: {
      Root: [{ when: OPEN('residential'), at: [[6, 'plaza_w'], [8, 'bureau_porter'], [12, 'plaza_w'], [14, 'bath_front'], [18, 'plaza_w']] }, // the Soakers
        { at: [[6, 'plaza_w'], [8, 'bureau_porter'], [12, 'plaza_w'], [14, 'pond'], [17, 'plaza_w']] }],
      Hearth: [{ when: OPEN('leisure'), at: [[6, 'plaza_w'], [14, 'tavern:corner']] }, { at: [[6, 'plaza_w']] }], // the corner table, facing the door
    },
    fest: {
      lanternfall: [{ when: OPEN('gardens'), at: [[6, 'plaza_w'], [8, 'bureau_porter'], [12, 'plaza_w'], [18, 'memorial_front']] }, // Kestrel Ford's names
        { at: [[6, 'plaza_w'], [8, 'bureau_porter'], [12, 'plaza_w'], [18, 'pond']] }],
      quiet_day: [[6, 'plaza_w']],
    },
  },
  pell: { // 16, they/them, Unmarked. Kin only (story/townsfolk.md)
    name: 'Pell Crane', title: 'Keeper of the Board', color: '#9a7ad0', rainIndoors: true, // indoors in the rain, as they were as villagers
    loves: ['berry_jam', 'moonpetal', 'pottery_shard'], likes: ['flower', 'honey_cake', 'cider'], dislikes: ['iron_ore', 'chaos_shard'],
    portrait: 'portraits/pell.png', look: { sheet: 'pell', skin: '#f6dcc4', hair: '#8a5030', hairStyle: 'buns', eyes: '#6a4a9a', eyeStyle: 'soft', blush: true, cut: 'tunic', outfit: '#7a5ac0', accent: '#f0e0ff', pants: '#4a4060', boots: '#5a3a2a', gear: [['pack', '#b08040']] }, schedule: [[6, 'fountain_side']], // by the fountain all day
    week: {
      Moon: [[6, 'fountain_side'], ...LANTERNS],
      Hearth: [[6, 'fountain_side'], [10, 'store_front'], [11, 'fountain_side']], // shopping for Grandpa's supper
      Star: [[6, 'fountain_side'], [19, 'store_porch']], // Tobin's stories
    },
  },
  // ---- Chapter 2 (CHAPTER2_PLAN.md §5). Bondable from the day they appear, with gifts and daily talk; their heart
  // events wait for the talk system's step 6. Until they are drawn they use the generated look. `week` gives a
  // weekday its own schedule (story/townsfolk.md); a day not named uses `schedule`.
  percy: {
    name: 'Percy Lyle', title: 'D-Rank Ascendant', color: '#e8c860',
    portrait: 'portraits/percy.png',
    look: { sheet: 'percy', skin: '#f6dcc8', hair: '#e8c860', hairStyle: 'swept', eyes: '#3a70c0', eyeStyle: 'soft', build: 'slim', cut: 'coat', outfit: '#2f4a9a', accent: '#e8c050', inner: '#f4f0e4', pants: '#e8e0cc', boots: '#2a1e18', gloves: '#f2eee6', acc: 'cape', accColor: '#8a2a3a' },
    loves: ['honey_cake', 'grilled_fish', 'duellist_edge'], likes: ['bread', 'cider'], dislikes: ['turnip', 'slime_gel'],
    schedule: [[6, 'inn_front'], [9, 'plaza_n'], [12, 'fountain_side'], [14, 'plaza_e'], [18, 'inn_front']],
    week: {
      Ember: [[6, 'inn_front'], [8, 'academy_yard'], [17, 'inn_front']], // drills at the Academy
      Gale: [[6, 'inn_front'], [10, 'fountain_side'], [12, 'inn_front']], // the letter home, rewritten six times
      Hearth: [[6, 'inn_front'], [8, 'plaza_n'], [10, 'store_front'], [12, 'forge_front'], [14, 'apoth_front'], [16, 'plaza_s'], [18, 'inn_front']], // "inspecting" the town
      Star: [[6, 'inn_front'], [8, 'percy_bureau'], [18, 'inn_front']], // hoping for a promotion
    },
    fest: { quiet_day: [[6, 'inn_front'], [10, 'fountain_side'], [13, 'plaza_n'], [17, 'inn_front']] }, // no promotions today
    hideUntilFlag: 'coach_arrived',
  },
  thessaly: {
    name: 'Thessaly Wynd', title: 'Enchanter', color: '#b8a0e0',
    portrait: 'portraits/thessaly.png',
    look: { sheet: 'thessaly', skin: '#ecd2c0', hair: '#e8e4ec', hairStyle: 'long', eyes: '#5a8a7a', eyeStyle: 'old', cut: 'robe', outfit: '#4a3a6a', accent: '#c8a858', inner: '#d8d0c0', pants: '#3a3048', boots: '#3a2a24', acc: 'scarf', accColor: '#7a5a9a', gear: [['satchel', '#6a4a30']] },
    loves: ['herb_tea', 'gilded_idol', 'seer_band'], likes: ['honey', 'cider', 'moonpetal'], dislikes: ['chaos_shard', 'turnip'],
    schedule: [[6, 'artisan_out']], // out of her tower at last, and no further than the Artisan gate
    week: { // story/townsfolk.md, "Her week"
      Moon: { when: OPEN('artisan'), at: [[6, 'artisan_out'], [18, 'tower_front']] }, // up on the roof at night, watching the Scar
      Hearth: { when: OPEN('gardens'), at: [[6, 'artisan_out'], [10, 'library:books'], [17, 'artisan_out']] }, // arguing with the books
      Star: { when: OPEN('gardens'), at: [[6, 'artisan_out'], [9, 'altar_front'], [17, 'artisan_out']] }, // at the Sanctuary altar, alone
    },
    hideUntilFlag: 'ward_broken',
  },
  // ---- Step 4e (WORLD_PLAN.md §10): the three townsfolk the canon makes bondable (story/townsfolk.md, "Bondable
  // townsfolk"). Hearts, gifts and daily talk from the start; their heart events are locked slots until 4g. Looks are
  // placeholders (art-src/folk/PROMPTS.md); homes, hours and weeks are placeholders for Drew.
  linnet: { // 34. The Appraisal Office from nine to five; until the Artisan District opens, a table on the east plaza
    name: 'Linnet Grey', title: 'Appraiser', color: '#8ab0b8',
    portrait: 'portraits/linnet.png',
    look: { sheet: 'linnet', skin: '#f2d6c4', hair: '#8a7460', hairStyle: 'long', eyes: '#5a6a7a', cut: 'coat', outfit: '#9a9ca4', accent: '#2a8a8a', pants: '#3a3a44', boots: '#6a4a2a' },
    loves: ['pottery_shard', 'old_coin', 'herb_tea'], likes: ['corroded_trinket', 'gilded_idol', 'berry_jam'], dislikes: ['slime_gel', 'minnow'],
    hours: [8, 22],
    schedule: [[8, 'tf_stall_ne'], [13, 'tf_bench_e'], [14, 'tf_stall_ne'], [18, 'west_garden']],
    week: {
      ...EVERY([{ when: OPEN('artisan'), at: LINNET_WORK }]),
      Sun: [{ when: OPEN('market'), at: [[8, 'jory_cart'], [11, 'plaza_e'], [16, 'west_garden']] }, { at: [[8, 'plaza_e'], [16, 'west_garden']] }], // buying "junk" in case
      Moon: [{ when: { ...OPEN('artisan'), ...OPEN('gardens') }, at: [...LINNET_WORK, [19, 'library:club']] }, { when: OPEN('artisan'), at: LINNET_WORK }], // book club with Mira and Odessa
      Star: [{ when: OPEN('gardens'), at: [[8, 'terrace_bench'], [10, 'library:books'], [16, 'west_garden']] }, { when: OPEN('artisan'), at: LINNET_WORK }], // the Library
    },
  },
  goldie: { // 29. The shelter all day; Sun-day an adoption stall at the market; Root-day at Lio's with her patients
    name: 'Goldie Moray', title: 'Animal Shelter', color: '#e8b048',
    portrait: 'portraits/goldie.png',
    look: { sheet: 'goldie', skin: '#e0b088', hair: '#e8c060', hairStyle: 'wild', eyes: '#4a7a3a', cut: 'apron', outfit: '#c0602a', accent: '#3a7a4a', pants: '#6a4a30', boots: '#5a3a24' },
    loves: ['grilled_fish', 'egg', 'berry'], likes: ['minnow', 'bread', 'turnip'], dislikes: ['hound_fang', 'slime_gel'],
    hours: [7, 21],
    schedule: [[7, 'pond'], [10, 'pond_walk'], [13, 'pond'], [17, 'knight_circle']], // the shelter shut behind its gate: out with whoever needs walking
    week: {
      ...EVERY([{ when: OPEN('residential'), at: [[7, 'shelter_front'], [12, 'east_road'], [13, 'shelter_front']] }]),
      Sun: [[7, 'pond'], [9, 'tf_stall_e'], [15, 'pond'], [17, 'knight_circle']], // the adoption stall
      Root: [[7, 'pond'], [9, 'apoth_front'], [13, 'pond_walk'], [17, 'knight_circle']], // at Lio's clinic with her patients
      Hearth: [[7, 'pond'], [14, 'plaza_w'], [15, 'plaza_s'], [16, 'fountain_side'], [17, 'pond']], // every dog in the shelter through the plaza at once
    },
  },
  calder: { // 50. Married: kin only. Afternoons copying songbooks in the Library; the tavern from six to the small hours
    name: 'Calder Strand', title: 'Bard', color: '#a04a5a',
    portrait: 'portraits/calder.png',
    look: { sheet: 'calder', skin: '#e0b898', hair: '#2a2a30', hairStyle: 'long', eyes: '#4a3a2a', cut: 'coat', outfit: '#7a2a34', accent: '#d0a040', pants: '#2a2228', boots: '#3a2418', acc: 'beard', extra: 'hat' },
    loves: ['cider', 'honey', 'herb_tea'], likes: ['ale', 'bread', 'berry_jam'], dislikes: ['iron_ore', 'stone'],
    hours: [10, 24],
    schedule: [[10, 'fountain_side'], [12, 'tf_bench_w'], [16, 'plaza_s'], [18, 'fountain_east']], // the tavern shut: he plays the fountain instead
    week: {
      ...EVERY([{ when: { ...OPEN('gardens'), ...OPEN('leisure') }, at: [[10, 'fountain_side'], [12, 'library:books'], [17, 'plaza_s'], [18, 'tavern:stage']] },
        { when: OPEN('leisure'), at: [[10, 'fountain_side'], [12, 'tf_bench_w'], [17, 'plaza_s'], [18, 'tavern:stage']] }]),
      Hearth: [{ when: OPEN('leisure'), at: [[10, 'fountain_side'], [13, 'plaza_s'], [18, 'tavern:stage']] }, { at: [[10, 'fountain_side'], [13, 'plaza_s'], [18, 'fountain_east']] }], // busking in the plaza for children
    },
  },
  // ---- Step 4g (WORLD_PLAN.md §7): four townsfolk who were villagers, now with hearts, to 10 and the vow
  // (story/love_interests.md). Gift tastes are mine (the canon gives none): placeholders for Drew. Homes are in
  // systems/whereabouts.js, as everyone's.
  nell: { // 40, the baker; a widow (Tom). Bakes before dawn; Hearth-day pies from the window. The fork: Rusk (love_interests.md)
    name: 'Nell Wicker', title: 'Baker', color: '#d89a5a',
    portrait: 'portraits/nell.png', look: { sheet: 'nell' },
    loves: ['flour', 'honey', 'berry_jam'], likes: ['egg', 'berry', 'cider'], dislikes: ['slime_gel', 'chaos_shard'],
    hours: [6, 21], rainIndoors: true,
    schedule: [[6, 'plaza_n'], [14, 'plaza_s'], [17, 'west_garden']], // the bakery behind its gate: loaves from a basket at the Bureau steps
    week: { ...EVERY([{ when: OPEN('market'), at: [[6, 'bakery_front'], [14, 'plaza_s'], [16, 'bakery_front']] }]),
      Hearth: [{ when: OPEN('market'), at: [[6, 'bakery_front']] }, { at: [[6, 'plaza_n']] }] }, // pies from the window all day
  },
  maddy: { // 42, cook at the inn; Wren and Corrie's mother, widowed (Joss) in the refugee winter
    name: 'Maddy Ashby', title: 'Cook at the Inn', color: '#b0604a',
    portrait: 'portraits/maddy.png', look: { sheet: 'maddy' },
    loves: ['trout', 'honey', 'herb_tea'], likes: ['egg', 'turnip', 'flour'], dislikes: ['slime_gel', 'koi'],
    hours: [6, 20], rainIndoors: true,
    schedule: [[6, 'store_front'], [8, 'tf_stall_ne'], [11, 'east_garden'], [14, 'tf_stall_e'], [16, 'store_front']],
    week: EVERY([{ when: OPEN('residential'), at: [[6, 'inn_front'], [9, 'store_front'], [10, 'inn_front']] }]), // the inn kitchen, out on the step
  },
  odessa: { // 27, the schoolteacher; the old stories when the inspector isn't looking. The fork: Hale's poems
    name: 'Odessa Finch', title: 'Schoolteacher', color: '#6a7ab8',
    portrait: 'portraits/odessa.png', look: { sheet: 'odessa' },
    loves: ['old_coin', 'honey_cake', 'moonpetal'], likes: ['herb_tea', 'berry_jam', 'pottery_shard'], dislikes: ['hound_fang', 'slime_gel'],
    hours: [7, 21], rainIndoors: true,
    schedule: [[7, 'tf_bench_s'], [10, 'pond_walk'], [13, 'tf_bench_s'], [17, 'fountain_side'], [18, 'terrace_bench']],
    week: { Moon: [{ when: OPEN('gardens'), at: [...LESSONS, [19, 'library:club']] }, { at: LESSONS }], Ember: LESSONS, Root: LESSONS, Gale: LESSONS }, // lessons by the old stage
  },
  calloway: { // 44, A-rank, Commander of the Academy (Ch 2). Brisa's letters on Ember-day
    name: 'Ysra Calloway', title: 'Commander', color: '#a02a2a',
    portrait: 'portraits/calloway.png', look: { sheet: 'calloway', skin: '#c89070', hair: '#3a2a24', hairStyle: 'ponytail', eyes: '#6a4a2a', eyeStyle: 'sharp', build: 'broad', cut: 'armor', outfit: '#7a8090', accent: '#c03a30', inner: '#3a3040', pants: '#2e2a34', boots: '#2a2024', gloves: '#3a3040', acc: 'cape', accColor: '#a02a2a' },
    loves: ['iron_ore', 'hound_fang', 'trout'], likes: ['bread', 'ale', 'stone'], dislikes: ['honey_cake', 'moonpetal'],
    at: 'academy_yard', schedule: [[6, 'inn_front'], [7, 'academy_yard'], [13, 'ring_watch'], [18, 'inn_front']], week: { Ember: [[6, 'inn_front'], [7, 'academy_yard'], [18, 'inn_front']] }, fest: { quiet_day: [[6, 'inn_front'], [10, 'plaza_e'], [16, 'inn_front']] }, hideUntilFlag: 'coach_arrived', allWeather: true,
  },
  // ---- The team (WORLD_PLAN.md §7, step 4f; story/love_interests.md). Both fight beside you (data/team.js).
  jessamy: { // 26, D-rank, halberd. The left-hand post of the Gate Quarter arch from six to two; after her shift, the town;
    // every night her father's round out to the last lamp on the wood road. Ember-day drill in the Academy yard.
    name: 'Jessamy Thorpe', title: 'Gate Warden', color: '#6a7480',
    portrait: 'portraits/jessamy.png',
    look: { sheet: 'jessamy', skin: '#e2c09a', hair: '#4a3020', hairStyle: 'bob', eyes: '#7a8a96', cut: 'armor', outfit: '#2a2a30', accent: '#c0c4cc', pants: '#2a2428', boots: '#1a1418' },
    loves: ['hearth_pie', 'iron_ore', 'cider'], likes: ['bread', 'trout', 'stone'], dislikes: ['slime_gel'],
    hours: [6, 23],
    schedule: [[6, 'tf_arch_w'], [14, 'east_garden'], [16, 'knight_circle'], [19, 'plaza_w'], [21, 'gate_w']],
    week: {
      Ember: [{ when: OPEN('combat'), at: [[6, 'tf_arch_w'], [14, 'academy_yard'], [17, 'east_garden'], [21, 'gate_w']] }], // drill: the best in the rank, never promoted
      Hearth: [[6, 'tf_arch_w'], [14, 'east_garden'], [15, 'tf_bench_w'], [18, 'knight_circle'], [21, 'gate_w']], // cleaning her father's lantern on a bench
    },
  },
  rhea: { // 27, C-rank, lance, from Gullhaven. Met at the Deepwood's wild rift; in town once you have closed it together.
    // Out hunting before dawn and back by four (data/outings.js VISITS: the Deepwood); the inn; the tavern's end table.
    name: 'Rhea Voss', title: 'Rift-Hunter', color: '#5a8a72',
    portrait: 'portraits/rhea.png',
    look: { sheet: 'rhea', skin: '#c8956a', hair: '#a8805a', hairStyle: 'short', eyes: '#4a3020', cut: 'coat', outfit: '#5a7a62', accent: '#6a4a30', pants: '#5a4434', boots: '#3a2418' },
    loves: ['grilled_fish', 'trout', 'herb_tea'], likes: ['bread', 'ale', 'hound_fang'], dislikes: ['koi', 'slime_gel'],
    hours: [6, 23],
    schedule: [[6, 'inn_front'], [16, 'inn_front'], [18, 'tf_bench_e'], [21, 'inn_front']],
    week: {
      ...EVERY([{ when: OPEN('leisure'), at: [[6, 'inn_front'], [16, 'inn_front'], [18, 'tavern:end_table']] }]), // evenings at the tavern's end table, with the book
      Sun: [{ when: OPEN('market'), at: [[6, 'inn_front'], [9, 'jory_cart'], [11, 'inn_front'], [18, 'tf_bench_e']] }, { when: OPEN('leisure'), at: [[6, 'inn_front'], [16, 'inn_front'], [18, 'tavern:end_table']] }], // a sealed purse into Jory's cart, for the south (else her everyday)
      Gale: [{ when: OPEN('coach'), at: [[6, 'inn_front'], [10, 'coach_stop'], [12, 'inn_front'], [18, 'tf_bench_e']] }, { when: OPEN('leisure'), at: [[6, 'inn_front'], [16, 'inn_front'], [18, 'tavern:end_table']] }], // at the wagon, not expecting anything
    },
    hideUntilFlag: 'rhea_rift',
  },
};

export function npcShortName(id) {
  if (id === 'tobin') return 'Tobin';
  if (id === 'calloway') return 'Calloway';
  return NPCS[id]?.name.split(' ')[0];
}

// People who are seen once, in a staged scene (systems/stage.js), and never walk the town. Named here so the
// dialogue window can show them.
export const PASSERS = {
  bram: { name: 'Bram Oakes', portrait: 'portraits/bram.png', look: { sheet: 'bram', skin: '#e0b090', hair: '#c8c4bc', hairStyle: 'short', eyes: '#4a3a2a', eyeStyle: 'old', build: 'broad', cut: 'vest', outfit: '#5a4030', inner: '#d8c8a8', accent: '#a07040', pants: '#4a3a2c', boots: '#3a2618', acc: 'beard', accColor: '#c8c4bc' } },
  coachman: { name: 'Driver', portrait: 'portraits/coachman.png', look: { sheet: 'coachman', skin: '#d8a880', hair: '#5a4030', hairStyle: 'short', eyes: '#3a2a1a', cut: 'coat', outfit: '#3a4a3a', accent: '#a08040', inner: '#d8d0b8', pants: '#3a3028', boots: '#2a1a10', extra: 'hat' } },
};

export const GIFT_LINES = {
  love: ["How did you know? I love these!", "Oh, I've been hoping for one of these. Thank you!"],
  like: ["Thanks, I like that.", "That's lovely of you. Thank you."],
  neutral: ["Thanks for thinking of me.", "For me? Thank you."],
  dislike: ["I don't much care for these, I'm afraid.", "Thanks for the thought, but once is plenty."],
};

// A gift has already changed hands when they answer. Each reply fits every item in that preference.
export const GIFT_REPLIES = {
  mira: {
    love: ["Oh, that's my favourite! Sorry, was that loud?", "Can we keep this between us? I'm not sharing."],
    like: ["That's lovely. I'll make a little room on my desk.", "For me? Oh, thank you, I do like these."],
    neutral: ["Thank you. I'll just put this somewhere safe.", "Oh! Give me a second to put my pen down. Thank you."],
    dislike: ["Oh dear. Could we stick to tea next time?", "I'll take it, but I really wish you hadn't."],
  },
  garrick: {
    love: ["Now that's worth stopping work for.", "Good eye. Couldn't have picked better myself."],
    like: ["Aye, I can use that. Thanks.", "Good stuff. Much obliged."],
    neutral: ["I'll find a use for it.", "Leave it there. Thanks."],
    dislike: ["Try Lio next time. She likes these.", "Can't say I'm fond of it."],
  },
  lio: {
    love: ["Oh, I love this! Sorry, I nearly took your fingers off.", "For me? All of it? Oh, thank you!"],
    like: ["I was just wishing I had some of this!", "Ooh, that's a good one. Thank you!"],
    neutral: ["Hang on, I've got room in here somewhere. Thanks!", "Oh, that's kind of you!"],
    dislike: ["Oh. I think I'll keep this outside.", "I wish you'd brought me a handful of weeds instead. I like weeds!"],
  },
  tobin: {
    love: ["Well, bless you. That's an old favourite of mine.", "Give me the pick of the whole market and I'd still choose this."],
    like: ["Aye, that'll do nicely. Thank you, dear.", "Just what I needed. Saves me a trip."],
    neutral: ["That's kind of you, young'un.", "I'll tuck it away for later. Ta."],
    dislike: ["Best keep that well away from the produce.", "What am I to do with this, scare the crows?"],
  },
  sable: {
    love: ["Where did you get this? I'd like more.", "I was hoping you'd let me have that."],
    like: ["Good choice. I'll keep it.", "You know my tastes better than I thought."],
    neutral: ["All right. I'll take it.", "For me? Hm."],
    dislike: ["One of these is quite enough.", "I'll find someone who likes it. I don't."],
  },
  wren: {
    love: ["How did you know? Wait, let me guess who told you!", "Oh, I love these! I'm showing Pell."],
    like: ["That's a good one! Mum would agree.", "Oh, lovely! I know just where to put this."],
    neutral: ["For me? Thanks! What's the story behind it?", "I'll squeeze it in next to my notebook. Thanks!"],
    dislike: ["Oh. I was hoping for a bun.", "I'm going to need a different bag for this."],
  },
  hollis: {
    love: ["Oh, lovely! That's made my day, that has.", "I'd carry trunks up six flights of stairs for this."],
    like: ["That's grand. Thank you kindly.", "I was running a bit short of that. Cheers!"],
    neutral: ["Hand it over, then. I've room for it.", "Thank you kindly. Nice of you to think of me."],
    dislike: ["That takes me back somewhere I'd rather forget.", "I'll pass this on if you don't mind."],
  },
  pell: {
    love: ["Oh, look at the colour! I wish I had a pencil that shade.", "My favourite! I want to draw it first."],
    like: ["That's lovely. Grandpa will want a look, too.", "I like it! Did you pick it out yourself?"],
    neutral: ["Oh, thank you. I'll show Grandpa.", "For me? That's kind of you."],
    dislike: ["It's rather ugly. Then again, it might be fun to draw.", "I'm never quite sure what to do with these."],
  },
  percy: {
    love: ["For me? Oh, splendid! Mother never lets me choose my own presents.", "How absolutely splendid. I shall write home about this."],
    like: ["Excellent choice. You have very good taste.", "I do like these. How kind of you."],
    neutral: ["I accept with thanks.", "That's very civil of you."],
    dislike: ["Oh. Is it too late to decline?", "Mother says one must always thank the giver. Thank you."],
  },
  thessaly: {
    love: ["Ah. Now you have my attention.", "I've been looking for this. You've saved me a good deal of trouble."],
    like: ["Hm. You do have some sense.", "Good. I've a use for that."],
    neutral: ["Put it over there, would you?", "I'll have a look at it later."],
    dislike: ["Next time, come empty-handed.", "I've thrown better things out of my window."],
  },
  linnet: {
    love: ["Oh, lovely. I think I'll keep this one for myself.", "How did you know I was looking for this?"],
    like: ["An interesting choice. I like it.", "That's a particularly nice example. Thank you."],
    neutral: ["A gift? For a moment I thought you wanted a valuation.", "Thank you. I'll take a closer look later."],
    dislike: ["I'd rather you kept these away from my papers.", "Oh dear. I hope you didn't pay much for this."],
  },
  goldie: {
    love: ["Oh, my favourite! I'd better hide it from the dogs.", "You've made me very happy. And a few noses very curious."],
    like: ["Lovely! I'll take this back to the shelter.", "Oh, I like these. Thanks, love!"],
    neutral: ["Thank you! Here, let me wipe my hands.", "Oh, how kind! Sorry about the fur."],
    dislike: ["Please don't bring any more of these around the animals.", "Oh, love. I'd better get that out of sight."],
  },
  calder: {
    love: ["Just the thing for my voice. Thank you, friend.", "Oh, that's a favourite of mine. You know how to keep a singer happy."],
    like: ["That's very welcome, friend.", "Much obliged. I do enjoy these."],
    neutral: ["Thank you, friend. I'll find room in my case.", "For me? How kind."],
    dislike: ["Heavy, isn't it? I'm a little old to take up mining.", "I'll see if the smith wants this."],
  },
  nell: {
    love: ["Oh, I know exactly what I'll bake with this!", "Lovely. I can't seem to keep enough of this in the kitchen."],
    like: ["That's a treat. Thank you, dear.", "Good choice, love. I do like that."],
    neutral: ["Let me dust the flour off my hands first. Thank you.", "Thank you, dear. You needn't have."],
    dislike: ["Mercy. That's going nowhere near my bread.", "I don't fancy this at all, love."],
  },
  maddy: {
    love: ["Oh, look at that. I'm saving some for myself for once.", "You're spoiling me, love. I could get used to it."],
    like: ["Lovely. That'll come in handy in the kitchen.", "Good timing, love. I was nearly out."],
    neutral: ["For me? Here, let me take it.", "That was kind of you, love."],
    dislike: ["What on earth am I going to do with this?", "This'll have to stay out of my kitchen, love."],
  },
  odessa: {
    love: ["Oh! How did you know? Did one of the children tell you?", "This is lovely. I'm going to be smiling all through my marking."],
    like: ["I'll take this along to my next book club meeting. Thank you.", "What a nice surprise. I do like these."],
    neutral: ["Thank you. How thoughtful of you.", "For me? That's very kind."],
    dislike: ["I'd better put this where the children can't find it.", "I can think of a dozen children who'd love this. I'm afraid I don't."],
  },
  calloway: {
    love: ["Excellent. You've got a good eye.", "If I sent the whole company shopping for me, they couldn't do better."],
    like: ["That'll do nicely. Thank you.", "A sound choice. I can use that."],
    neutral: ["Thank you, Ascendant.", "Very kind of you."],
    dislike: ["A bit too delicate for my taste.", "I'd prefer something more practical next time."],
  },
  jessamy: {
    love: ["If Hale asks, this was a personal gift. I'm keeping it.", "Oh, this is my favourite. How did you know?"],
    like: ["I can use that. Much obliged.", "Good choice. Thank you."],
    neutral: ["A personal gift. Right. Thank you.", "I'll put it with my things after duty."],
    dislike: ["Ugh. I'll need to wash my gloves.", "Please don't bring me any more of that stuff."],
  },
  rhea: {
    love: ["That's just what I fancy after a hunt.", "That's my favourite. I'll owe you one."],
    like: ["Useful. Thanks.", "That's good stuff. Where'd you find it?"],
    neutral: ["I'll make room in the pack.", "Thanks. What do I owe you?"],
    dislike: ["Can't use this. I'll trade it.", "If you're bringing me something again, make it tea."],
  },
};

// Ambient villagers (no bonds) for life in the town. Their lines are in src/data/talk/<name>.js. A villager with a
// `schedule` (and `week`, `fest`) moves as the cast do; one without stands at `at`. Routines: story/townsfolk.md.
export const VILLAGERS = [
  // Chapter 2 arrivals without a bond (CHAPTER2_PLAN.md §5). `id` is their talk id when it is not the first word of
  // their name; `schedule` (and `week`) move them as the cast are moved; `hideUntilFlag` keeps them away until
  // they have come; `allWeather` keeps them out in the rain, where townsfolk go indoors.
  { id: 'lisle', name: 'Corvina Lisle', portrait: 'portraits/lisle.png', look: { sheet: 'lisle', skin: '#f0d8c8', hair: '#8a8a94', hairStyle: 'bob', eyes: '#4a4a5a', eyeStyle: 'sharp', cut: 'coat', outfit: '#2a2a34', accent: '#c0c4d0', inner: '#ecece8', pants: '#24242c', boots: '#1a1a20', gloves: '#e8e8e8' },
    at: 'lisle_desk', schedule: [[6, 'inn_front'], [8, 'lisle_desk'], [12, 'fountain_side'], [13, 'lisle_desk'], [18, 'inn_front']], fest: { quiet_day: [[6, 'inn_front'], [12, 'fountain_side'], [14, 'inn_front']] }, hideUntilFlag: 'coach_arrived', allWeather: true },
  { id: 'gaunt', name: 'Marcellus Gaunt', portrait: 'portraits/gaunt.png', look: { sheet: 'gaunt', skin: '#f0c8a8', hair: '#b8b0a0', hairStyle: 'short', eyes: '#5a3a20', eyeStyle: 'old', build: 'broad', cut: 'coat', outfit: '#6a1e2e', accent: '#e0b040', inner: '#f0e0c0', pants: '#3a2228', boots: '#2a1a14', acc: 'beard', accColor: '#b8b0a0', extra: 'hat' },
    at: 'auction_door', schedule: [[6, 'inn_front'], [9, 'auction_door'], [12, 'plaza_e'], [14, 'auction_door'], [18, 'inn_front']], fest: { quiet_day: [[6, 'inn_front'], [11, 'plaza_e'], [16, 'inn_front']] }, hideUntilFlag: 'gaunt_arrived', allWeather: true },
  // ---- Step 4e (WORLD_PLAN.md §10): the townsfolk in the canon from the start (story/townsfolk.md, "Townsfolk", and the
  // Whitlocks). Friendship without hearts: talk files, no gifts. `home` is where they sleep (systems/whereabouts.js):
  // a building, a district gate, or the road out. Looks, homes, hours and weeks are placeholders for Drew.
  { id: 'rusk', name: 'Rusk Marlow', portrait: 'portraits/rusk.png', look: { sheet: 'rusk' }, home: { b: 'tavern', district: 'leisure', bed: 25 }, hours: [11, 24],
    schedule: [[11, 'tf_stall_e'], [13, 'store_porch'], [15, 'tf_bench_e'], [19, 'tf_bench_w']], // the tavern shut: nowhere to be
    week: { ...EVERY([{ when: OPEN('leisure'), at: [[11, 'tf_stall_e'], [13, 'store_porch'], [15, 'tavern:tap'], [19, 'tavern:floor'], [21, 'tavern:tap']] }]),
      Sun: [{ when: { ...OPEN('leisure'), ...OPEN('market') }, at: [[11, 'bakery_front'], [12, 'tf_stall_e'], [15, 'tavern:tap'], [19, 'tavern:floor'], [21, 'tavern:tap']] }, // a bun from Nell, bought very slowly
        { when: OPEN('leisure'), at: [[11, 'tf_stall_e'], [13, 'store_porch'], [15, 'tavern:tap'], [19, 'tavern:floor'], [21, 'tavern:tap']] }] } },
  { id: 'agathe', name: 'Mother Agathe', portrait: 'portraits/agathe.png', look: { sheet: 'agathe' }, home: { b: 'inn', district: 'residential', bed: 22 }, hours: [7, 21],
    schedule: [[7, 'store_front'], [9, 'tf_flowers_e'], [12, 'east_garden'], [14, 'store_front'], [17, 'tf_bench_e']],
    week: { ...EVERY([{ when: OPEN('residential'), at: [[7, 'inn_front'], [10, 'store_front'], [11, 'inn_front']] }]), // the inn, and Tobin's for the day's needs; Hearth-day tea with Lio at four
      Sun: [{ when: { ...OPEN('residential'), ...OPEN('market') }, at: [[7, 'inn_front'], [9, 'bakery_front'], [10, 'plaza_e'], [11, 'inn_front']] },
        { when: OPEN('residential'), at: [[7, 'inn_front'], [10, 'store_front'], [11, 'inn_front']] }] } },
  { id: 'bastian', name: 'Bastian Moss', portrait: 'portraits/bastian.png', look: { sheet: 'bastian' }, home: { b: 'hospital', district: 'gatequarter', bed: 24 }, hours: [7, 22],
    schedule: [[7, 'apoth_front'], [9, 'plaza_n'], [12, 'apoth_front'], [13, 'plaza_n'], [19, 'east_garden']],
    week: { ...EVERY([{ when: OPEN('gatequarter'), at: [[7, 'hospital_front'], [12, 'apoth_front'], [13, 'hospital_front'], [19, 'east_garden']] }]), // a word with Lio at noon
      Root: [{ when: OPEN('gatequarter'), at: [[7, 'apoth_front'], [17, 'hospital_front'], [19, 'east_garden']] }, { at: [[7, 'apoth_front'], [19, 'east_garden']] }] } }, // Lio's clinic all day
  { id: 'jory', name: 'Jory Tallow', portrait: 'portraits/jory.png', look: { sheet: 'jory' }, home: { b: 'inn', district: 'residential' }, hours: [8, 21],
    days: ['Sun', 'Moon', 'Ember', 'Root', 'Hearth', 'Star'], // Gale-day he is out on the south road, and nobody asks
    schedule: [[8, 'plaza_e'], [12, 'store_front'], [13, 'plaza_e'], [17, 'east_road']],
    week: { Sun: [{ when: OPEN('market'), at: [[8, 'jory_cart'], [17, 'east_road']] }, { at: [[8, 'plaza_e'], [17, 'east_road']] }] } }, // the cart, restocked
  { id: 'marten', name: 'Marten Crane', portrait: 'portraits/marten.png', look: { sheet: 'marten' }, home: { b: 'house_nw', bed: 20 }, hours: [8, 19],
    schedule: [[8, 'fountain_side'], [12, 'tf_bench_s'], [14, 'fountain_side']], // by the fountain, near Pell
    week: { Root: [{ when: OPEN('residential'), at: [[8, 'fountain_side'], [14, 'bath_front'], [17, 'fountain_side']] }, { at: [[8, 'fountain_side'], [14, 'pond'], [17, 'fountain_side']] }], // the Soakers
      Hearth: [[8, 'fountain_side'], [14, 'store_porch']] } }, // chess with Tobin, lost on purpose
  { id: 'sully', name: 'Sully Brook', portrait: 'portraits/sully.png', look: { sheet: 'sully' }, home: { b: 'bathhouse', district: 'residential', bed: 23 }, hours: [7, 22],
    schedule: [[7, 'pond_walk'], [12, 'tf_bench_e'], [14, 'pond'], [19, 'pond_walk']], // the bathhouse shut: his feet in the pond
    week: EVERY([{ when: OPEN('residential'), at: [[7, 'bath_front'], [12, 'tf_bench_e'], [13, 'bath_front']] }]) }, // the book on bets goes round the plaza at noon
  { id: 'hale', name: 'Sergeant Hale', portrait: 'portraits/hale.png', look: { sheet: 'hale' }, home: { gate: 'gatequarter' }, hours: [6, 22], // the wardens' barracks
    schedule: [[6, 'gate_w'], [9, 'plaza_n'], [11, 'plaza_e'], [13, 'gate_w'], [17, 'fountain_side'], [18, 'gate_w']],
    week: { Sun: [{ when: OPEN('market'), at: [[6, 'gate_w'], [9, 'jory_cart'], [12, 'plaza_e'], [13, 'gate_w'], [17, 'fountain_side'], [18, 'gate_w']] }, // watching Jory's cart
        { at: [[6, 'gate_w'], [9, 'plaza_e'], [11, 'tf_board'], [13, 'gate_w'], [17, 'fountain_side'], [18, 'gate_w']] }] }, allWeather: true }, // a warden stands in the rain
  // The Whitlocks walk in from their farm (the East Road is step 5: until then they come and go by the west road).
  { id: 'abe', name: 'Abe Whitlock', portrait: 'portraits/abe.png', look: { sheet: 'abe' }, home: { edge: 'gate_w' }, hours: [8, 17], days: ['Sun', 'Moon', 'Root'],
    schedule: [[8, 'gate_w'], [9, 'store_front'], [11, 'apoth_front'], [13, 'tf_bench_w'], [16, 'gate_w']], // seed on credit; the cow
    week: { Sun: [[8, 'gate_w'], [9, 'tf_stall_ne'], [12, 'store_front'], [14, 'tf_stall_ne'], [16, 'gate_w']] } }, // carrying Sunny's weaving to the stall
  { id: 'sunny', name: 'Sunny Whitlock', portrait: 'portraits/sunny.png', look: { sheet: 'sunny' }, home: { edge: 'gate_w' }, hours: [8, 17], days: ['Sun', 'Ember', 'Gale'],
    schedule: [[8, 'gate_w'], [9, 'store_front'], [11, 'tf_bench_s'], [14, 'lessons'], [16, 'gate_w']], // cloth for Tobin, spinning, then the children
    week: { Sun: [[8, 'gate_w'], [9, 'tf_stall_ne'], [13, 'tf_bench_s'], [16, 'gate_w']] } }, // her weaving on the stall
  { id: 'tilly', name: 'Tilly Whitlock', portrait: 'portraits/tilly.png', look: { sheet: 'tilly' }, home: { edge: 'gate_w' }, hours: [8, 16], days: ['Sun', 'Moon', 'Ember', 'Root', 'Gale'], child: true,
    schedule: [[8, 'gate_w'], [9, 'lessons_a'], [12, 'bureau_desk'], [13, 'lessons_a'], [15, 'gate_w']], // lessons; at noon, the assessor's desk
    week: { Sun: [[8, 'gate_w'], [9, 'bureau_desk'], [12, 'tf_stall_ne'], [15, 'gate_w']] } }, // watching Mira assess
  { id: 'kit', name: 'Kit Whitlock', portrait: 'portraits/kit.png', look: { sheet: 'kit' }, home: { edge: 'gate_w' }, hours: [8, 16], days: ['Sun', 'Moon', 'Ember', 'Root', 'Gale'], child: true, lively: true,
    schedule: [[8, 'gate_w'], [9, 'lessons_b'], [12, 'plaza_w'], [13, 'lessons_b'], [15, 'gate_w']], // at noon, Hollis's shadow
    week: { Sun: [[8, 'gate_w'], [9, 'tf_stage'], [11, 'fountain_side'], [12, 'plaza_w'], [15, 'gate_w']] } },
];
export const villagerId = (v) => v.id || v.name.toLowerCase();
