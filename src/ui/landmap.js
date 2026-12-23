// Bram's map (WORLD_PLAN.md §5): the valley as Bram drew it, and each area of the land as you walk it. Opened with M
// anywhere to look at, and from the map on your house wall, where it is also a way to travel.
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { AREAS, NAMES, STATES, LAND_TEXT as T, SEEN_CELL } from '../data/land.js';
import { hasArrived, residenceName } from '../data/households.js';
import { doorstep } from '../systems/doorsteps.js';
import { Land } from '../systems/land.js';
import { questMap, region } from '../systems/questmap.js';
import { getMap } from '../world/maps.js';
import { el, esc } from './dom.js';
import { drawValley, drawParchment, drawLocal, drawQuestPins, MAP_INK, MAP_FONT } from './mapdraw.js';

const { INK, INK_FAINT, RED, label } = MAP_INK;
const TILE = { water: '#7d9fb4', shallows: '#9db7c2', path: '#c8ad80', dirt: '#b99a70', wood: '#a0815c', stairs: '#a0907c', chaos: '#8b6d9c', cobble: '#b0a48e' };

// Keep the lane on both maps even when no quest goes through the gate.
function homeLane(c, def, project, pins, width) {
  const town = def.id === 'town', to = town ? 'homestead' : 'town';
  const e = def.exits.find((e) => e.to === to);
  if (!e || pins.some((p) => p.to === to)) return null;
  const { x, y } = project({ x: (e.x0 + e.x1) / 2, z: (e.z0 + e.z1) / 2 });
  const name = town ? 'Homestead' : 'Emberhollow';
  const size = width < 500 ? 12 : 14;
  c.save();
  c.font = `${size}px ${MAP_FONT}`;
  const w = c.measureText(name).width + 12, h = size + 5;
  const right = x + 10, left = x - w - 10;
  const tx = (town || left < 3) && right + w <= width - 3 ? right : left;
  const ty = y - h / 2;
  c.fillStyle = '#f5e6be'; c.strokeStyle = INK; c.lineWidth = 1;
  c.fillRect(tx, ty, w, h); c.strokeRect(tx, ty, w, h);
  label(c, name, tx + w / 2, y, size);
  const d = town ? 1 : -1;
  c.beginPath(); c.moveTo(x + d * 6, y); c.lineTo(x - d * 4, y - 6); c.lineTo(x - d * 4, y + 6); c.closePath();
  c.fillStyle = RED; c.strokeStyle = '#f5e6be'; c.lineWidth = 2; c.stroke(); c.fill(); c.restore();
  return { to, x, py: y, label: 'To ' + name, box: { x: tx, y: ty, width: w, height: h } };
}

const HOUSE_INK = '#184f4a', HOUSE_PAPER = '#fff2c9';

// Ink the selected roof under route markers so even a quest at this very house stays readable.
function circleRoof(c, { x, y, radius }) {
  c.save();
  c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2);
  c.lineWidth = 5; c.strokeStyle = HOUSE_PAPER; c.stroke();
  c.lineWidth = 2.5; c.strokeStyle = HOUSE_INK; c.stroke();
  c.restore();
}

// Leave the name in the finder if there is no space beside the roof.
function labelResidence(c, W, H, { x, y, radius, name }, occupied) {
  c.save();
  const size = W < 500 || H < 245 ? 13 : 16, height = size + 8;
  c.font = `600 ${size}px ${MAP_FONT}`;
  const width = c.measureText(name).width + 16, gap = radius + 6;
  const sides = [[x - width - gap, y - height / 2], [x + gap, y - height / 2]];
  if (x > W / 2) sides.reverse();
  const mid = Math.min(W - width - 4, Math.max(4, x - width / 2));
  const options = [...sides, [mid, y - height - gap], [mid, y + gap]];
  const at = options.find(([a, b]) => a >= 3 && a + width <= W - 3 && b >= 3 && b + height <= H - 3 &&
    occupied.every((r) => a > r.x + r.width + 3 || a + width < r.x - 3 || b > r.y + r.height + 3 || b + height < r.y - 3));
  if (at) {
    const [a, b] = at;
    c.fillStyle = HOUSE_INK; c.fillRect(a, b, width, height);
    c.strokeStyle = HOUSE_PAPER; c.lineWidth = 1; c.strokeRect(a, b, width, height);
    c.fillStyle = HOUSE_PAPER; c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillText(name, a + width / 2, b + height / 2);
  }
  c.restore();
}

