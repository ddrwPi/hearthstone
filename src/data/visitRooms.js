// Occupied tile rectangles are inclusive. The living floor starts at (1, 1).
// Keep the Blender furniture and these footprints together when moving a piece.
// Spots are in household order. Detail is the clear place to stand and look.
function room(w, d, spots, detail, furnishings) {
  const blocks = furnishings.map(([, x, z, width = 1, depth = 1]) => [x, z, x + width - 1, z + depth - 1]);
  return { w, d, spots, detail, furnishings, blocks };
}

export const VISIT_ROOMS = {
  pell: room(10, 8, [[4.6, 4.3], [7.5, 4.7]], [6.5, 5.5], [
    ['bed', 1, 1, 2], ['easel', 4, 1, 2], ['books', 6, 1, 2], ['guest', 9, 1, 2],
    ['stove', 1, 4], ['chess', 6, 4], ['chair', 9, 5], ['chest', 2, 7, 2], ['plant', 10, 7],
  ]),
  mira: room(8, 7, [[4.8, 4.5]], [3, 3.5], [
    ['letters', 2, 1, 2, 2], ['books', 4, 1, 2], ['bed', 7, 1, 2],
    ['plant', 1, 4], ['stove', 8, 4], ['chest', 1, 6, 2], ['chair', 7, 6],
  ]),
  jessamy: room(8, 7, [[4.3, 4.3]], [6.5, 3.5], [
    ['bed', 1, 1, 2], ['locker', 3, 1, 2], ['watch', 6, 1, 2, 2], ['halberd', 8, 1],
    ['stove', 1, 4], ['boots', 2, 6, 2], ['chest', 7, 6, 2],
  ]),
  calloway: room(12, 8, [[7, 4.5]], [3.5, 2.6], [
    ['practice', 2, 1, 3], ['fire', 6, 1, 2], ['locker', 9, 1, 2], ['cot', 12, 1, 1, 2],
    ['target', 1, 4], ['dispatch', 9, 4, 3], ['stool', 10, 5], ['chest', 2, 7, 2], ['plant', 12, 7],
  ]),
  linnet: room(10, 7, [[5.8, 3.6]], [3.5, 5.6], [
    ['curios', 1, 1, 2], ['books', 3, 1, 2], ['curios', 5, 1, 2], ['bed', 8, 1, 2],
    ['specimens', 2, 4, 3], ['display', 8, 4, 2], ['stove', 10, 3], ['rocks', 1, 6, 2], ['plant', 10, 6],
  ]),
  nell: room(12, 8, [[7, 4.7]], [10, 5.5], [
    ['oven', 1, 1, 3], ['bread', 4, 1, 2], ['dishes', 6, 1, 2], ['bed', 10, 1, 2],
    ['flour', 1, 3], ['baking', 3, 4, 3], ['pumpkin', 9, 4, 2], ['stool', 4, 5], ['harvest', 11, 7, 2], ['plant', 1, 7],
  ]),
  garrick: room(10, 8, [[6.4, 4.4]], [8.5, 3.6], [
    ['fire', 2, 1, 2], ['tools', 4, 1, 2], ['hooks', 7, 1, 3, 2], ['rod', 10, 1],
    ['cot', 1, 4, 1, 2], ['anvil', 3, 4, 2], ['chair', 9, 5], ['chest', 2, 7, 2], ['logs', 9, 7, 2],
  ]),
  thessaly: room(10, 8, [[5.9, 4.8]], [3, 5.5], [
    ['books', 1, 1, 2], ['potions', 3, 1, 2], ['scope', 6, 1, 2, 2], ['bed', 9, 1, 2],
    ['grimoire', 2, 4, 2], ['stove', 10, 4], ['crystal', 8, 5], ['booksPile', 1, 7], ['plant', 10, 7],
  ]),
  goldie: room(12, 8, [[6.6, 4.4]], [3.5, 5.6], [
    ['kennel', 1, 1, 3], ['fire', 5, 1, 2], ['dishes', 7, 1, 2], ['bed', 11, 1, 2],
    ['baskets', 2, 4, 3], ['feeding', 9, 4, 2], ['chair', 11, 5], ['plant', 1, 7], ['toys', 10, 7, 2],
  ]),
  lio: room(10, 8, [[5.3, 4.2]], [8, 5.5], [
    ['cot', 1, 1, 1, 2], ['potions', 2, 1, 2], ['seedlings', 5, 1, 3], ['plant', 9, 1], ['plant', 10, 2],
    ['stove', 1, 4], ['chair', 3, 5], ['tea', 7, 4, 2], ['stool', 9, 4], ['garden', 1, 7, 3], ['plant', 10, 7],
  ]),
  calder: room(10, 7, [[5.9, 4]], [8, 4.65], [
    ['bed', 1, 1, 2], ['fire', 4, 1, 2], ['lute', 7, 1, 2], ['harp', 9, 1, 2],
    ['duet', 7, 3, 2], ['chair', 2, 4], ['honey', 3, 5], ['barrel', 1, 6], ['chest', 9, 6, 2],
  ]),
  tobin: room(10, 7, [[5.6, 4.4]], [3, 5.45], [
    ['goods', 1, 1, 2], ['scales', 3, 1, 2], ['stove', 6, 1], ['bed', 8, 1, 2],
    ['turnips', 2, 4, 2], ['barrel', 1, 3], ['chair', 8, 4], ['barrel', 10, 4], ['flour', 1, 6], ['goods', 8, 6, 2],
  ]),
  odessa: room(10, 8, [[6.5, 3.9]], [4.5, 2.5], [
    ['books', 1, 1, 2], ['slate', 3, 1, 3], ['books', 6, 1, 2], ['bed', 9, 1, 2],
    ['lessons', 2, 4, 3], ['stool', 2, 5], ['stool', 4, 5], ['stove', 10, 4], ['chair', 8, 5], ['booksPile', 9, 6], ['plant', 1, 7],
  ]),
  sable: room(8, 6, [[4.5, 3.7]], [6.95, 2.5], [
    ['cot', 1, 1, 1, 2], ['locker', 2, 1, 2], ['geranium', 6, 1, 2],
    ['blade', 2, 4, 2], ['stove', 8, 4], ['pack', 7, 6],
  ]),
  hollis: room(8, 7, [[5, 4.5]], [3, 4.55], [
    ['fire', 1, 1, 2], ['dishes', 4, 1, 2], ['bed', 7, 1, 2],
    ['mending', 2, 3, 2], ['stool', 1, 3], ['chair', 7, 4], ['logs', 1, 6, 2], ['plant', 8, 6],
  ]),
  maddy: room(12, 8, [[7.6, 4.75], [4.4, 3.35]], [5.45, 5.5], [
    ['dishes', 1, 1, 2], ['kitchen', 3, 1, 2], ['bread', 5, 1, 2], ['bed', 8, 1, 2], ['guest', 11, 1, 2],
    ['supper', 4, 4, 3], ['stool', 3, 4], ['stool', 6, 3], ['toys', 10, 4, 2], ['plant', 1, 7], ['chest', 10, 7, 2],
  ]),
  percy: room(8, 7, [[4.5, 4.6]], [6.5, 3.5], [
    ['bed', 1, 1, 2], ['locker', 3, 1, 2], ['drafts', 6, 1, 3, 2],
    ['stove', 1, 4], ['boots', 2, 6, 2], ['chair', 7, 5], ['pack', 8, 6],
  ]),
  rhea: room(8, 6, [[5.3, 3.7]], [3, 4.5], [
    ['lance', 1, 1], ['net', 2, 1, 2], ['stove', 5, 1], ['cot', 8, 1, 1, 2],
    ['bounties', 2, 3, 2], ['barrel', 1, 5], ['pack', 2, 6], ['chest', 7, 5, 2],
  ]),
  elders: room(10, 7, [[4.4, 4.3], [7.4, 4]], [6, 5.5], [
    ['bed', 1, 1, 2], ['fire', 5, 1, 2], ['guest', 9, 1, 2], ['chair', 2, 4],
    ['knitting', 5, 4, 2], ['chair', 9, 4], ['logs', 1, 6, 2], ['ducks', 9, 6, 2],
  ]),
};
