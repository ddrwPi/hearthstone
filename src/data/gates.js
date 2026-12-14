// The gates of the Gate Chamber: one dungeon per rank. `rooms` are the islands between the way in and the guardian,
// each a list of [creature, how many]; everything in a gate is at least level `lvl`. `boss` is the guardian
// ([creature, level]) and `adds` stand with it. `gold` and `loot` are what the chest holds.
export const GATE_TIERS = {
  gate_e: { rank: 'E', name: 'E-Rank Gate', seed: 51, lvl: 2, rooms: [[['mote', 3]], [['thorn', 2], ['mote', 2]], [['hound', 2]]], boss: ['hound', 5], adds: [['mote', 2]], gold: 120, loot: { relic: 1, chaos_shard: 1 } },
  gate_d: { rank: 'D', name: 'D-Rank Gate', seed: 52, lvl: 4, rooms: [[['hound', 2], ['mote', 2]], [['thorn', 3]], [['wisp', 2], ['hound', 1]]], boss: ['wisp', 8], adds: [['thorn', 2]], gold: 260, loot: { relic: 2, chaos_shard: 2 } },
  gate_c: { rank: 'C', name: 'C-Rank Gate', seed: 53, lvl: 6, rooms: [[['hound', 3]], [['wisp', 2], ['thorn', 2]], [['hound', 2], ['wisp', 2]], [['thorn', 3], ['mote', 3]]], boss: ['hound', 11], adds: [['wisp', 2]], gold: 480, loot: { relic_rift: 1, relic: 1, chaos_shard: 3 } },
  gate_b: { rank: 'B', name: 'B-Rank Gate', seed: 54, lvl: 9, rooms: [[['wisp', 3]], [['hound', 3], ['thorn', 2]], [['wisp', 3], ['hound', 2]], [['thorn', 3], ['hound', 3]]], boss: ['wisp', 15], adds: [['hound', 2]], gold: 800, loot: { relic_rift: 2, chaos_shard: 5 } },
};
