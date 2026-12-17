// Bram's map (WORLD_PLAN.md §5): the valley as Bram drew it, and each area of the land as you walk it. Opened with M
// anywhere to look at, and from the map on your house wall, where it is also a way to travel.
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { AREAS, NAMES, STATES, LAND_TEXT as T, SEEN_CELL } from '../data/land.js';
import { Land } from '../systems/land.js';
import { getMap } from '../world/maps.js';
import { el, esc } from './dom.js';
import { drawValley, drawParchment, MAP_INK, MAP_FONT } from './mapdraw.js';

const { INK, INK_FAINT, RED, label } = MAP_INK;
const TILE = { water: '#7d9fb4', shallows: '#9db7c2', path: '#c8ad80', dirt: '#b99a70', wood: '#a0815c', stairs: '#a0907c', chaos: '#8b6d9c', cobble: '#b0a48e' };

export class LandMap {
  constructor(panels) { this.panels = panels; }
  open({ travel = false } = {}) {
    if (!G.started || G.cutscene || this.panels.cur) return;
    const here = G.world?.def.id;
    this.view = AREAS[here] ? here : 'valley';
    this.panels.openPanel({ title: T.map.title, sub: T.map.sub, wide: true, render: (st) => this.render(st, travel) });
  }

  render(st, travel) {
    const s = G.save, here = G.world?.def.id;
    const tabs = el('div', 'maptabs');
    const tab = (id, name) => { const b = el('button', `btn ${this.view === id ? '' : 'ghost'}`, esc(name)); b.addEventListener('click', () => { this.view = id; Audio.sfx('ui_move'); st.refresh(); }); tabs.appendChild(b); };
    tab('valley', 'The valley');
    for (const id of Object.keys(AREAS)) if (this.known(id)) tab(id, AREAS[id].name);
    st.body.appendChild(tabs);
    const cv = document.createElement('canvas'); cv.className = 'landmap'; st.body.appendChild(cv);
    const info = el('div', 'mapinfo'); st.body.appendChild(info);
    requestAnimationFrame(() => { // sized to the panel once it is laid out
      const w = Math.max(320, st.body.clientWidth - 8), h = Math.round(Math.min(w * 0.6, (G.touch ? 0.68 : 0.58) * innerHeight));
      const dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      const c = cv.getContext('2d'); c.scale(dpr, dpr);
      if (this.view === 'valley') {
        const marks = drawValley(c, w, h, { known: Object.keys(AREAS).filter((id) => this.known(id)), here: AREAS[here] ? here : here === 'town' || /^home/.test(here) ? 'town' : null });
        cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const m = marks.find((k) => k.area && this.known(k.area) && (k.x - x) ** 2 + (k.y - y) ** 2 < k.r * k.r); if (m) { this.view = m.area; Audio.sfx('ui_ok'); st.refresh(); } };
        info.innerHTML = `<div class="t2">${Object.keys(AREAS).some((id) => this.known(id)) ? 'Your own marks are in red. Choose a place you have walked to see it closer.' : 'Bram\'s marks only, so far. Walk out and the map will fill in.'}</div>`;
      } else this.drawArea(c, w, h, this.view, info);
    });
    if (!travel) { st.foot.innerHTML = `<span>${G.touch ? 'Travel from the map on your house wall.' : 'Esc to close. Travel from the map on your house wall.'}</span>`; return; }
    const go = (map, entry) => () => { this.panels.close(true); Audio.sfx('rift'); setTimeout(() => G.game.transition(map, entry), 60); };
    const dest = [...(s.flags.seen_forest ? [{ label: 'The Whisperwood', fx: go('forest', 'from_town') }] : []), ...Land.waypoints().map((w) => ({ label: w.label, fx: go(w.map, w.entry) }))];
    st.foot.innerHTML = `<span>${dest.length ? T.map.travel + ':' : 'Nowhere to travel to yet.'}</span>`;
    for (const d of dest) { const b = el('button', 'btn', esc(d.label)); b.addEventListener('click', d.fx); st.foot.appendChild(b); }
  }

  known(id) { const rows = G.save.land.seen[id]; return !!rows && rows.some(Boolean); }

  // One area, as much of it as you have walked: the ground by kind, its places, its state and what is left.
  drawArea(c, W, H, id, info) {
    const def = getMap(id), a = AREAS[id], [ox, oz] = def.origin || [0, 0], s = G.save, land = s.land.areas[id];
    drawParchment(c, W, H, 9);
    const pad = 10, k = Math.min((W - pad * 2) / def.w, (H - pad * 2) / def.d), x0 = (W - def.w * k) / 2, y0 = (H - def.d * k) / 2;
    const r = MAP_INK.rand(3);
    for (let z = 0; z < def.d; z++) for (let x = 0; x < def.w; x++) {
      if (!Land.seen(id, x, z)) continue;
      const t = def.tiles[z * def.w + x], px = x0 + x * k, py = y0 + z * k;
      let col = TILE[t.t] || (t.block ? '#7f9466' : '#bfc795');
      if (t.block && !TILE[t.t]) col = '#7c925f';
      c.fillStyle = col; c.globalAlpha = 0.85; c.fillRect(px, py, k + 0.6, k + 0.6);
      if (t.h > 0) { c.fillStyle = `rgba(90, 60, 30, ${Math.min(0.28, t.h * 0.07)})`; c.fillRect(px, py, k + 0.6, k + 0.6); } // higher ground a shade browner
      if (t.h < 0 && t.t !== 'water') { c.fillStyle = 'rgba(40, 20, 60, 0.18)'; c.fillRect(px, py, k + 0.6, k + 0.6); }
      if (t.block && !TILE[t.t] && r() < 0.35) { c.globalAlpha = 0.7; c.strokeStyle = '#3f5530'; c.lineWidth = 1; c.beginPath(); c.arc(px + k / 2, py + k / 2, k * 0.35, 0, Math.PI * 2); c.stroke(); }
      c.globalAlpha = 1;
    }
    // ledges: a line wherever the ground steps up or down
    c.strokeStyle = 'rgba(74, 52, 32, 0.55)'; c.lineWidth = 1;
    for (let z = 0; z < def.d; z++) for (let x = 0; x < def.w; x++) {
      if (!Land.seen(id, x, z)) continue; const t = def.tiles[z * def.w + x];
      const e = def.tiles[z * def.w + x + 1], so = def.tiles[(z + 1) * def.w + x];
      if (x + 1 < def.w && e && e.h !== t.h && !e.ramp && !t.ramp && e.t !== 'water' && t.t !== 'water') { c.beginPath(); c.moveTo(x0 + (x + 1) * k, y0 + z * k); c.lineTo(x0 + (x + 1) * k, y0 + (z + 1) * k); c.stroke(); }
      if (z + 1 < def.d && so && so.h !== t.h && !so.ramp && !t.ramp && so.t !== 'water' && t.t !== 'water') { c.beginPath(); c.moveTo(x0 + x * k, y0 + (z + 1) * k); c.lineTo(x0 + (x + 1) * k, y0 + (z + 1) * k); c.stroke(); }
    }
    // its places, each once you have been near it
    const font = Math.max(10, Math.min(15, k * 0.9));
    for (const m of a.marks) {
      if (!Land.seen(id, m.x, m.z)) continue;
      const px = x0 + m.x * k, py = y0 + m.z * k; let name = m.label;
      c.save(); c.lineWidth = 2;
      if (m.icon === 'hearth') { const lit = land.hearth === 2; c.fillStyle = lit ? '#e07a2a' : '#7a7066'; c.beginPath(); c.moveTo(px, py - k * 0.9); c.quadraticCurveTo(px + k * 0.6, py, px, py + k * 0.35); c.quadraticCurveTo(px - k * 0.6, py, px, py - k * 0.9); c.fill(); if (!lit) name += ' (cold)'; }
      else if (m.icon === 'rift') { c.strokeStyle = land.rift ? INK_FAINT : '#9b3fc0'; c.beginPath(); c.ellipse(px, py, k * 0.45, k * 0.7, 0, 0, Math.PI * 2); c.stroke(); if (land.rift) { c.strokeStyle = RED; c.beginPath(); c.moveTo(px - k * 0.6, py - k * 0.6); c.lineTo(px + k * 0.6, py + k * 0.6); c.stroke(); name += ' (closed)'; } }
      else if (m.icon === 'stone') { const read = s.land.names.includes(m.id === 'oldest' ? 'elswyth' : m.id); /* each name stone is its own name */ c.fillStyle = INK; c.fillRect(px - k * 0.2, py - k * 0.5, k * 0.4, k * 0.7); if (!read) name = '?'; }
      else if (m.icon === 'view') { c.strokeStyle = INK; c.beginPath(); c.moveTo(px - k * 0.5, py + k * 0.3); c.lineTo(px, py - k * 0.5); c.lineTo(px + k * 0.5, py + k * 0.3); c.stroke(); }
      else if (m.icon === 'hollow') { c.strokeStyle = '#7a4d8c'; c.beginPath(); c.arc(px, py, k * 0.6, 0, Math.PI * 2); c.stroke(); }
      else if (m.icon === 'ruin') { c.strokeStyle = INK; c.strokeRect(px - k * 0.5, py - k * 0.4, k, k * 0.8); }
      else { c.fillStyle = INK; c.beginPath(); c.arc(px, py, k * 0.2, 0, Math.PI * 2); c.fill(); }
      c.restore();
      label(c, name, Math.min(W - 60, Math.max(60, px)), py + k * 1.3, font, { italic: name === '?' });
    }
    // you
    const p = G.player?.pos; if (G.world?.def.id === id && p) { const px = x0 + (p.x - ox) * k, py = y0 + (p.z - oz) * k; c.fillStyle = RED; c.beginPath(); c.arc(px, py, Math.max(3, k * 0.4), 0, Math.PI * 2); c.fill(); }
    label(c, a.name, x0 + 4, y0 + 12, 16, { align: 'left' });
    // where it stands
    const st = Land.state(id) || 'thin', names = a.names.filter((n) => s.land.names.includes(n)).length;
    const row = (done, text) => `<span class="${done ? 'ok' : ''}">${done ? '◆' : '◇'} ${esc(text)}</span>`;
    info.innerHTML = `<div class="t1">${esc(a.name)} is <b>${STATES[st].name.toLowerCase()}</b></div><div class="t2 mapchecks">${row(land.hearth === 2, 'Its hearth relit')}${a.rift === false ? '' : row(!!land.rift, 'Its rift closed')}${row(names === a.names.length, `Its names read (${names} of ${a.names.length})`)}</div>`;
  }
}

export { NAMES, SEEN_CELL, MAP_FONT };
