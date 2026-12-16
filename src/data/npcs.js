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
      Moon: { when: OPEN('gardens'), at: [[6, 'mira_home'], [8, 'bureau_desk'], [12, 'fountain_side'], [13, 'bureau_desk'], [18, 'plaza_e'], [19, 'library_front'], [21, 'mira_home']] }, // book club at the Library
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
      Hearth: [{ when: { 'flag.ch5_done': true, ...OPEN('leisure') }, at: [[6, 'forge_front'], [8, 'pond'], [12, 'forge_front'], [14, 'tavern_front'], [21, 'forge_front']] }, // with Hollis, after Chapter 5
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
        { at: [[6, 'plaza_n'], [11, 'plaza_e'], [15, 'plaza_n']] }],
      Moon: bakeryDay([null, [[11, 'plaza_n'], ...LANTERNS]]),
      Ember: bakeryDay([null, [[11, 'plaza_n']]]),
      Root: bakeryDay([null, [[11, 'plaza_n']]]),
      Gale: bakeryDay([OPEN('coach'), [[9, 'coach_stop'], [11, 'bureau_desk'], [12, 'plaza_n']]], [null, [[11, 'bureau_desk'], [12, 'plaza_n']]]), // the coach, then "anything for Ashby?"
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
      Hearth: [{ when: OPEN('leisure'), at: [[6, 'plaza_w'], [14, 'tavern_front']] }, { at: [[6, 'plaza_w']] }], // the corner table, facing the door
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
      Hearth: { when: OPEN('gardens'), at: [[6, 'artisan_out'], [10, 'library_front'], [17, 'artisan_out']] }, // arguing with the books
      Star: { when: OPEN('gardens'), at: [[6, 'artisan_out'], [9, 'altar_front'], [17, 'artisan_out']] }, // at the Sanctuary altar, alone
    },
    hideUntilFlag: 'ward_broken',
  },
};

// People who are seen once, in a staged scene (systems/stage.js), and never walk the town. Named here so the
// dialogue window can show them.
export const PASSERS = {
  bram: { name: 'Bram Oakes', portrait: 'portraits/bram.png', look: { sheet: 'bram', skin: '#e0b090', hair: '#c8c4bc', hairStyle: 'short', eyes: '#4a3a2a', eyeStyle: 'old', build: 'broad', cut: 'vest', outfit: '#5a4030', inner: '#d8c8a8', accent: '#a07040', pants: '#4a3a2c', boots: '#3a2618', acc: 'beard', accColor: '#c8c4bc' } },
  coachman: { name: 'Coachman', portrait: 'portraits/coachman.png', look: { sheet: 'coachman', skin: '#d8a880', hair: '#5a4030', hairStyle: 'short', eyes: '#3a2a1a', cut: 'coat', outfit: '#3a4a3a', accent: '#a08040', inner: '#d8d0b8', pants: '#3a3028', boots: '#2a1a10', extra: 'hat' } },
};

export const GIFT_LINES = {
  love: ['This is... perfect. How did you know?', 'Oh! I love this! Thank you!'],
  like: ['Thank you, this is lovely.', 'Oh, nice. I\'ll put this to use.'],
  neutral: ['Thanks, I suppose.', 'Oh. A... gift. Thank you.'],
  dislike: ['...Why would you give me this?', 'Ugh. No thank you.'],
};


// Ambient villagers (no bonds) for life in the town. Their lines are in src/data/talk/<name>.js. A villager with a
// `schedule` (and `week`, `fest`) moves as the cast do; one without stands at `at`. Routines: story/townsfolk.md.
export const VILLAGERS = [
  // Chapter 2 arrivals without a bond (CHAPTER2_PLAN.md §5). `id` is their talk id when it is not the first word of
  // their name; `schedule` (and `week`) move them as the cast are moved; `hideUntilFlag` keeps them away until
  // they have come; `allWeather` keeps them out in the rain, where townsfolk go indoors.
  { id: 'lisle', name: 'Corvina Lisle', portrait: 'portraits/lisle.png', look: { sheet: 'lisle', skin: '#f0d8c8', hair: '#8a8a94', hairStyle: 'bob', eyes: '#4a4a5a', eyeStyle: 'sharp', cut: 'coat', outfit: '#2a2a34', accent: '#c0c4d0', inner: '#ecece8', pants: '#24242c', boots: '#1a1a20', gloves: '#e8e8e8' },
    at: 'lisle_desk', schedule: [[6, 'inn_front'], [8, 'lisle_desk'], [12, 'fountain_side'], [13, 'lisle_desk'], [18, 'inn_front']], fest: { quiet_day: [[6, 'inn_front'], [12, 'fountain_side'], [14, 'inn_front']] }, hideUntilFlag: 'coach_arrived', allWeather: true },
  { id: 'calloway', name: 'Ysra Calloway', portrait: 'portraits/calloway.png', look: { sheet: 'calloway', skin: '#c89070', hair: '#3a2a24', hairStyle: 'ponytail', eyes: '#6a4a2a', eyeStyle: 'sharp', build: 'broad', cut: 'armor', outfit: '#7a8090', accent: '#c03a30', inner: '#3a3040', pants: '#2e2a34', boots: '#2a2024', gloves: '#3a3040', acc: 'cape', accColor: '#a02a2a' },
    at: 'academy_yard', schedule: [[6, 'inn_front'], [7, 'academy_yard'], [13, 'ring_watch'], [18, 'inn_front']], week: { Ember: [[6, 'inn_front'], [7, 'academy_yard'], [18, 'inn_front']] }, fest: { quiet_day: [[6, 'inn_front'], [10, 'plaza_e'], [16, 'inn_front']] }, hideUntilFlag: 'coach_arrived', allWeather: true },
  { id: 'gaunt', name: 'Marcellus Gaunt', portrait: 'portraits/gaunt.png', look: { sheet: 'gaunt', skin: '#f0c8a8', hair: '#b8b0a0', hairStyle: 'short', eyes: '#5a3a20', eyeStyle: 'old', build: 'broad', cut: 'coat', outfit: '#6a1e2e', accent: '#e0b040', inner: '#f0e0c0', pants: '#3a2228', boots: '#2a1a14', acc: 'beard', accColor: '#b8b0a0', extra: 'hat' },
    at: 'auction_door', schedule: [[6, 'inn_front'], [9, 'auction_door'], [12, 'plaza_e'], [14, 'auction_door'], [18, 'inn_front']], fest: { quiet_day: [[6, 'inn_front'], [11, 'plaza_e'], [16, 'inn_front']] }, hideUntilFlag: 'gaunt_arrived', allWeather: true },
];
export const villagerId = (v) => v.id || v.name.toLowerCase();
