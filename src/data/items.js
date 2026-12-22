// Item database. `tags` drive recipe wildcards (e.g. '#fish'); `use` describes consumable effects.
// `price` is one number read two ways (worth and shopPrice, below): for raw produce it is what the thing is worth,
// and a shop asks double; for anything made or milled it is what a shop asks, and it sells for half or less.
export const ITEMS = {
  // Materials
  wood: { name: 'Timber', icon: 'wood', type: 'material', price: 8, desc: 'Sturdy lumber. The bones of any home.' },
  stone: { name: 'Fieldstone', icon: 'stone', type: 'material', price: 6, desc: 'Grey stone, good for foundations.' },
  iron_ore: { name: 'Iron Ore', icon: 'ore', color: '#e8a050', type: 'material', price: 30, desc: 'Ore streaked with rust-orange veins.' },
  chaos_shard: { name: 'Chaos Shard', icon: 'shard', color: '#a040e0', type: 'material', price: 60, desc: 'A sliver of the broken sky. Warm to the touch.' },
  herb: { name: 'Mendleaf', icon: 'leaf', color: '#5aa040', type: 'material', price: 12, tags: ['herb'], desc: 'A common medicinal herb.' },
  moonpetal: { name: 'Moonpetal', icon: 'flower', color: '#b8e0ff', type: 'material', price: 45, tags: ['flower'], desc: 'Blooms only under moonlight. Faintly luminous.' },
  slime_gel: { name: 'Mote Gel', icon: 'gel', color: '#8a4cc0', type: 'material', price: 15, desc: 'Residue of a Chaos Mote. Smells like thunder.' },
  hound_fang: { name: 'Rift Fang', icon: 'fang', type: 'material', price: 25, desc: 'A fang that hums when rifts are near.' },
  thornbud: { name: 'Thornbud', icon: 'leaf', color: '#8ac850', type: 'material', price: 18, tags: ['herb'], desc: 'Prickly bud from a Thornling.' },
  warden_core: { name: "Warden's Core", icon: 'core', color: '#ff50d0', type: 'key', price: 0, desc: 'The still-beating heart of a Rift Warden.' },
  // Chapter 2: what was under the floor (CHAPTER2_PLAN.md §6)
  bram_lantern: { name: "Bram's Lantern", icon: 'jar', color: '#ffc060', type: 'key', price: 0, desc: 'The old lantern of the Oakes line. It lit in your hand and has not gone out.' },
  bram_chess: { name: "Bram's Chessboard", icon: 'box', color: '#c8a070', type: 'key', price: 0, desc: 'A board in its box, with a slip of paper recording a game half played. It is Tobin\'s move.' },
  // Fish
  minnow: { name: 'Silver Minnow', icon: 'fish', color: '#a8b8c8', type: 'fish', price: 14, tags: ['fish'], desc: 'Small, quick and plentiful.' },
  trout: { name: 'Ember Trout', icon: 'fish', color: '#d87850', type: 'fish', price: 40, tags: ['fish'], desc: 'Its scales shimmer like coals.' },
  koi: { name: 'Moon Koi', icon: 'fish', color: '#f0f0ff', type: 'fish', price: 120, tags: ['fish'], desc: 'Said to be lucky. Only bites at night.' },
  // Ingredients / crops / seeds
  berry: { name: 'Wild Berry', icon: 'berry', color: '#c83040', type: 'food', raw: true, price: 10, use: { hp: 8, rp: 4 }, desc: 'Tart and juicy.' },
  flour: { name: 'Flour', icon: 'sack', color: '#e8e0d0', type: 'ingredient', price: 20, desc: 'Finely ground wheat for baking.' },
  egg: { name: 'Egg', icon: 'egg', type: 'ingredient', price: 15, desc: 'Fresh from Tobin\'s hens.' },
  honey: { name: 'Honey', icon: 'jar', color: '#e8a830', type: 'ingredient', price: 35, desc: 'Golden wildflower honey.' },
  turnip: { name: 'Turnip', icon: 'veg', color: '#f0e8f0', type: 'crop', price: 45, use: { hp: 12 }, desc: 'Crisp and earthy. Home-grown.' },
  turnip_seed: { name: 'Turnip Seeds', icon: 'seed', color: '#f0e8f0', type: 'seed', price: 20, crop: 'turnip', days: 3, desc: 'Grows in 3 days. Water daily.' },
  herb_seed: { name: 'Mendleaf Seeds', icon: 'seed', color: '#5aa040', type: 'seed', price: 15, crop: 'herb', days: 2, yield: 2, desc: 'Grows in 2 days. Yields 2.' },
  moon_seed: { name: 'Moonpetal Bulb', icon: 'seed', color: '#b8e0ff', type: 'seed', price: 30, crop: 'moonpetal', days: 4, desc: 'Grows in 4 days.' },
  // Cooked food
  grilled_fish: { name: 'Grilled Fish', icon: 'fish', color: '#b87040', type: 'food', price: 50, use: { hp: 45, rp: 10 }, desc: 'Simple and satisfying.' },
  berry_jam: { name: 'Berry Jam', icon: 'jar', color: '#c83050', type: 'food', price: 60, use: { rp: 40 }, desc: 'Restores a good deal of RP.' },
  herb_tea: { name: 'Mendleaf Tea', icon: 'bowl', color: '#7ab050', type: 'food', price: 55, use: { hp: 30, rp: 20 }, desc: 'Calming. Smells of spring.' },
  honey_cake: { name: 'Honey Cake', icon: 'cake', color: '#e8a830', type: 'food', price: 140, use: { hp: 60, rp: 40 }, tags: ['sweet'], desc: 'A treat worth fighting for.' },
  turnip_stew: { name: 'Turnip Stew', icon: 'bowl', color: '#d8c8a0', type: 'food', price: 160, use: { hp: 90, buff: { def: 4, secs: 120 } }, desc: 'Hearty. +DEF for a while.' },
  hearth_pie: { name: 'Hearth Pie', icon: 'cake', color: '#c84040', type: 'food', price: 190, use: { hp: 70, rp: 30, buff: { atk: 5, secs: 120 } }, tags: ['sweet'], desc: 'Warm berry pie. +ATK for a while.' },
  bread: { name: 'Hearth Loaf', icon: 'cake', color: '#d8a860', type: 'food', price: 28, use: { hp: 32 }, desc: 'A crusty loaf, still warm from the oven.' },
  ale: { name: 'Hollow Ale', icon: 'jar', color: '#d8a030', type: 'food', price: 16, use: { rp: 18 }, desc: 'Brewed in the cellar under the tavern. Restores a little RP.' },
  cider: { name: 'Spiced Cider', icon: 'bowl', color: '#c86030', type: 'food', price: 70, use: { hp: 20, buff: { atk: 3, secs: 180 } }, desc: 'Served hot. +ATK for a good while.' },
  // Medicine
  potion: { name: 'Mending Draught', icon: 'potion', color: '#e04050', type: 'medicine', price: 60, use: { hp: 60 }, desc: 'Restores 60 HP.' },
  ether: { name: 'Rune Tonic', icon: 'potion', color: '#4080e0', type: 'medicine', price: 80, use: { rp: 50 }, desc: 'Restores 50 RP.' },
  // Lio's still (data/forge.js STILL_STEPS): learned by making a run with her
  strong_draught: { name: 'Strong Draught', icon: 'potion', color: '#c02848', type: 'medicine', price: 130, use: { hp: 130 }, desc: 'Restores 130 HP. It tastes of berries and regret.' },
  steadier: { name: 'Steadier', icon: 'potion', color: '#c8a040', type: 'medicine', price: 150, use: { hp: 40, buff: { def: 5, secs: 240 } }, desc: 'Restores 40 HP. +DEF for four minutes. Mostly turnip.' },
  night_eye: { name: 'Night-eye Tonic', icon: 'potion', color: '#8a70e0', type: 'medicine', price: 190, use: { rp: 70, buff: { atk: 5, secs: 240 } }, desc: 'Restores 70 RP. +ATK for four minutes.' },
  // Equipment
  rusty_sword: { name: 'Rusty Shortsword', icon: 'sword', color: '#a08070', type: 'weapon', price: 40, stats: { atk: 4 }, desc: 'It came out of the Ash Quarter with you. It has seen better days.' },
  honed_sword: { name: 'Honed Shortsword', icon: 'sword', color: '#b8a898', type: 'weapon', price: 70, stats: { atk: 7 }, desc: 'The same bad sword. Garrick put an edge on it and said nothing kind.' },
  iron_sword: { name: 'Iron Sword', icon: 'sword', color: '#b8c0d0', type: 'weapon', price: 420, stats: { atk: 12 }, desc: 'Garrick\'s honest work.' },
  fang_sword: { name: 'Fangsteel Sword', icon: 'sword', color: '#d0c8b0', type: 'weapon', price: 900, stats: { atk: 17 }, desc: 'Rift fangs folded into the iron. It hums near a rift.' },
  oak_staff: { name: 'Moonoak Staff', icon: 'staff', color: '#b8e0ff', type: 'weapon', price: 380, stats: { atk: 5, matk: 14 }, desc: 'Channels Arts with ease.' },
  chaos_blade: { name: 'Riftsteel Blade', icon: 'sword', color: '#c070f0', type: 'weapon', price: 1600, stats: { atk: 24, matk: 8 }, desc: 'Forged with a Warden\'s core. It whispers.' },
  traveler_garb: { name: 'Traveler\'s Garb', icon: 'armor', color: '#3a5a8a', type: 'armor', price: 30, stats: { def: 2 }, desc: 'Comfortable, not protective.' },
  leather_vest: { name: 'Hound-hide Vest', icon: 'armor', color: '#6a4a30', type: 'armor', price: 360, stats: { def: 8 }, look: '#6a4a30', cut: 'vest', desc: 'Light and tough.' },
  iron_mail: { name: 'Iron Mail', icon: 'armor', color: '#8a90a0', type: 'armor', price: 700, stats: { def: 15, agi: -1 }, look: '#7a8090', cut: 'armor', desc: 'Heavy but reassuring.' },
  riding_tunic: { name: 'Riding Tunic', icon: 'armor', color: '#889e55', type: 'armor', price: 210, stats: { def: 4, agi: 1 }, scrap: { herb: 2 }, look: '#889e55', cut: 'tunic', desc: 'Quilted across the ribs and split at the hip for a long stride.' },
  winter_shawl: { name: 'Winter Shawl', icon: 'armor', color: '#d54a59', type: 'armor', price: 340, stats: { def: 5, vit: 1 }, look: '#d54a59', cut: 'coat', desc: 'Thick wool lined with hound fur. Keeps the wind off your chest.' },
  // Head
  sun_circlet: { name: 'Sun Circlet', icon: 'armor', color: '#e8a443', type: 'helmet', price: 320, stats: { int: 2, matk: 1 }, desc: 'A sunstone at the brow lends a little heat to your Arts.' },
  guard_helm: { name: 'Guard Helm', icon: 'armor', color: '#99abc3', type: 'helmet', price: 260, stats: { def: 3, agi: -1 }, desc: 'A stout steel cap. The cheek guards make it hard to look over your shoulder.' },
  ranger_hood: { name: 'Ranger Hood', icon: 'armor', color: '#889e55', type: 'helmet', price: 140, stats: { def: 1, agi: 1 }, scrap: { thornbud: 1 }, desc: 'Close-fitting canvas that slips through thorn bushes without catching.' },
  // Hands
  linen_wraps: { name: 'Linen Wraps', icon: 'armor', color: '#d7beb1', type: 'gloves', price: 90, stats: { int: 1 }, scrap: { herb: 1 }, desc: 'Lio winds the linen so a little rune sits in each palm.' },
  hide_gloves: { name: 'Hide Gloves', icon: 'armor', color: '#b9693d', type: 'gloves', price: 180, stats: { atk: 2 }, desc: 'Rough hide on the palms keeps a sword hilt from turning in your grip.' },
  gauntlets: { name: 'Gauntlets', icon: 'armor', color: '#99abc3', type: 'gloves', price: 260, stats: { def: 2, atk: 1, agi: -1 }, desc: 'Overlapping iron plates protect the knuckles and add weight to a blow.' },
  // Feet
  riding_boots: { name: 'Riding Boots', icon: 'armor', color: '#b9693d', type: 'boots', price: 160, stats: { agi: 2 }, speed: 0.02, scrap: { hound_fang: 1 }, desc: 'Soft leather that bends easily at the ankle. +2% move speed.' },
  greaves: { name: 'Greaves', icon: 'armor', color: '#99abc3', type: 'boots', price: 200, stats: { def: 2 }, desc: 'Curved steel guards turn a low cut away from the shin.' },
  fur_boots: { name: 'Fur Boots', icon: 'armor', color: '#61667e', type: 'boots', price: 230, stats: { def: 1, vit: 1 }, desc: 'A double layer of hound fur cushions the heel on stony ground.' },
  // Capes
  riding_cloak: { name: 'Riding Cloak', icon: 'armor', color: '#889e55', type: 'cape', price: 130, stats: { vit: 1 }, scrap: { herb: 1 }, desc: 'Waxed wool sheds the rain on a long journey.' },
  silk_cape: { name: 'Silk Cape', icon: 'armor', color: '#9c70be', type: 'cape', price: 280, stats: { int: 1, matk: 2 }, scrap: { moonpetal: 1 }, desc: 'Moonpetal dye holds a trace of magic in the silk.' },
  royal_cape: { name: 'Royal Cape', icon: 'armor', color: '#d54a59', type: 'cape', price: 550, stats: { str: 1, vit: 1, int: 1 }, desc: 'Two rift shards sit in the clasp, cut to match an old royal seal.' },
  ember_ring: { name: 'Ember Ring', icon: 'ring', color: '#ff7040', type: 'accessory', price: 480, stats: { int: 4, matk: 4 }, desc: 'Arts burn a little hotter.' },
  swift_charm: { name: 'Swiftwind Charm', icon: 'ring', color: '#70e0c0', type: 'accessory', price: 520, stats: { agi: 4 }, speed: 0.1, desc: '+10% move speed.' },
  // Relics. They drop unidentified and cannot be sold or used until the Appraisal Office has named them; what they
  // turn out to be is one of the finds below (anything with a `rarity`).
  relic: { name: 'Unidentified Relic', icon: 'box', color: '#8a7a9a', type: 'relic', price: 0, desc: 'Crusted with age and dirt. An appraiser could tell you what it is.' },
  relic_rift: { name: 'Rift-scarred Relic', icon: 'box', color: '#b060e0', type: 'relic', price: 0, desc: 'Warm, and older than it looks. An appraiser could tell you what it is.' },
  corroded_trinket: { name: 'Corroded Trinket', icon: 'ring', color: '#7a8a70', type: 'treasure', rarity: 'common', price: 18, desc: 'Green with age. Worth its weight in brass, which is not much.' },
  old_guard_sabre: { name: 'Old Guard Sabre', icon: 'sword', color: '#c8a060', type: 'treasure', rarity: 'uncommon', quest: true, price: 0, desc: 'A garrison sabre, pitted and old. Two marks on the tang: a hammer over an anvil, and a shield with a flame on it.' },
  old_coin: { name: 'Old Kingdom Coin', icon: 'gold', type: 'treasure', rarity: 'common', price: 70, desc: 'Struck before the sky broke. Collectors pay for these.' },
  pottery_shard: { name: 'Glazed Shard', icon: 'stone', type: 'treasure', rarity: 'common', price: 30, desc: 'A piece of a painted jar. The rest is somewhere else.' },
  gilded_idol: { name: 'Gilded Idol', icon: 'core', color: '#e0b040', type: 'treasure', rarity: 'uncommon', price: 260, desc: 'A small household god in thin gold leaf.' },
  guard_sabre: { name: 'Old Guard Sabre', icon: 'sword', color: '#a8b0a0', type: 'weapon', rarity: 'uncommon', price: 300, stats: { atk: 9, agi: 1 }, desc: 'Issue steel from the old garrison. Still keeps an edge.' },
  scale_coat: { name: 'Scale Coat', icon: 'armor', color: '#7a9080', type: 'armor', rarity: 'uncommon', price: 280, stats: { def: 7 }, look: '#6a8070', cut: 'armor', desc: 'Small bronze scales on leather. Somebody looked after this.' },
  seer_band: { name: "Seer's Band", icon: 'ring', color: '#70a0f0', type: 'accessory', rarity: 'rare', price: 700, stats: { int: 5, matk: 6 }, desc: 'The stone clouds over just before something happens.' },
  duellist_edge: { name: "Duellist's Edge", icon: 'sword', color: '#d0e0f0', type: 'weapon', rarity: 'rare', price: 900, stats: { atk: 17, agi: 2 }, desc: 'Light, narrow and very fast. Made for one opponent at a time.' },
  warding_mantle: { name: 'Warding Mantle', icon: 'armor', color: '#5a6ab0', type: 'armor', rarity: 'rare', price: 850, stats: { def: 12, vit: 2 }, look: '#4a5aa0', cut: 'vest', desc: 'Runes are stitched into the lining, where they cannot be seen.' },
  dawnbrand: { name: 'Dawnbrand', icon: 'sword', color: '#ffd060', type: 'weapon', rarity: 'legendary', price: 2400, stats: { atk: 28, matk: 10, str: 3 }, desc: 'The blade holds the light a moment longer than it should.' },
  aegis_heart: { name: 'Heart of the Aegis', icon: 'core', color: '#60d0e0', type: 'accessory', rarity: 'legendary', price: 2200, stats: { def: 8, vit: 6 }, desc: 'The boss of a shield that no longer exists. It is still doing its job.' },
  bond_locket: { name: 'Hearth Locket', icon: 'ring', color: '#ff8aa8', type: 'accessory', price: 0, stats: { vit: 2 }, bond: 0.25, desc: '+25% friendship gains.' },
};

