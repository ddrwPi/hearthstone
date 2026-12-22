// The creator and the pause menu share the same fitting room. All changes
// stay on a draft until the player chooses to wear them.
import { Audio } from '../core/audio.js';
import { RECIPES, SHOPS, FINDS } from '../data/items.js';
import { WEAPON_STEPS } from '../data/forge.js';
import { STARTER_ARMOR, STARTER_WEAPON, VISIBLE_SLOTS } from '../data/equipment.js';
import { Inv } from '../systems/inventory.js';
import { buildCharacterSheet, hasSheet, WALK_FRAMES, WALK8, FRAME_H, DIAG_ROWS } from '../art/characters.js';
import { idleSheet, idleFrame } from '../art/heroIdle.js';
import { sprintSheet, SPRINT_COLS } from '../art/heroSprint.js';
import { dodgeSheet, dodgeFrame, DODGE_DURATION } from '../art/heroDodge.js';
import { previewStrike, WEAPON_COMBOS } from '../art/weaponMotion.js';
import { strikeSheet, strikeColumn, STRIKE_W, STRIKE_H } from '../art/weaponSheet.js';
import { dressSheet, dressedLook, outfitSample } from '../art/wardrobe.js';
import { DYES } from '../art/wardrobeColors.js';
import { pieceName, slotLabel, equipmentSlot, SLOTS, wardrobeDyes, saveDyes } from '../art/wardrobePieces.js';
import { slotIcon } from './wardrobeIcons.js';
import { WORK_W, WORK_H, workRow, workSheet } from '../art/workSheets.js';
import { CLIPS } from '../entities/work.js';
import { el, frameCanvas, gearCompare, gearStats } from './dom.js';

// Show the relevant part of each actual standing pose at native pixel resolution.
const crops = {
  helmet: [10, 0, 60, 58], chest: [6, 38, 68, 65], gloves: [6, 58, 32, 32],
  boots: [13, 84, 54, 36], cape: [0, 35, 80, 80],
};
function closeUp(pose, slot) {
  const [x, y, w, h] = crops[slot];
  const c = el('canvas', 'pix');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(pose, x, y, w, h, 0, 0, w, h);
  return c;
}
const dyeGroups = [['cloth', 'Color'], ['trim', 'Trim']];
const hex = (rgb) => '#' + rgb.toString(16).padStart(6, '0');

function sourceFor(id) {
  const step = WEAPON_STEPS.find((w) => w.id === id);
  if (step?.how) return step.how;
  if (step?.req) return 'Forge with Garrick';
  for (const shop of [SHOPS.general, SHOPS.forge, SHOPS.apothecary]) {
    const stock = typeof shop.stock === 'function' ? shop.stock(1) : shop.stock;
    if (stock.includes(id)) return shop.name;
  }
  if (RECIPES.craft.some((recipe) => recipe.out === id)) return 'Craft at a workbench';
  if (FINDS.includes(id)) return 'Appraise relics';
  return 'Starting gear';
}

