// Small, two-tone silhouettes for the slot selectors. Keep the same dye
// ramps as the hero so the selectors show which pieces already have color.
import { paintWeapon, weaponSize } from '../art/weaponArt.js';
import { DYES } from '../art/wardrobeColors.js';
import { pieceColors } from '../art/wardrobePieces.js';

const icons = {
  weapon: [
    '................',
    '....000.00......',
    '...05430530.00..',
    '..0054305400530.',
    '.05353204305430.',
    '.05322203204320.',
    '.04211000003220.',
    '.03210555543210.',
    '.02104543333210.',
    '..0103320000110.',
    '..010220333210..',
    '...0110222210...',
    '...0ddddccc0....',
    '...0baabaaa0....',
    '....0000000.....',
    '................',
  ],
  helmet: [
    '......0000......',
    '....00deed00....',
    '...0545ee4340...',
    '..06555ed43320..',
    '..05444ed33220..',
    '.054443ed332210.',
    '.044333ed322210.',
    '.0feeeeffeeedc0.',
    '..0cbbbeebbbc0..',
    '..04000ed00020..',
    '..05400ed00220..',
    '..05430dc02220..',
    '..04420cc02110..',
    '..042000000110..',
    '..000......000..',
  ],
  chest: [
    '..000......000..',
    '.05540000004330.',
    '054445dcbb433320',
    '0ee3443dd3332dc0',
    '0db0543ee3320cb0',
    '.000543ed332000.',
    '...0543ed3320...',
    '...0443dc3220...',
    '...0243333210...',
    '...0322222110...',
    '...0dcbffbcb0...',
    '...0bbaeeabb0...',
    '..043330032210..',
    '..043320032110..',
    '..0ccc0000cbb0..',
    '...000....000...',
  ],
  gloves: [
    '.......00.......',
    '.....00540......',
    '....05443000....',
    '...0544304540...',
    '..05443045400...',
    '..043204540430..',
    '..022045404320..',
    '..03244434420...',
    '..0433333320....',
    '...04333220.....',
    '...0ee33210.....',
    '...0dcee210.....',
    '..0543dcee0.....',
    '.0544322dc0.....',
    '..00332110......',
    '....00000.......',
  ],
  boots: [
    '......000000000.',
    '.....0edeeeddd0.',
    '.....0ccddccbb0.',
    '......05444320..',
    '......04333220..',
    '......04333220..',
    '.....054332210..',
    '.....043332110..',
    '.....0ddeecbb0..',
    '....0443ed2210..',
    '..005443332110..',
    '.0654433322110..',
    '05443322210000..',
    '03222111001110..',
    '000000000.0000..',
  ],
  cape: [
    '.....000000.....',
    '....05443430....',
    '...0554334320...',
    '...0433233220...',
    '...0443333320...',
    '...05433e4330...',
    '..05433efe3320..',
    '..0543e3e3e320..',
    '..04433efe3220..',
    '.0544333e332210.',
    '.05443233332210.',
    '.04332234332210.',
    '0ed4322343322cb0',
    '0cbeeedeeeedccb0',
    '.00cbbcbbccbb00.',
    '...0000000000...',
  ],
};

export function slotIcon(slot, piece) {
  const { main = DYES.Steel, edge = DYES.Honey } = slot === 'weapon'
    ? { main: DYES.Chestnut } : pieceColors(slot, piece) || {};
  const icon = document.createElement('canvas');
  icon.className = 'pix'; icon.width = icon.height = 16;
  icon.setAttribute('aria-hidden', 'true');
  const g = icon.getContext('2d');
  if (slot === 'weapon' && piece.style) {
    // Use the same art as the actual strike. Centre it from pommel to tip.
    const { reach, butt } = weaponSize(piece.style);
    icon.width = icon.height = 64;
    const dx = Math.SQRT1_2, offset = (reach - butt) * dx / 2;
    paintWeapon((x, y, rgb) => {
      g.fillStyle = '#' + rgb.toString(16).padStart(6, '0');
      g.fillRect(x, y, 1, 1);
    }, piece.style, { x: 32 - offset, y: 32 + offset, dx, dy: -dx });
    return icon;
  }
  for (const [y, row] of icons[slot].entries()) {
    for (const [x, key] of [...row].entries()) {
      if (key === '.') continue;
      const rgb = key >= 'a' ? edge[key.charCodeAt(0) - 97] : main[key];
      g.fillStyle = '#' + rgb.toString(16).padStart(6, '0');
      g.fillRect(x, y, 1, 1);
    }
  }
  return icon;
}
