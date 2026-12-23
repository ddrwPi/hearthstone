// Footprints are in Emberhollow's local grid. The Ashby and Crane families share their front doors.
// Old addresses keep their building IDs for the cold nights in Chapter 2.
export const RESIDENCES = [
  { owner: 'pell',     id: 'house_nw',   x: 9, z: -6, w: 4, d: 3, roof: 'roof_teal' },
  { owner: 'mira',     id: 'mira_house', x: 37, z: -5, w: 4, d: 3, roof: 'roof_moss' },
  { owner: 'jessamy',  id: 'jessamy_house', x: 26, z: -24, w: 5, d: 4, roof: 'roof_teal', district: 'gatequarter' },
  { owner: 'calloway', id: 'calloway_house', x: 81, z: -12, w: 6, d: 4, roof: 'roof_red', district: 'combat' },

  // Two lanes curl off the path to the gardens, south of the forest crossing.
  { owner: 'linnet',   id: 'linnet_house', x: -35, z: 25, w: 5, d: 4, roof: 'roof_teal' },
  { owner: 'nell',     id: 'nell_house', x: -26, z: 27, w: 6, d: 4, roof: 'roof_red' },
  { owner: 'garrick',  id: 'garrick_house', x: -16, z: 25, w: 5, d: 4, roof: 'roof_slate' },
  { owner: 'thessaly', id: 'thessaly_house', x: -34, z: 42, w: 5, d: 4, roof: 'roof_slate' },
  { owner: 'goldie',   id: 'goldie_house', x: -25, z: 40, w: 6, d: 4, roof: 'roof_moss' },
  { owner: 'lio',      id: 'lio_house', x: -15, z: 39, w: 5, d: 4, roof: 'roof_teal' },

  // Riverside, south of the bridge to the player's homestead.
  { owner: 'calder',   id: 'calder_house', x: 44, z: 49, w: 5, d: 4, roof: 'roof_red' },
  { owner: 'tobin',    id: 'tobin_house', x: 54, z: 50, w: 5, d: 4, roof: 'roof_moss' },
  { owner: 'odessa',   id: 'odessa_house', x: 45, z: 64, w: 5, d: 4, roof: 'roof_teal' },
  { owner: 'sable',    id: 'sable_house', x: 55, z: 63, w: 5, d: 4, roof: 'roof_slate' },

  // Inn cottages, through the existing Residential District gate.
  { owner: 'hollis',   id: 'cottage_a', x: 67, z: 47, w: 4, d: 4, roof: 'roof_moss', district: 'residential' },
  { owner: 'maddy',    id: 'maddy_house', x: 66, z: 62, w: 6, d: 4, roof: 'roof_red', district: 'residential' },
  { owner: 'percy',    id: 'percy_house', x: 75, z: 64, w: 5, d: 4, roof: 'roof_teal', district: 'residential' },
  { owner: 'rhea',     id: 'rhea_house', x: 84, z: 61, w: 5, d: 4, roof: 'roof_slate', district: 'residential' },
];

// The original cottage by the shelter has its own off-centre door. It keeps
// its timber exterior instead of taking a model from the RESIDENCES pack.
export const ELDERS_COTTAGE = {
  owner: 'elders', id: 'cottage_b', district: 'residential', x: 75, z: 47, w: 4, d: 3, floors: 1, roof: 'roof_teal', ridge: 'x', door: 77.4,
};
export const HOUSEHOLDS = [...RESIDENCES, ELDERS_COTTAGE];
