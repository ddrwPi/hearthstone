// Base stats at level one. Named guardians have separate budgets so a higher-tier
// guardian never gets frailer just because its species has a lower base HP.
export const ENEMIES = {
  mote: { name: 'Chaos Mote', hp: 26, atk: 7, def: 1, xp: 9, gold: [2, 6], speed: 1.7, aggro: 6, range: 1.6, windup: 0.55, cooldown: 1.3, attack: 'hop', drops: [['slime_gel', 0.55], ['chaos_shard', 0.06], ['relic', 0.04]], scale: 0.85, radius: 0.45 },
  hound: { name: 'Rift Hound', hp: 48, atk: 11, def: 3, xp: 20, gold: [5, 12], speed: 3.3, aggro: 8, range: 2.6, windup: 0.5, cooldown: 1.5, attack: 'lunge', drops: [['hound_fang', 0.5], ['chaos_shard', 0.1], ['relic', 0.08]], scale: 0.85, radius: 0.55 },
  thorn: { name: 'Thornling', hp: 38, atk: 9, def: 2, xp: 15, gold: [4, 9], speed: 0.6, aggro: 7, range: 6.5, windup: 0.7, cooldown: 2.0, attack: 'shoot', projColor: '#a8e060', drops: [['thornbud', 0.6], ['herb_seed', 0.25], ['relic', 0.06]], scale: 0.85, radius: 0.5 },
  wisp: { name: 'Rift Wisp', hp: 24, atk: 10, def: 1, xp: 17, gold: [6, 12], speed: 2.4, aggro: 9, range: 5.5, windup: 0.5, cooldown: 1.7, attack: 'shoot', projColor: '#e070ff', float: true, drops: [['chaos_shard', 0.3], ['moonpetal', 0.1], ['relic_rift', 0.08]], scale: 0.85, radius: 0.45 },
  cragback: { name: 'Cragback', hp: 78, atk: 14, def: 5, xp: 30, gold: [9, 16], speed: 1.45, aggro: 5, range: 2.5, windup: 1.05, cooldown: 1.9, attack: 'stomp', blast: 3.1, drops: [['stone', 1], ['iron_ore', 0.3], ['chaos_shard', 0.12]], scale: 1, radius: 0.78 },
  warden: { name: 'Rift Warden', hp: 980, atk: 26, def: 6, // tuned for someone fed, rested and armed, with friends to answer (HOOK_PLAN.md §8)
    xp: 320, gold: [250, 250], speed: 1.9, aggro: 40, range: 3.3, windup: 0.7, cooldown: 1.0, attack: 'boss', drops: [['warden_core', 1], ['chaos_shard', 1], ['chaos_shard', 1], ['relic_rift', 1]], scale: 1.2, radius: 1.1, boss: true },
  // A remnant (WORLD_PLAN.md §5): a named foe that was something once. `remnant` is its line in the Hall of Records.
  brindle: { name: 'Old Brindle', hp: 135, atk: 12, def: 5, xp: 140, gold: [40, 60], speed: 3.0, aggro: 7, range: 2.8, windup: 0.6, cooldown: 1.6, attack: 'lunge', drops: [['hound_fang', 1], ['relic', 1]], scale: 1.15, radius: 0.7,
    remnant: "The Hearthwardens' patrol dog, from when they still walked the knight's road. The Grey kept the dog and lost the wardens. It was still walking the road." },
  dummy: { name: 'Training Dummy', hp: 9999, atk: 0, def: 0, xp: 0, gold: [0, 0], speed: 0, aggro: 0, range: 0, attack: 'none', drops: [], scale: 0.8, radius: 0.4, training: true },
};

export const WILD_GUARDIANS = {
  forest: { hp: 240, atk: 28 },
  millwater: { hp: 196, atk: 21 },
  deepwood: { hp: 440, atk: 37, sprite: 'greymaw' },
};

export function enemyStats(type, lvl = 1, profile = {}) {
  const c = ENEMIES[type], steps = lvl - 1;
  // Let attack keep pace with armour without raising defence so far that
  // companions stop contributing. Level-one arrivals keep their original stats.
  return {
    hp: profile.hp ?? Math.round(c.hp * (1 + steps * 0.4)),
    atk: profile.atk ?? Math.round(c.atk * (1 + steps * 0.38)),
    def: c.def + steps,
  };
}
