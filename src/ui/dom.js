// Tiny DOM helpers shared by UI modules + cached portraits/icons.
import { G } from '../core/state.js';
import { NPCS } from '../data/npcs.js';
import { HEROES } from '../data/heroes.js';
import { itemIcon } from '../art/sprites.js';
import { buildPortrait, buildCharacterSheet, FRAME_W, FRAME_H } from '../art/characters.js';
import { playerLook } from '../entities/player.js';

export function el(tag, cls = '', html = '') { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
export const iconImg = (id, alt = '') => `<img class="item-icon" data-item="${esc(id)}" src="${itemIcon(id)}" alt="${esc(alt)}" draggable="false">`;
// Skills, Arts and touch actions share the same artwork in menus and in combat.
export const skillIcon = (id, alt = '') => id ? `<img class="skill-icon" src="./sprites/skills/${encodeURIComponent(id)}.webp" alt="${esc(alt)}" draggable="false">` : '';
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const fmt = (n) => Math.round(n).toLocaleString('en-US');

const pcache = new Map();
// Portrait image URL for a speaker id ('player', npc id, or a registered {look}). Painted art wins if `portrait` is set.
export function portraitURL(id, extra = null) {
  if (id === 'player') { const look = playerLook(); const hp = HEROES.find((h) => h.id === look.sheet)?.portrait; if (hp) return hp; const k = 'p:' + JSON.stringify(look); if (!pcache.has(k)) pcache.set(k, buildPortrait(look).toDataURL()); return pcache.get(k); }
  const def = NPCS[id] || extra; if (!def) return null;
  if (def.portrait) return def.portrait;
  const k = 'n:' + id; if (!pcache.has(k)) pcache.set(k, buildPortrait(def.look).toDataURL()); return pcache.get(k);
}
// A canvas showing one frame of a character (for status screen / creator), scaled with CSS.
export function frameCanvas(look, col = 0, row = 0, sheet = null) {
  sheet = sheet || buildCharacterSheet(look);
  const c = document.createElement('canvas'); c.width = FRAME_W; c.height = FRAME_H; c.className = 'pix';
  c.getContext('2d').drawImage(sheet, col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
  return c;
}
export const sub = (s) => String(s).replace(/\{name\}/g, G.save?.name || 'Ash');