// ---- What a thing is worth, and what a shop asks. One rule, so that no round of buying, making and selling pays:
// tools/checks/economy.mjs proves it for every item, recipe, shop and discount.
// - Raw produce (what the land, the water, a foe or a dig gives) is worth its price, and the Shipping Bin pays that.
//   A shop that stocks it asks double.
// - Anything else (milled, cooked, brewed, forged, sewn) is worth half its price. If there is a recipe for it, it is
//   worth no more than its parts and a quarter over for the work.
// - A shop pays half of worth, at once. Gaunt pays a fifth over worth for what he deals in (SHOPS.auction).
const RAW_TYPES = new Set(['material', 'fish', 'crop', 'treasure']);
export const isRaw = (id) => { const it = ITEMS[id]; return !!it && (RAW_TYPES.has(it.type) || !!it.raw || !!it.rarity); };
const cheapest = (tag) => Math.min(...Object.keys(ITEMS).filter((k) => (ITEMS[k].tags || []).includes(tag)).map((k) => worth(k)));
export function worth(id) {
  const it = ITEMS[id], p = it?.price || 0; if (!p) return 0;
  if (isRaw(id)) return p;
  const rec = [...RECIPES.craft, ...RECIPES.cook].find((q) => q.out === id), half = Math.floor(p / 2);
  if (!rec) return half;
  const parts = Object.entries(rec.req).reduce((a, [k, n]) => a + n * (k.startsWith('#') ? cheapest(k.slice(1)) : worth(k)), 0);
  return Math.max(1, Math.min(half, Math.floor(parts * 1.25)));
}
export const shopPrice = (id, cut = 1) => Math.max(1, Math.round((ITEMS[id].price || 0) * (isRaw(id) ? 2 : 1) * cut));
export const shopPays = (id, shop) => Math.max(1, Math.floor(worth(id) * (shop?.pays || 0.5)));

