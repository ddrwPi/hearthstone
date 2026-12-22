// The hotbar is a view of the bag. It never stores items or changes the quick-use slot.
import { G } from '../core/state.js';
import { Bonds } from './bonds.js';

export function giftStacks() {
  const counts = new Map();
  for (const { id, n } of G.save.inv) counts.set(id, (counts.get(id) || 0) + n);
  return [...counts].filter(([id]) => Bonds.canHold(id)).map(([id, n]) => ({ id, n }));
}

export function hotbarStart(start, count, selectedIndex, capacity) {
  if (selectedIndex >= 0) start = Math.max(selectedIndex - capacity + 1, Math.min(start, selectedIndex));
  return Math.max(0, Math.min(start, count - capacity));
}

export function nextGift(stacks, held, direction) {
  if (!stacks.length) return null;
  const current = stacks.findIndex((s) => s.id === held);
  if (current < 0) return (direction > 0 ? stacks[0] : stacks.at(-1)).id;
  return stacks[(current + direction + stacks.length) % stacks.length].id;
}
