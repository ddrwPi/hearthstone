// The forge and the still as ladders (HOOK_PLAN.md §5.1, §7.4 and §7.5; step 6). Garrick owns weapon and tool
// steps; Lio owns tonics. A step asks for what the land you are licensed for gives, for the friend's regard, and
// for gold, and it is made with them: you work the bellows or watch the drip, and how well decides how good it is.
// Words are text and placeholders for Drew. Items are in data/items.js.

// Blades, in order. The step you stand on is the best of these you own. `hearts` is Garrick's regard; `rank` the
// licence the materials need; `heat` is not here: a clean heat adds up to +2 attack, kept by the blade.
export const WEAPON_STEPS = [
  { id: 'rusty_sword' },
  { id: 'honed_sword', how: "Garrick's test at the post." },
  { id: 'iron_sword', hearts: 1, gold: 150, req: { iron_ore: 4, wood: 2 }, from: 'Ore from the rocks of the Whisperwood.' },
  { id: 'fang_sword', hearts: 3, gold: 400, req: { iron_ore: 6, hound_fang: 4 }, rank: 'E', from: 'Rift fangs: the hounds of the wood and the Deepwood.' },
  { id: 'chaos_blade', hearts: 5, gold: 900, req: { iron_ore: 5, chaos_shard: 4, warden_core: 1 }, rank: 'E', from: "A Warden's core, and shards from a rift or a gate." },
];
export const HEAT_BONUS = [0, 0, 0, 1, 2]; // attack added by clean marks out of four
export const REHEAT = { iron_ore: 1 };     // to put a blade through the fire again for a better heat

// Tools: what your hands bring home from a stump or a rock. Two steps each.
export const TOOL_STEPS = {
  axe: { verb: 'chop', steps: [
    { name: 'Hatchet', gold: 80, req: { iron_ore: 2, wood: 2 }, what: 'Stumps give 1 more Timber.' },
    { name: 'Felling Axe', hearts: 2, gold: 320, req: { iron_ore: 5, wood: 4 }, what: 'Stumps give 2 more Timber.' }] },
  pick: { verb: 'mine', steps: [
    { name: 'Pick', gold: 80, req: { iron_ore: 2, wood: 2 }, what: 'Rocks, ore and crystal give 1 more.' },
    { name: 'Deep Pick', hearts: 2, gold: 320, req: { iron_ore: 5, wood: 4 }, what: 'Rocks, ore and crystal give 2 more.' }] },
};

// The still: each run you make with Lio teaches a tonic. She stocks it after, and you can brew it at your own
// workbench from what a garden grows. `yield` bottles come out of the first run, more for a clean one.
export const STILL_STEPS = [
  { id: 'strong_draught', hearts: 1, gold: 60, req: { herb: 4, berry: 2 }, yield: 2, from: 'Mendleaf and berries: the wood, or your own beds.' },
  { id: 'steadier', hearts: 2, gold: 120, req: { turnip: 2, thornbud: 2 }, yield: 2, from: 'Turnips from your beds, and thornbuds from the wood.' },
  { id: 'night_eye', hearts: 4, gold: 220, req: { moonpetal: 3, hound_fang: 2 }, yield: 2, rank: 'E', from: 'Moonpetals, grown or picked at night, and rift fangs.' },
];

export const FORGE_TEXT = {
  go: [['garrick', "You take the bellows. Give them a squeeze when the marker hits the bright strip."]],
  done: (name, bonus) => (bonus >= 2 ? [['garrick', `${name}. Clean heat all the way through. I'd put my name on that one.`]] : bonus === 1 ? [['garrick', `${name}. A little uneven, but it'll hold an edge.`]] : [['garrick', `${name}. Could've used more heat.`], ['garrick', "Bring it back with some ore. We'll try another heat."]]),
  reheated: (bonus, better) => (better ? [['garrick', bonus >= 2 ? "There. That's the heat it should have had." : "Better. We can get it sharper yet."]] : [['garrick', "Same edge as before. Give it another go when you're ready."]]),
  tool: (name) => [['garrick', `${name}. Don't leave it out in the wet.`]],
  stillGo: [['lio', "Watch the drip. When it runs clear, turn the tap. Not before."], ['lio', "I'll hold the bottle. Steady hands, both of us."]],
  stillDone: (name, n) => [['lio', `${n} bottles of ${name}! And now you know how it's done.`], ['lio', "I'll keep it on my shelf. You can brew it at your own workbench."]],
  need: { hearts: (who, n) => `${who} at ${n} ${n > 1 ? 'hearts' : 'heart'}`, rank: (r) => `Rank ${r}` },
};