export const RARITY = {
  common: { name: 'Common', color: '#b8b8b8' }, uncommon: { name: 'Uncommon', color: '#6ad08a' },
  rare: { name: 'Rare', color: '#6ab0e0' }, legendary: { name: 'Legendary', color: '#f0b040' },
};
// What the appraiser charges for each kind of relic, and the odds (out of 100) of each rarity.
export const RELICS = {
  relic: { fee: 30, odds: { common: 50, uncommon: 32, rare: 15, legendary: 3 } },
  relic_rift: { fee: 60, odds: { common: 22, uncommon: 38, rare: 30, legendary: 10 } },
};
export const FINDS = Object.keys(ITEMS).filter((id) => ITEMS[id].rarity && !ITEMS[id].quest); // a story's own find is never rolled
export function rollFind(relic, r = Math.random) {
  let n = r() * 100, rarity = 'common';
  for (const [k, w] of Object.entries(RELICS[relic].odds)) { if (n < w) { rarity = k; break; } n -= w; }
  const pool = FINDS.filter((id) => ITEMS[id].rarity === rarity);
  return pool[Math.floor(r() * pool.length)];
}
// Dismantling returns half the recipe. Bought textiles have their own scraps
// so a merchant's linen wraps cannot become a source of iron ore.
export function salvageYield(id) {
  const rec = RECIPES.craft.find((q) => q.out === id), out = {};
  if (rec) for (const [k, n] of Object.entries(rec.req)) if (ITEMS[k] && ITEMS[k].type !== 'key' && n >= 2) out[k] = Math.floor(n / 2);
  if (Object.keys(out).length) return out;
  if (ITEMS[id].scrap) return { ...ITEMS[id].scrap };
  return { legendary: { iron_ore: 4, chaos_shard: 3 }, rare: { iron_ore: 3, chaos_shard: 1 }, uncommon: { iron_ore: 2 } }[ITEMS[id].rarity] || { iron_ore: 1 };
}