export class LandMap {
  constructor(panels) { this.panels = panels; }
  open({ travel = false, focus = false } = {}) {
    if (!G.started || G.cutscene || this.panels.cur) return;
    const here = G.world.id;
    this.quest = questMap();
    this.view = travel ? 'valley' : focus && this.quest?.maps.length ? this.quest.maps[0] : here;
    const sub = this.quest ? `<strong>◆ ${esc(this.quest.title)}</strong> · ${esc(this.quest.note)}` : T.map.sub;
    const st = this.panels.openPanel({ title: T.map.title, sub, wide: true, render: (st) => this.render(st, travel),
      onClose: () => this.resize?.disconnect() });
    st.p.classList.add('map-panel');
    st.p.style.width = 'min(96vw, clamp(700px, 110vh, 1080px))';
    // The canvas uses its panel size, including when a phone rotates.
    this.resize = new ResizeObserver(() => requestAnimationFrame(() => this.paint?.()));
    this.resize.observe(st.p);
  }

  render(st, travel) {
    const s = G.save, here = G.world.id, quest = this.quest;
    const tabs = el('div', 'maptabs');
    const choose = (id) => { this.view = id; Audio.sfx('ui_move'); st.refresh(); st.body.scrollTop = 0; };
    const views = new Set(['valley', here, ...(quest?.stops.map((p) => p.map) || []), ...(quest?.maps || []), 'town', 'homestead']);
    for (const id of Object.keys(AREAS)) if (this.known(id)) views.add(id);
    const nameOf = (id) => id === 'valley' ? 'The valley' : id.endsWith('_up') ? 'Upstairs' : getMap(id).name;
    for (const id of views) {
      const selected = this.view === id;
      const symbol = quest?.maps.includes(id) ? '◆ ' : id === here ? '● ' : '';
      const b = el('button', `btn ${selected ? '' : 'ghost'}`, symbol + esc(nameOf(id)));
      b.dataset.map = id; b.setAttribute('aria-pressed', String(selected));
      b.addEventListener('click', () => choose(id)); tabs.appendChild(b);
    }
    st.body.appendChild(tabs);
    const cv = document.createElement('canvas'); cv.className = 'landmap'; cv.setAttribute('role', 'img'); st.body.appendChild(cv);
    const info = el('div', 'mapinfo'), details = el('div'); st.body.appendChild(info);
    const stops = quest ? [...quest.pins, ...quest.stops].filter((p) => p.map === this.view) : [];
    const labels = [...new Set(stops.map((p) => p.label))].join(' · ');
    const legend = el('div', 'map-legend', `${here === this.view && G.player ? '<span class="map-you">You</span>' : ''}${labels ? `<span class="map-target">◆ ${esc(labels)}</span>` : ''}`);
    if (this.view !== 'valley') info.appendChild(legend);
    info.appendChild(details);
    const houses = this.view === 'town' ? getMap('town').buildings
      .filter((b) => b.owner && hasArrived(b.owner, s))
      .map((b) => ({ owner: b.owner, name: residenceName(b.owner, s), visiting: !!doorstep(b.owner).host, x: b.x + b.w / 2, z: b.z + b.d / 2, w: b.w, d: b.d }))
      .sort((a, b) => a.name.localeCompare(b.name)) : [];
    const selectHouse = (owner) => { st.house = owner; Audio.sfx('ui_move'); this.paint(); };
    let finder;
    if (houses.length) {
      finder = el('select', 'map-houses');
      finder.setAttribute('aria-label', 'Find a home in Emberhollow');
      finder.add(new Option('Find a home', ''));
      for (const b of houses) finder.add(new Option(b.name + (b.visiting ? ' · Awake' : ''), b.owner));
      finder.value = st.house || '';
      finder.onchange = () => selectHouse(finder.value);
      // The game normally catches the arrow keys and Space before the browser can use them.
      finder.onkeydown = (e) => { if (!['Escape', 'Tab', 'KeyM'].includes(e.code)) e.stopPropagation(); };
      legend.appendChild(finder);
    }
    this.paint = () => {
      if (!cv.isConnected) return;
      const view = this.view, w = Math.max(1, st.body.clientWidth - 6);
      // Keep the legend on screen. In a short landscape window the extra land
      // checklist can scroll below it without taking space from the map.
      const below = AREAS[view] && innerHeight > 480 ? 94 : Math.max(46, legend.offsetHeight + 16);
      const free = innerHeight * (G.touch ? .96 : .85) - (st.p.offsetHeight - st.body.clientHeight) - tabs.offsetHeight - below;
      const minHeight = finder && innerHeight <= 480 ? 128 : 168;
      const h = Math.max(minHeight, Math.round(Math.min(free, Math.max(w * .52, Math.min(w, 360)), innerHeight * .59)));
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
      const c = cv.getContext('2d'); c.scale(dpr, dpr);
      const loc = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; };
      let pins = [], player = null, marks = [], lane = null, roofs = [], home;
      const occupied = [];
      if (view === 'valley') {
        marks = drawValley(c, w, h, { known: Object.keys(AREAS).filter((id) => this.known(id)), here: region(here) });
        for (const map of quest?.maps || []) {
          const m = marks.find((m) => m.id === region(map));
          if (m && !pins.some((p) => region(p.to) === m.id)) pins.push({ x: m.x, y: m.y, label: quest.title, to: map });
        }
        details.innerHTML = '<div class="t2">Choose a marked place or a place you’ve visited for a closer look.</div>';
      } else {
        const def = getMap(view), pad = 15, k = Math.min((w - 2 * pad) / def.w, (h - 2 * pad) / def.d);
        const frame = { k, x0: (w - def.w * k) / 2, y0: (h - def.d * k) / 2 };
        const project = (p) => ({ ...p, x: frame.x0 + p.x * k, y: frame.y0 + p.z * k });
        this.drawArea(c, w, h, view, details, frame, occupied);
        if (here === view && G.player) player = project(G.player.pos);
        pins = stops.map(project);
        roofs = houses.map((b) => ({ ...project(b), radius: Math.max(7, Math.hypot(b.w, b.d) * k / 2 + 2) }));
        home = roofs.find((b) => b.owner === st.house);
        if (home) circleRoof(c, home);
        if (view === 'town' || view === 'homestead') lane = homeLane(c, def, project, pins, w);
      }
      drawQuestPins(c, w, h, pins, player);
      if (home) {
        for (const p of [...pins, player, lane].filter(Boolean)) {
          if (p.box) occupied.push(p.box);
          const top = p.py ?? p.y, base = p.y ?? top;
          occupied.push({ x: p.x - 10, y: Math.min(top, base) - 10, width: 20, height: Math.abs(top - base) + 20 });
        }
        labelResidence(c, w, h, home, occupied);
      }
      const links = pins.filter((p) => p.to);
      if (lane) links.push(lane);
      cv.onclick = (e) => {
        const [x, y] = loc(e);
        const stop = links.find((p) => Math.hypot(p.x - x, p.py - y) < 24 ||
          (p.box && x >= p.box.x && x <= p.box.x + p.box.width && y >= p.box.y && y <= p.box.y + p.box.height));
        if (stop) return choose(stop.to);
        const m = marks.find((m) => views.has(m.id) && Math.hypot(m.x - x, m.y - y) < Math.max(20, m.r));
        if (m) return choose(m.id);
        if (finder) {
          const distance = (b) => Math.hypot(b.x - x, b.y - y);
          const hit = roofs.filter((b) => distance(b) <= Math.max(b.radius, G.touch ? 16 : 9))
            .sort((a, b) => distance(a) - distance(b))[0];
          const owner = hit?.owner || '';
          if (finder.value !== owner) { finder.value = owner; selectHouse(owner); }
        }
      };
      const targets = view === 'valley' && pins.length ? quest.title : labels;
      cv.setAttribute('aria-label', [nameOf(view), player && 'You are here', lane?.label, targets, home?.name].filter(Boolean).join(' · '));
      cv.classList.toggle('clickable', view === 'valley' || links.length > 0 || roofs.length > 0);
    };
    requestAnimationFrame(() => {
      if (!cv.isConnected) return;
      const active = tabs.querySelector('[aria-pressed="true"]');
      tabs.scrollLeft = active.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2;
      this.paint();
    });
    if (!travel) {
      const preview = this.view === 'town' || this.view === 'homestead' || quest?.stops.some((p) => p.map === this.view);
      const portalTest = import.meta.env.DEV && G.game.castTownPortal;
      let hint = preview ? `${G.touch ? 'Tap' : 'Click'} a marked exit to preview the next map.` : 'Travel from the map on your house wall.';
      if (portalTest && !preview) hint = G.touch ? 'Summon a portal, then step through.' : 'Press T while exploring to summon a portal.';
      st.foot.innerHTML = `<span>${G.touch ? '' : 'Esc to close. '}${hint}</span>`;
      if (portalTest) {
        st.foot.classList.add('maptravel');
        const portal = el('button', 'btn', 'Town portal');
        portal.addEventListener('click', () => G.game.castTownPortal({ fromMap: true }));
        st.foot.appendChild(portal);
      }
      return;
    }
    st.foot.classList.add('maptravel');
    const go = (map, entry) => () => { this.panels.close(true); Audio.sfx('rift'); setTimeout(() => G.game.transition(map, entry), 60); };
    const dest = [...(s.flags.seen_forest ? [{ label: 'The Whisperwood', fx: go('forest', 'from_town') }] : []), ...Land.waypoints().map((w) => ({ label: w.label, fx: go(w.map, w.entry) }))];
    st.foot.innerHTML = `<span>${dest.length ? T.map.travel + ':' : 'Nowhere to travel to yet.'}</span>`;
    for (const d of dest) { const b = el('button', 'btn', esc(d.label)); b.addEventListener('click', d.fx); st.foot.appendChild(b); }
  }

  known(id) { const rows = G.save.land.seen[id]; return !!rows && rows.some(Boolean); }

  // One area, as much of it as you have walked: the ground by kind, its places, its state and what is left.
  drawArea(c, W, H, id, info, frame, occupied) {
    const def = getMap(id), a = AREAS[id], s = G.save, land = s.land.areas[id];
    drawParchment(c, W, H, 9);
    const { k, x0, y0 } = frame;
    if (!a) {
      drawLocal(c, def, frame, s.home, s.land);
      info.innerHTML = '';
      if (id === 'town') {
        const names = { bureau: 'Bureau', forge: 'Forge', store: "Tobin’s", apoth: 'Apothecary', gate_chamber: 'Gate Chamber', tavern: 'Tavern', academy: 'Academy' };
        for (const b of def.buildings) {
          occupied.push({ x: x0 + b.x * k, y: y0 + b.z * k, width: b.w * k, height: b.d * k });
          const name = names[b.id];
          if (!name || k < 3 && !['bureau', 'forge'].includes(b.id)) continue;
          const x = x0 + (b.x + b.w / 2) * k, y = y0 + b.z * k - 6, size = Math.round(Math.max(11, Math.min(15, k * 2.6)));
          label(c, name, x, y, size, { halo: true });
          c.font = `${size}px ${MAP_FONT}`;
          const width = c.measureText(name).width;
          occupied.push({ x: x - width / 2, y: y - size / 2, width, height: size });
        }
      } else if (id === 'homestead') {
        const { house, board } = def.slots;
        const size = Math.min(16, Math.max(11, k * 1.75));
        label(c, 'Home', x0 + (house.x + house.w / 2) * k, y0 + house.z * k - size * .65, size, { halo: true });
        const boardMarked = this.quest?.pins.some((p) => p.map === id && Math.hypot(p.x - board[0], p.z - board[1]) < 1);
        if (!boardMarked) label(c, 'Home Board', x0 + board[0] * k - 7, y0 + board[1] * k - size * .7, size, { halo: true, align: 'right' });
      }
      return;
    }
    // On a quest route, sketch just the roads and water on otherwise blank
    // parchment. Landmarks and explored ground still require a visit.
    const outline = this.quest && (this.quest.maps.includes(id) || this.quest.stops.some((p) => p.map === id));
    if (outline) {
      c.fillStyle = 'rgba(115,124,67,.13)'; c.strokeStyle = 'rgba(74,52,32,.35)';
      c.fillRect(x0, y0, def.w * k, def.d * k); c.strokeRect(x0, y0, def.w * k, def.d * k);
    }
    const r = MAP_INK.rand(3);
    for (let z = 0; z < def.d; z++) for (let x = 0; x < def.w; x++) {
      const t = def.tiles[z * def.w + x], px = x0 + x * k, py = y0 + z * k;
      if (!Land.seen(id, x, z)) {
        if (outline && TILE[t.t] && t.t !== 'chaos') {
          c.fillStyle = t.t === 'water' || t.t === 'shallows' ? 'rgba(74,120,144,.36)' : 'rgba(132,89,44,.27)';
          c.fillRect(px, py, k, k);
        }
        continue;
      }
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
    const font = Math.max(11, Math.min(15, Math.round(k * 1.75)));
    const labels = [];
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
      // Try the open side of the marker first, then stagger nearby labels on small maps.
      c.font = `${font}px ${MAP_FONT}`;
      const half = c.measureText(name).width / 2, gap = Math.max(5, k);
      const side = px < W / 2 ? -1 : 1;
      const x = Math.min(W - half - 4, Math.max(half + 4, px + side * (half + gap)));
      const fits = (y) => y >= font / 2 && y <= H - font / 2 && labels.every((l) => Math.abs(l.y - y) >= font + 1 || Math.abs(l.x - x) > l.half + half + 4);
      const y = [0, 1, -1, 2, -2].map((n) => py + n * (font + 1)).find(fits) ?? py;
      labels.push({ x, y, half });
      label(c, name, x, y, font, { italic: name === '?', halo: true });
    }
    if (x0 > 190) label(c, a.name, 14, 18, 16, { align: 'left' });
    // where it stands
    const st = Land.state(id) || 'thin', names = a.names.filter((n) => s.land.names.includes(n)).length;
    const row = (done, text) => `<span class="${done ? 'ok' : ''}">${done ? '◆' : '◇'} ${esc(text)}</span>`;
    info.innerHTML = `<div class="t1">${esc(a.name)} is <b>${STATES[st].name.toLowerCase()}</b></div><div class="t2 mapchecks">${row(land.hearth === 2, 'Its hearth relit')}${a.rift === false ? '' : row(!!land.rift, 'Its rift closed')}${row(names === a.names.length, `Its names read (${names} of ${a.names.length})`)}</div>`;
  }
}

export { NAMES, SEEN_CELL, MAP_FONT };