export function wardrobe(look, equipment, done, initialSlot = 'armor') {
  const creating = !equipment;
  const worn = equipment || { armor: STARTER_ARMOR, weapon: STARTER_WEAPON };
  const draft = Object.fromEntries(VISIBLE_SLOTS.map((s) => [s, worn[s] ?? null]));
  const dyes = wardrobeDyes(look);
  const tabs = ['weapon', ...Object.keys(SLOTS)];
  let slot = tabs.find((s) => equipmentSlot(s) === initialSlot) || 'chest';
  let preview = null;
  const renderLook = (gear) => dressedLook({ ...look, pieces: dyes }, gear);
  const drawn = hasSheet(look.sheet);
  const original = drawn && buildCharacterSheet({ sheet: look.sheet });
  const root = el('div', 'wardrobe');
  root.innerHTML = `
    <div class="fitting">
      <div class="fitting-stage">
        <canvas class="pix" width="${WORK_W}" height="${WORK_H}" aria-label="Outfit preview"></canvas>
        <button class="wd-turn" data-turn="-1" aria-label="Turn left"></button>
        <button class="wd-turn" data-turn="1" aria-label="Turn right"></button>
      </div>
      <div class="wd-description" aria-live="polite">
        <div class="wear-name"></div><div class="wd-stats"></div>
      </div>
      <div class="wd-motion"></div>
    </div>
    <div class="tailoring">
      <div class="wd-choices">
        <h3>Wardrobe</h3>
        <div class="wd-hint" role="status"></div>
        <div class="wd-slots" role="group" aria-label="Piece"></div>
        <div class="wd-cuts" role="group"></div>
        <div class="wd-dyes"></div>
      </div>
      <div class="wd-buttons"><button class="wd-reset">Reset dyes</button>
        <button class="btn ghost wd-cancel">Cancel</button><button class="btn wd-apply"></button>
      </div>
    </div>`;
  const find = (sel) => root.querySelector(sel);
  const canvas = find('canvas'), ctx = canvas.getContext('2d');
  const wanderer = look.sheet === 'hero' && original?.height === FRAME_H * DIAG_ROWS;
  let style, base, idle, work, facing = slot === 'cape' ? (wanderer ? 4 : 2) : slot === 'weapon' ? 1 : 0, action = slot === 'weapon' ? 'Attack' : 'Idle', start = performance.now(), last, playing = false;
  const front = [0, 3, 1, 2];
  const around = [0, 6, 3, 7, 1, 5, 2, 4];
  const directions = () => (action === 'Walk' && base.height === FRAME_H * DIAG_ROWS) ||
    (wanderer && ['Idle', 'Sprint', 'Dodge'].includes(action)) ? 8 : 4;
  const animated = () => action !== 'Idle' || wanderer;
  function draw(now) {
    const t = Math.max(0, (now - start) / 1000);
    let source = base, row = (directions() === 8 ? around : front)[facing], col = 0, w = 80, h = 120, flip = false;
    if (action === 'Idle') {
      if (wanderer) {
        idle ||= idleSheet(base, style) || base;
        if (idle !== base) { source = idle; col = idleFrame(t); }
      }
    } else if (action === 'Walk') {
      const k = Math.floor(t / 0.15) % 4;
      col = base.walk8?.[row] ? WALK8 + k * 2 : WALK_FRAMES[k];
    } else if (action === 'Sprint') {
      source = sprintSheet(base, style);
      col = Math.floor(t * SPRINT_COLS / 0.412) % SPRINT_COLS;
    } else if (action === 'Dodge') {
      const at = t % 1.1;
      if (at < DODGE_DURATION) { source = dodgeSheet(base, style); col = dodgeFrame(at); }
    } else if (action === 'Attack') {
      const pose = previewStrike(style.weapon, t);
      if (pose) {
        source = strikeSheet(base); col = strikeColumn(pose); w = STRIKE_W; h = STRIKE_H;
      }
    } else {
      const kind = action.toLowerCase(), clip = CLIPS[kind], at = t % (clip.duration + 0.35);
      if (at < clip.duration) {
        work ||= dressSheet(workSheet(look.sheet), style, true);
        source = work; flip = row === 3; row = workRow(kind, row);
        col = clip.frames.findLast(([s]) => at >= s)[1]; w = WORK_W; h = WORK_H;
      }
    }
    const key = [row, col, w, flip, source === base].join('/');
    if (key === last) return;
    last = key;
    ctx.clearRect(0, 0, WORK_W, WORK_H);
    ctx.save();
    if (flip) { ctx.translate(WORK_W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(source, col * w, row * h, w, h, (WORK_W - w) / 2, WORK_H - h, w, h);
    ctx.restore();
  }
  function animate(now) {
    if (!root.isConnected || !animated()) { playing = false; return; }
    draw(now);
    requestAnimationFrame(animate);
  }
  for (const b of root.querySelectorAll('[data-turn]')) b.onclick = () => {
    const n = directions();
    facing = (facing + Number(b.dataset.turn) + n) % n;
    Audio.sfx('ui_move'); draw(performance.now());
  };
  const motions = ['Idle', 'Walk', ...(wanderer ? ['Sprint', 'Dodge'] : []), 'Attack'];
  if (workSheet(look.sheet)) motions.push('Plant', 'Water', 'Chop', 'Mine');
  function play(name) {
    const angle = facing / directions();
    action = name; facing = Math.round(angle * directions()) % directions();
    canvas.classList.toggle('striking', name === 'Attack');
    for (const btn of find('.wd-motion').children) btn.setAttribute('aria-pressed', btn.textContent === name);
    start = performance.now(); last = null;
    draw(start);
    if (!playing && animated()) { playing = true; requestAnimationFrame(animate); }
  }
  for (const name of motions) {
    const b = el('button', '', name);
    b.setAttribute('aria-pressed', name === action);
    b.onclick = () => { play(name); Audio.sfx('ui_move'); };
    find('.wd-motion').append(b);
  }
  const slots = find('.wd-slots'), cuts = find('.wd-cuts');
  for (const key of tabs) {
    const b = el('button', 'wd-slot');
    b.dataset.slot = key;
    b.append(el('span', '', slotLabel(key)));
    b.onclick = () => {
      if (slot === key) return;
      // Turn to show the train when fitting capes. The turn buttons stay active.
      if (key === 'cape') facing = directions() / 2;
      else if (key === 'weapon') facing = directions() / 4;
      else if (slot === 'cape') facing = 0;
      preview = null; slot = key;
      showChoices();
      update();
      if (key === 'weapon') play('Attack');
    };
    slots.append(b);
  }
  function showChoices() {
    const weapon = slot === 'weapon', type = equipmentSlot(slot);
    const styles = weapon ? WEAPON_COMBOS : SLOTS[slot].styles;
    find('.wd-dyes').hidden = find('.wd-reset').hidden = weapon;
    find('.wd-choices').scrollTop = 0;
    cuts.replaceChildren();
    cuts.setAttribute('aria-label', slotLabel(slot));
    cuts.dataset.slot = slot;
    const row = slot === 'cape' ? 1 : 0;
    for (const id of [null, ...Object.keys(styles)]) {
      if (creating && (slot === 'chest' || weapon) && !id) continue;
      const owned = !id || id === worn[type] || (!creating && Inv.count(id) > 0);
      const b = el('button', 'wd-cut' + (owned ? '' : ' preview-only'));
      b.dataset.style = id || '';
      if (weapon) b.append(slotIcon(slot, { style: id }));
      else {
        const sample = renderLook({ ...draft, [type]: id });
        const pose = drawn ? outfitSample(original, sample, row) : frameCanvas(sample, 0, row);
        b.append(closeUp(pose, slot));
      }
      const label = el('span', 'wd-item', pieceName(slot, id));
      const status = !id ? (worn[type] ? 'Unequip' : 'Empty') : !owned ? 'Preview'
        : creating ? 'Starter' : id === worn[type] ? 'Equipped' : 'In bag';
      label.append(el('small', '', status));
      b.append(label);
      b.onclick = () => {
        if (owned) draft[type] = id;
        preview = owned ? null : id;
        if (weapon) start = performance.now();
        update();
      };
      cuts.append(b);
    }
  }
  for (const [key, label] of dyeGroups) {
    const group = el('div', 'wd-palette ' + key, `<div class="section-t">${label} <span></span></div>`);
    const colors = el('div', 'wd-swatches');
    for (const dye of [null, ...Object.keys(DYES)]) {
      const b = el('button', dye ? 'wd-dye' : 'wd-dye natural');
      b.dataset.dye = dye || '';
      b.title = dye || 'Original';
      b.setAttribute('aria-label', label + ' · ' + b.title);
      if (dye) {
        const ramp = DYES[dye];
        b.style.setProperty('--dye', hex(ramp[4]));
        b.style.setProperty('--light', hex(ramp[5]));
        b.style.setProperty('--dark', hex(ramp[2]));
      }
      b.onclick = () => { dyes[slot][key] = dye; update(); };
      colors.append(b);
    }
    group.append(colors);
    find('.wd-dyes').append(group);
  }
  function update(silent = false) {
    if (!silent) Audio.sfx('ui_move');
    const type = equipmentSlot(slot), id = preview || draft[type];
    style = renderLook({ ...draft, [type]: id });
    base = buildCharacterSheet(style); idle = work = last = null;
    const selected = dyes[slot] || {};
    find('.wear-name').textContent = pieceName(slot, id);
    find('.wd-stats').textContent = id ? gearStats(id) : 'No bonuses';
    const hint = find('.wd-hint');
    if (preview) hint.textContent = 'Preview only · ' + sourceFor(id);
    else if (creating) hint.textContent = 'Dye your starting gear or preview other pieces.';
    else if (id && id !== worn[type]) hint.innerHTML = gearCompare(id);
    else if (!id && worn[type]) hint.textContent = pieceName(slot, worn[type]) + ' will return to your bag.';
    else hint.textContent = 'Equip items from your bag or preview other pieces.';
    find('.wd-apply').textContent = preview ? 'End preview' : creating ? 'Apply dyes' : 'Apply gear';
    for (const b of slots.children) {
      const key = b.dataset.slot, choice = key === 'weapon' ? { style: style.weapon } : style.pieces[key];
      b.querySelector('canvas')?.remove();
      b.prepend(slotIcon(key, choice));
      b.title = pieceName(key, choice.style);
      b.classList.toggle('empty', !choice.style);
      b.setAttribute('aria-pressed', slot === key);
    }
    for (const b of cuts.children) b.setAttribute('aria-pressed', id === (b.dataset.style || null));
    const disabled = slot === 'weapon' || !id || !!preview;
    find('.wd-reset').disabled = disabled || (!selected.cloth && !selected.trim);
    find('.wd-dyes').classList.toggle('inactive', disabled);
    for (const [key] of dyeGroups) {
      const group = find('.' + key);
      group.querySelector('span').textContent = disabled ? '—' : selected[key] || 'Original';
      for (const b of group.querySelectorAll('button')) {
        b.disabled = disabled;
        b.setAttribute('aria-pressed', !disabled && selected[key] === (b.dataset.dye || null));
      }
    }
    draw(performance.now());
  }
  find('.wd-reset').onclick = () => { dyes[slot] = { cloth: null, trim: null }; showChoices(); update(); };
  find('.wd-cancel').onclick = () => done(false);
  find('.wd-apply').onclick = () => {
    if (preview) { preview = null; update(); return; }
    if (!creating && !Inv.equipSet(draft)) {
      find('.wd-hint').textContent = 'Check your bag for missing gear or free space.';
      find('.wd-choices').scrollTop = 0;
      Audio.sfx('ui_error');
      return;
    }
    saveDyes(look, dyes);
    Audio.sfx('equip');
    done(true);
  };
  root.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') { e.stopPropagation(); done(false); }
    if (e.code === 'Space' || e.code === 'Tab') e.stopPropagation();
  });
  showChoices();
  update(true);
  if (animated()) play(action);
  return root;
}