export const RECIPES = {
  craft: [
    { out: 'potion', req: { herb: 2, slime_gel: 1 } },
    { out: 'ether', req: { moonpetal: 1, slime_gel: 1 } },
    { out: 'oak_staff', req: { wood: 4, moonpetal: 1 } },
    { out: 'leather_vest', req: { hound_fang: 3, herb: 2 } },
    { out: 'iron_mail', req: { iron_ore: 6, stone: 4 } },
    { out: 'ember_ring', req: { iron_ore: 2, chaos_shard: 2 } },
    { out: 'swift_charm', req: { hound_fang: 4, moonpetal: 1 } },
    { out: 'hide_gloves', req: { hound_fang: 2, herb: 1 } },
    { out: 'fur_boots', req: { hound_fang: 2, thornbud: 2 } },
    { out: 'winter_shawl', req: { hound_fang: 3, moonpetal: 1 } },
    { out: 'royal_cape', req: { moonpetal: 3, chaos_shard: 2, iron_ore: 1 } },
    // Blades are not made here: they are forged with Garrick, a step at a time (data/forge.js WEAPON_STEPS).
    // Tonics learned at Lio's still (STILL_STEPS); `still` is the step that teaches it.
    { out: 'strong_draught', req: { herb: 3, berry: 2 }, still: 1 },
    { out: 'steadier', req: { turnip: 1, thornbud: 1, herb: 1 }, still: 2 },
    { out: 'night_eye', req: { moonpetal: 2, herb: 1 }, still: 3 },
  ],
  cook: [
    { out: 'grilled_fish', req: { '#fish': 1 } },
    { out: 'berry_jam', req: { berry: 3 } },
    { out: 'herb_tea', req: { '#herb': 2 } },
    { out: 'honey_cake', req: { flour: 1, egg: 1, honey: 1 } },
    { out: 'turnip_stew', req: { turnip: 2, herb: 1 } },
    { out: 'hearth_pie', req: { flour: 1, berry: 2, egg: 1 } },
  ],
};

