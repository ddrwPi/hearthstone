import { NPCS, npcShortName } from './npcs.js';

// Also the town entry to use on the way back out.
export const visitMap = (owner) => 'visit_' + owner;

// A household keeps its address even if one of the people named here moves to the Homestead.
export function household(owner) {
  if (owner === 'pell') return ['pell', 'v_marten'];
  if (owner === 'maddy') return ['maddy', 'wren'];
  if (owner === 'elders') return ['tf_oldman', 'tf_oldwoman'];
  return [owner];
}

export function livesWithYou(id, save) {
  return save?.romance?.partner === id && save.romance.movedIn != null;
}

export function hasArrived(owner, save) {
  const flag = NPCS[owner]?.hideUntilFlag;
  return !flag || !!save?.flags?.[flag];
}

// Both the town map and the front step must be safe to look at before the coach or a story arrival.
export function residenceName(owner, save) {
  const lodging = owner === 'percy' || owner === 'rhea';
  if (!hasArrived(owner, save)) return lodging ? 'Inn Cottage' : 'Cottage';
  if (owner === 'pell') return "Pell & Marten's House";
  if (owner === 'elders') return "Old Couple's Cottage";
  if (owner === 'maddy') return livesWithYou(owner, save) ? "Wren's House" : "Maddy & Wren's House";
  const name = npcShortName(owner);
  return name + (name.endsWith('s') ? "'" : "'s") + (livesWithYou(owner, save) ? ' Old' : '') + (lodging ? ' Cottage' : ' House');
}
