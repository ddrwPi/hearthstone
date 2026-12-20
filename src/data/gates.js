// Each room and the guardian's escort list [kind, count]. The escort is one level above
// the rooms. The guardian's [kind, level] sets its moves, rank and rewards. HP and ATK
// are tuned separately for a longer fight. The Gate Board reads the same roster.
export const GATE_TIERS = {
  gate_e: {
    rank: 'E', name: 'E-Rank Gate', seed: 51, lvl: 4,
    rooms: [[['mote', 3]], [['thorn', 2], ['mote', 1]], [['hound', 1], ['cragback', 1]]],
    boss: ['hound', 5], guardian: { hp: 360, atk: 33 }, adds: [['mote', 2]],
    gold: 120, loot: { relic: 1, chaos_shard: 1 },
  },
  gate_d: {
    rank: 'D', name: 'D-Rank Gate', seed: 52, lvl: 6,
    rooms: [[['hound', 2], ['mote', 2]], [['thorn', 2], ['cragback', 1]], [['wisp', 2], ['hound', 1]]],
    boss: ['wisp', 8], guardian: { hp: 580, atk: 46 }, adds: [['thorn', 2]],
    gold: 260, loot: { relic: 2, chaos_shard: 2 },
  },
  gate_c: {
    rank: 'C', name: 'C-Rank Gate', seed: 53, lvl: 8,
    rooms: [[['hound', 2], ['mote', 1]], [['wisp', 2], ['thorn', 1]], [['hound', 2], ['wisp', 2]], [['thorn', 2], ['cragback', 1]]],
    boss: ['cragback', 11], guardian: { hp: 840, atk: 60 }, adds: [['wisp', 2]],
    gold: 480, loot: { relic_rift: 1, relic: 1, chaos_shard: 3 },
  },
  gate_b: {
    rank: 'B', name: 'B-Rank Gate', seed: 54, lvl: 11,
    rooms: [[['wisp', 2], ['cragback', 1]], [['hound', 2], ['thorn', 2]], [['wisp', 2], ['hound', 2]], [['thorn', 1], ['hound', 2], ['cragback', 1]]],
    boss: ['wisp', 15], guardian: { hp: 1140, atk: 75 }, adds: [['hound', 2]],
    gold: 800, loot: { relic_rift: 2, chaos_shard: 5 },
  },
};
