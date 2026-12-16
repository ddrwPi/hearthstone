// Room styles (HOUSE_PLAN.md §5): a floor, a wall, a rug and a wall hanging, applied to every room of the house.
// The house's own tile types take their textures from the style in use (TOP and SIDE in world.js); the rug and the
// hanging are props that are only there when the style has them (interiors.js). A style is made once at the
// Workbench (Base.makeStyle) and you switch between the ones you own on the Rooms tab of the Home Board.
// `floor` and `wall` are texture names; `rug` and `hanging` are the art they are drawn from: a drawn sprite of that
// name (art-src/home_keepsakes2.png), or the plain woven texture of the same name if the picture is missing.
export const STYLES = {
  bram: {
    name: 'As Bram Left It', desc: 'Bare boards and plaster. The room as it was.',
    floor: 'floor_wood', wall: 'wall_in', rug: null, hanging: null,
  },
  rush: {
    name: 'Whitewash and Rush Matting', desc: 'Limewashed walls and scrubbed boards, a rush mat under the table and an undyed hanging.',
    floor: 'floor_pale', wall: 'wall_white', rug: 'rug_rush', hanging: 'hanging_plain',
    cost: { stone: 12, wood: 6 }, gold: 0,
  },
  oak: {
    name: 'Oak Panelling and Red Wool', desc: 'Panelled walls and dark oak boards, a red wool rug and a red hanging.',
    floor: 'floor_oak', wall: 'wall_oak', rug: 'rug_red', hanging: 'hanging_red',
    cost: { wood: 25, iron_ore: 4 }, gold: 300,
  },
};
export const DEFAULT_STYLE = 'bram';

// The style a save's house is done in; anything unknown falls back to the default.
export const styleOf = (s) => STYLES[s?.home?.style] || STYLES[DEFAULT_STYLE];
export const ownsStyle = (s, id) => id === DEFAULT_STYLE || !!s?.home?.styles?.includes(id);
// For a prop that belongs to the style: there only when the style has that part, and drawn from it.
export const styleHas = (part) => (s) => !!styleOf(s)[part];
export const stylePart = (part) => (s) => ({ art: styleOf(s)[part] });
