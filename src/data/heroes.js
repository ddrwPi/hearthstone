// Playable heroes offered by the character creator. Each is drawn art in public/sprites/<id>.png
// (11 columns x 4 rows of 80x120 frames, including sword-attack poses; 8 rows with the three-quarter walking rows,
// see art-src/heroes/PROMPTS.md and "Drawn sheets" in GAME_DESIGN.md).
// To add one, drop its sheet in public/sprites/ and add a line here.
export const HEROES = [
  { id: 'hero', name: 'Wanderer', portrait: 'portraits/hero.png' },
  { id: 'hero_frost', name: 'Sentinel', portrait: 'portraits/hero_frost.png' },
  { id: 'hero_ranger', name: 'Ranger', portrait: 'portraits/hero_ranger.png' },
  { id: 'hero_ember', name: 'Firebrand', portrait: 'portraits/hero_ember.png' },
  { id: 'hero_duelist', name: 'Duelist', portrait: 'portraits/hero_duelist.png' },
  { id: 'hero_rose', name: 'Dreamer', portrait: 'portraits/hero_rose.png' },
];
