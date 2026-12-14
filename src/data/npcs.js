// Bondable characters. `look.sheet` names drawn art in public/sprites/<sheet>.png; the rest of the look is the
// generator fallback used if that file is missing. `event` plays once at `event.hearts`.
// What everyone says in conversation lives in src/data/talk/<id>.js (TALK_SYSTEM.md).
export const NPCS = {
  mira: {
    name: 'Mira Ashdown', title: 'Bureau Assessor', color: '#e0a070',
    portrait: 'portraits/mira.png',
    look: { sheet: 'mira', skin: '#f8dcc4', hair: '#e0643a', hairStyle: 'bob', eyes: '#22a070', eyeStyle: 'soft', blush: true, cut: 'coat', outfit: '#25408a', accent: '#f2c860', inner: '#f4eee0', pants: '#232845', boots: '#5a3424', gloves: '#f2eee6', acc: 'scarf', accColor: '#d8343e' },
    loves: ['honey_cake', 'moonpetal', 'hearth_pie'], likes: ['herb_tea', 'berry_jam', 'turnip', 'koi'], dislikes: ['slime_gel', 'chaos_shard', 'hound_fang'],
    schedule: [[6, 'mira_home'], [8, 'bureau_desk'], [12, 'fountain_side'], [13, 'bureau_desk'], [18, 'plaza_e'], [21, 'mira_home']],
    event: {
      hearts: 3,
      lines: [
        ['mira', 'Oh — {name}. Sorry, I was... the capital sent new directives.'],
        ['mira', '"Assessors are reminded that F-rank Awakened are not to be deployed to active rift sites." Signed by the Ascendant Council.'],
        ['player', 'They\'re telling you to keep me away from the rifts?'],
        ['mira', 'They\'re telling me you\'re not worth the risk. I don\'t believe that. I\'ve seen what you\'ve built here.'],
        ['mira', 'Here. My mother\'s locket. It\'s silly, but... it always made me feel less alone. Keep it.'],
        ['system', 'Received: Hearth Locket. The bond resonates — Hearth power rises.'],
      ],
      reward: { item: 'bond_locket', power: 15 },
    },
  },
  garrick: {
    name: 'Garrick Vane', title: 'Blacksmith', color: '#c8a070',
    portrait: 'portraits/garrick.png',
    look: { sheet: 'garrick', skin: '#c88660', hair: '#9a9aa8', hairStyle: 'swept', eyes: '#7a4a24', eyeStyle: 'sharp', build: 'broad', cut: 'apron', outfit: '#7a4a2c', inner: '#c4542e', accent: '#d0a050', pants: '#3a3240', boots: '#3a2620', acc: 'beard', extra: 'headband', accColor: '#34344a' },
    loves: ['iron_ore', 'turnip_stew', 'grilled_fish'], likes: ['stone', 'wood', 'trout', 'honey'], dislikes: ['moonpetal', 'berry_jam'],
    schedule: [[6, 'forge_front'], [12, 'plaza_w'], [13, 'forge_front'], [19, 'fountain_side'], [21, 'forge_front']],
    event: {
      hearts: 3,
      lines: [
        ['garrick', '...Hah. Didn\'t hear you come in. Look at this.'],
        ['garrick', 'Fragments from the rift at Kestrel Ford. Kept \'em ten years. They hum the same as your Mark does.'],
        ['player', 'You think they\'re connected?'],
        ['garrick', 'I think the Council knows more about Marks than it tells us. And I think you should be ready when it matters.'],
        ['garrick', 'Take this. Iron Sword. On the house. Don\'t tell Tobin, he\'ll want a discount.'],
      ],
      reward: { item: 'iron_sword', power: 15 },
    },
  },
  lio: {
    name: 'Lio Fen', title: 'Herbalist', color: '#9ad080',
    portrait: 'portraits/lio.png',
    look: { sheet: 'lio', skin: '#f6dcc6', hair: '#58b05a', hairStyle: 'ponytail', eyes: '#c07a2a', eyeStyle: 'soft', blush: true, cut: 'robe', outfit: '#f2ead2', accent: '#3e9a54', inner: '#f8f2e0', pants: '#5a7a4a', boots: '#6a4a2a', belt: '#7a5a34', gear: [['flower', '#ff7ab0'], ['pack', '#a07040']] },
    loves: ['moonpetal', 'herb_tea', 'berry_jam'], likes: ['herb', 'berry', 'honey', 'thornbud'], dislikes: ['iron_ore', 'stone', 'warden_core'],
    schedule: [[6, 'pond'], [9, 'apoth_front'], [13, 'plaza_s'], [15, 'apoth_front'], [19, 'pond'], [21, 'apoth_front']],
    event: {
      hearts: 3,
      lines: [
        ['lio', '{name}! Look — I grew it! A moonpetal, in daylight!'],
        ['lio', 'I used soil from your homestead. There\'s something in it. Something warm.'],
        ['player', 'Warm?'],
        ['lio', 'Like a hearth. Like... your Mark. I think your power soaks into the places you care about.'],
        ['lio', 'Here, a recipe I\'ve been perfecting. And some tonics. For the brave fool who keeps going into the woods.'],
      ],
      reward: { items: { ether: 3, potion: 3 }, power: 15 },
    },
  },
  tobin: {
    name: 'Old Tobin', title: 'Provisioner', color: '#e8d090',
    portrait: 'portraits/tobin.png',
    look: { sheet: 'tobin', skin: '#e8b890', hair: '#f2eee6', hairStyle: 'short', eyes: '#3a3a3a', eyeStyle: 'old', cut: 'vest', outfit: '#a8602a', inner: '#eadcbc', accent: '#e0b048', pants: '#5c4a38', boots: '#4a2e1c', acc: 'beard', extra: 'hat', accColor: '#d8b45a', gear: [['satchel', '#8a5a30']] },
    loves: ['turnip', 'honey_cake', 'trout'], likes: ['egg', 'berry', 'wood', 'minnow'], dislikes: ['chaos_shard', 'slime_gel'],
    schedule: [[6, 'store_front'], [11, 'homestead_gate'], [12, 'plaza_e'], [14, 'store_front'], [20, 'fountain_side'], [21, 'store_front']],
    event: {
      hearts: 3,
      lines: [
        ['tobin', 'Ah, {name}. Sit. Have a turnip. No? Your loss.'],
        ['tobin', 'My grandmother told a story. Before the Bureau, before ranks — the Hearthkeepers. They didn\'t fight rifts. They sealed them.'],
        ['player', 'Sealed them... how?'],
        ['tobin', 'By having something worth protecting, she said. Home. People. Roots. Silly old story. Here — some seeds and coin. Grow something.'],
      ],
      reward: { items: { moon_seed: 2, turnip_seed: 5 }, gold: 300, power: 15 },
    },
  },
  sable: {
    name: 'Sable', title: 'A-Rank Ascendant', color: '#c080ff',
    portrait: 'portraits/sable.png',
    look: { sheet: 'sable', skin: '#f0d8cc', hair: '#2c2644', hairStyle: 'long', eyes: '#c060ff', eyeStyle: 'sharp', build: 'slim', cut: 'armor', outfit: '#5a5674', accent: '#a070e8', inner: '#2a2238', pants: '#221e30', boots: '#2e2640', gloves: '#2e2640', acc: 'cape', accColor: '#6a2e9a', gear: [['circlet', '#f070ff']] },
    loves: ['chaos_shard', 'warden_core', 'koi'], likes: ['hound_fang', 'grilled_fish', 'trout'], dislikes: ['moonpetal', 'honey_cake', 'turnip'],
    schedule: [[0, 'gate_w']], hideUntilFlag: 'ch1_done',
  },
};

