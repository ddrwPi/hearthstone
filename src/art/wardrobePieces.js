// The rendering key "chest" stays in the dye data for older saves. Equipment
// uses "armor" so the existing breastplates, inventory and saves stay compatible.
import { ITEMS } from '../data/items.js';
import { EQUIP_LABELS } from '../data/equipment.js';
import { GARBS, DYES } from './wardrobeColors.js';

export const SLOTS = {
  helmet: { empty: 'No helmet', styles: {
    sun_circlet: { kind: 'circlet', cloth: 'Honey', trim: 'Tide' },
    guard_helm: { kind: 'helm', cloth: 'Steel', trim: 'Bronze' },
    ranger_hood: { kind: 'hood', cloth: 'Moss', trim: 'Honey' },
  } },
  chest: { empty: 'No armor', styles: GARBS },
  gloves: { empty: 'No gloves', styles: {
    linen_wraps: { kind: 'wraps', cloth: 'Pearl', trim: 'Tide' },
    hide_gloves: { kind: 'leather', cloth: 'Chestnut', trim: 'Honey' },
    gauntlets: { kind: 'plate', cloth: 'Steel', trim: 'Bronze' },
  } },
  boots: { empty: 'No boots', styles: {
    riding_boots: { kind: 'leather', cloth: 'Chestnut', trim: 'Honey' },
    greaves: { kind: 'plate', cloth: 'Steel', trim: 'Bronze' },
    fur_boots: { kind: 'fur', cloth: 'Ash', trim: 'Pearl' },
  } },
  cape: { empty: 'No cape', styles: {
    riding_cloak: { kind: 'riding', cloth: 'Moss', trim: 'Honey' },
    silk_cape: { kind: 'silk', cloth: 'Iris', trim: 'Lapis' },
    royal_cape: { kind: 'royal', cloth: 'Crimson', trim: 'Honey' },
  } },
};

export const equipmentSlot = (slot) => slot === 'chest' ? 'armor' : slot;
export const slotLabel = (slot) => EQUIP_LABELS[equipmentSlot(slot)];
export const pieceName = (slot, id) => ITEMS[id]?.name || (slot === 'weapon' ? 'Unarmed' : SLOTS[slot].empty);
const known = (table, key) => typeof key === 'string' && Object.hasOwn(table, key) ? key : null;

// Store only dyes. Discard old appearance overrides without creating items.
// Early saves kept their colors on the look, including two built-in capes.
export function wardrobeDyes(look = {}) {
  const dyes = {};
  for (const slot of Object.keys(SLOTS)) {
    const attached = slot === 'cape' && (look.garb === 'riding_cloak' || look.garb === 'warding_mantle');
    const source = look.pieces ? look.pieces[slot] : slot === 'chest' || attached ? look : null;
    dyes[slot] = { cloth: known(DYES, source?.cloth), trim: known(DYES, source?.trim) };
  }
  return dyes;
}

export function saveDyes(look, dyes) {
  look.pieces = wardrobeDyes({ pieces: dyes });
  delete look.garb;
  delete look.cloth;
  delete look.trim;
}

export function pieceColors(slot, piece) {
  const style = SLOTS[slot].styles[piece.style];
  if (!style && slot !== 'chest') return null;
  return { kind: style?.kind, main: DYES[piece.cloth || style?.cloth], edge: DYES[piece.trim || style?.trim] };
}

// All rendering paths, including the Wardrobe preview, use the same equipment
// lookup. The resolved piece IDs live only on this temporary rendering copy.
export function dressedLook(look = {}, equipment = {}) {
  const pieces = wardrobeDyes(look);
  for (const [slot, { styles }] of Object.entries(SLOTS)) {
    const id = known(styles, equipment[equipmentSlot(slot)]);
    if (id) pieces[slot].style = id;
    else pieces[slot] = { style: null, cloth: slot === 'chest' ? 'Ash' : null, trim: null };
  }
  const out = { ...look, pieces };
  // Omitted means a costume-only sample. An empty slot means bare hands.
  if ('weapon' in equipment) out.weapon = ITEMS[equipment.weapon]?.type === 'weapon' ? equipment.weapon : null;
  if (look.sheet) return out;

  // Saves from before the illustrated hero picker use the procedural painter.
  const dye = (name) => '#' + DYES[name][4].toString(16).padStart(6, '0');
  const { style: id, cloth, trim } = pieces.chest;
  const style = GARBS[id] || {}, item = ITEMS[id];
  if (item?.cut) out.cut = item.cut;
  if (cloth || item?.look || style.cloth) out.outfit = cloth ? dye(cloth) : item?.look || dye(style.cloth);
  if (trim) out.accent = out.accColor = dye(trim);
  const gear = [...(look.gear || [])];
  if (style.pad === 'fur') gear.push(['mantle', dye(trim || style.trim)]);
  for (const slot of ['boots', 'gloves', 'cape', 'helmet']) {
    const piece = pieces[slot];
    if (!piece.style) continue;
    const art = SLOTS[slot].styles[piece.style];
    const color = dye(piece.cloth || art.cloth);
    if (slot === 'gloves' || slot === 'boots') out[slot] = color;
    if (slot === 'cape') gear.push(['cape', color]);
    if (slot === 'helmet') gear.push([{ circlet: 'circlet', hood: 'headband', helm: 'hat' }[art.kind], color]);
  }
  out.gear = gear;
  return out;
}
