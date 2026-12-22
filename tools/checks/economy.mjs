// No free gold: proves that no round of buying, making and selling pays, for every item, recipe, shop and discount.
// Run: node tools/checks/economy.mjs [--quiet]. It also runs before every build (package.json "prebuild").
// The rule it guards is in src/data/items.js (worth, shopPrice, shopPays). If this fails after a price, a recipe or
// a shop's stock was changed, the change opened a loop: the line printed says which.
import { ITEMS, RECIPES, SHOPS, worth, shopPrice, shopPays, salvageYield } from '../../src/data/items.js';
import { VISITS } from '../../src/data/outings.js';
import { isEquipment } from '../../src/data/equipment.js';

const quiet = process.argv.includes('--quiet');
const CHARM = 0.95;          // Charm 6, "well known": five per cent off everywhere (src/ui/panels.js shop)
const SECOND_HELPING = 1.25; // Cooking perk: one dish in four comes out twice (src/systems/inventory.js craft)
const fails = [], notes = [];

// The least an item can be bought for, anywhere, on any day, with every discount.
const buy = {};
const see = (id, gold) => { if (ITEMS[id]) buy[id] = Math.min(buy[id] ?? Infinity, gold); };
for (const shop of Object.values(SHOPS)) {
  const stocks = typeof shop.stock === 'function' ? Array.from({ length: 84 }, (_, d) => shop.stock(d + 1, { forge: { still: 3 }, works: { done: { pitch: 1 } } })) : [shop.stock];
  for (const stock of stocks) for (const id of stock) see(id, shopPrice(id, (shop.discount || 1) * CHARM));
}
for (const v of Object.values(VISITS || {})) if (v.sells) see(v.sells.item, v.sells.gold / v.sells.n);

// The most an item can be sold for: the bin, or a dealer who pays over.
const sell = (id) => Math.max(worth(id), ...Object.values(SHOPS).filter((s) => !s.buys || s.buys(id)).map((s) => (worth(id) ? shopPays(id, s) : 0)));

// 1. Buy a thing and sell it.
for (const [id, gold] of Object.entries(buy)) if (sell(id) > gold) fails.push(`${id}: bought for ${gold.toFixed(1)}, sold for ${sell(id)}`);

// 2. Buy the parts, make the thing, sell it. A part may itself be made from bought parts.
const all = [...RECIPES.craft.map((r) => ({ ...r, kind: 'craft' })), ...RECIPES.cook.map((r) => ({ ...r, kind: 'cook' }))];
const least = (id, seen = new Set()) => {
  if (seen.has(id)) return Infinity; seen.add(id);
  const made = all.filter((r) => r.out === id).map((r) => cost(r, new Set(seen)));
  return Math.min(buy[id] ?? Infinity, ...made);
};
const cost = (r, seen = new Set()) => Object.entries(r.req).reduce((a, [k, n]) => {
  const ids = k.startsWith('#') ? Object.keys(ITEMS).filter((i) => (ITEMS[i].tags || []).includes(k.slice(1))) : [k];
  return a + n * Math.min(...ids.map((i) => least(i, new Set(seen))));
}, 0);
for (const r of all) {
  const c = cost(r), got = sell(r.out) * (r.kind === 'cook' ? SECOND_HELPING : 1);
  if (Number.isFinite(c) && got > c) fails.push(`${r.out}: parts bought for ${c.toFixed(1)}, sold for ${got.toFixed(1)}`);
  if (!Number.isFinite(c)) notes.push(`${r.out}: needs something no shop sells (sells for ${sell(r.out)})`);
}

// 3. Buy a piece of equipment and break it up.
for (const [id, gold] of Object.entries(buy)) {
  if (!isEquipment(ITEMS[id].type)) continue;
  const back = Object.entries(salvageYield(id)).reduce((a, [k, n]) => a + n * sell(k), 0);
  if (back > gold) fails.push(`${id}: bought for ${gold.toFixed(1)}, broken up for ${back}`);
}

// 4. A seed must be worth planting: what it grows sells for more than the seed costs at full price.
for (const [id, it] of Object.entries(ITEMS)) if (it.type === 'seed' && (it.yield || 1) * worth(it.crop) <= shopPrice(id)) fails.push(`${id}: costs ${shopPrice(id)}, grows ${(it.yield || 1) * worth(it.crop)}`);

if (fails.length) { console.error(`Economy check: ${fails.length} loop(s) that pay.`); for (const f of fails) console.error('  ' + f); process.exit(1); }
if (!quiet) { for (const n of notes) console.log('  ' + n); console.log(`Bought and sold: ${Object.keys(buy).length} items. Made and sold: ${all.length} recipes.`); }
console.log('Economy check: no round of buying, making and selling pays.');