export const GIFT_LINES = {
  love: ['This is... perfect. How did you know?', 'Oh! I love this! Thank you!'],
  like: ['Thank you, this is lovely.', 'Oh, nice. I\'ll put this to use.'],
  neutral: ['Thanks, I suppose.', 'Oh. A... gift. Thank you.'],
  dislike: ['...Why would you give me this?', 'Ugh. No thank you.'],
};

// Ambient villagers (no bonds) for life in the town. Their lines are in src/data/talk/<name>.js.
export const VILLAGERS = [
  { name: 'Wren', portrait: 'portraits/wren.png', look: { sheet: 'wren', skin: '#f4cdb0', hair: '#f0c040', hairStyle: 'ponytail', eyes: '#3a6ad0', eyeStyle: 'soft', blush: true, cut: 'dress', outfit: '#d04848', accent: '#fff0c8', pants: '#5a4030', boots: '#7a4a2a', gear: [['satchel', '#a8703a']] }, at: 'plaza_n' },
  { name: 'Hollis', portrait: 'portraits/hollis.png', look: { sheet: 'hollis', skin: '#b87a58', hair: '#2a2228', hairStyle: 'wild', eyes: '#5a3a20', build: 'broad', cut: 'tunic', outfit: '#3e8a4e', accent: '#e0c070', pants: '#4a4048', boots: '#5a3420', gear: [['shield', '#2a5ab0'], ['mantle', '#8a3a30']] }, at: 'plaza_w' },
  { name: 'Pell', portrait: 'portraits/pell.png', look: { sheet: 'pell', skin: '#f6dcc4', hair: '#8a5030', hairStyle: 'buns', eyes: '#6a4a9a', eyeStyle: 'soft', blush: true, cut: 'tunic', outfit: '#7a5ac0', accent: '#f0e0ff', pants: '#4a4060', boots: '#5a3a2a', gear: [['pack', '#b08040']] }, at: 'fountain_side' },
];