export const SHOPS = {
  general: { name: 'Tobin\'s Provisions', owner: 'tobin', open: [7, 19], stock: ['turnip_seed', 'herb_seed', 'moon_seed', 'flour', 'egg', 'honey', 'berry', 'potion',
    'ranger_hood', 'riding_tunic', 'riding_boots', 'riding_cloak'] },
  forge: { name: 'Vane Forge', owner: 'garrick', open: [8, 18], stock: ['oak_staff', 'leather_vest', 'iron_mail', 'stone', 'wood',
    'guard_helm', 'gauntlets', 'greaves'] }, // blades are forged, not bought (systems/forge.js)
  apothecary: { name: 'Fen Apothecary', owner: 'lio', open: [9, 20], stock: (day, s) => ['potion', 'ether', ...['strong_draught', 'steadier', 'night_eye'].slice(0, s?.forge?.still || 0), 'herb', 'herb_seed', 'ember_ring', 'swift_charm',
    'linen_wraps', 'sun_circlet', 'silk_cape'] }, // what the still has taught is on the shelf
  // Market District. A shop with no cast owner names its `keeper`; `stock` may be a function of the day, and
  // `discount` scales its prices.
  tavern: { name: 'Grand Tavern', keeper: { name: 'The barkeep', line: 'The kitchen is open as long as the fire is.' }, open: [6, 27], stock: ['ale', 'cider', 'bread', 'grilled_fish', 'turnip_stew', 'hearth_pie'] },
  greenhouse: { name: 'Botanical Greenhouse', keeper: { name: 'The gardener', line: 'Everything in here wants watering. So do you, by the look of it.' }, open: [7, 19], stock: ['herb_seed', 'turnip_seed', 'moon_seed', 'herb', 'thornbud', 'moonpetal', 'berry'] },
  bakery: { name: 'Emberhollow Bakery', keeper: { name: 'The baker', line: 'Still warm. Mind your fingers.' }, open: [6, 18], stock: ['bread', 'honey_cake', 'hearth_pie', 'berry_jam', 'herb_tea', 'flour', 'egg', 'honey'] },
  // Chapter 2: Gaunt's Auction House. Nothing for sale; he buys finds and chaos shards at a fifth over what they
  // are worth (the bin pays worth, a shop half), and the game remembers what you sold him (save.gaunt), for Chapter 3 (CHAPTER2_PLAN.md §11).
  auction: { name: 'Auction House', keeper: { name: 'Marcellus Gaunt', line: 'Friend. I pay better than anybody in the valley, and I remember who sold me what.' }, open: [8, 18], stock: [],
    buys: (id) => ITEMS[id].type === 'treasure' || ITEMS[id].rarity || id === 'chaos_shard', pays: 1.2, foot: 'Gaunt pays a fifth more than the Shipping Bin.',
    sold: (s, id, n, gold) => { const g = (s.gaunt ||= { gold: 0, items: {} }); g.gold += gold; g.items[id] = (g.items[id] || 0) + n; } },
  pedlar: { name: "Pedlar's Cart", keeper: { name: 'The pedlar', line: 'Different every day. Gone tomorrow.' }, open: [8, 18], discount: 0.8,
    stock: (day, s) => { const pool = ['iron_ore', 'moonpetal', 'moon_seed', 'ether', 'potion', 'hound_fang', 'slime_gel', 'honey', 'trout', 'thornbud', 'wood', 'stone']; return [0, 1, 2, 3, ...(s?.works?.done?.pitch ? [4, 5] : [])].map((i) => pool[(day * 5 + i * 7) % pool.length]).filter((v, i, a) => a.indexOf(v) === i); } },
};
