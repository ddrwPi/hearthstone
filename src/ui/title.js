// Title screen over a live dusk diorama, character creator, and the opening narration.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { World } from '../world/world.js';
import { Time } from '../systems/time.js';
import { SaveSys, newSave } from '../systems/save.js';
import { Quests } from '../systems/quests.js';
import { TRAITS } from '../systems/stats.js';
import { Story1 } from '../systems/story1.js';
import { INTRO } from '../data/story.js';
import { VO_INDEX } from '../data/vo_index.js';
import { buildCharacterSheet, buildPortrait, DEFAULT_LOOK, FRAME_W, FRAME_H, DIAG_ROWS, ROW3Q, WALK8 } from '../art/characters.js';
import { HEROES } from '../data/heroes.js';
import { Game, fade, wait } from '../systems/game.js';
import { el, esc, frameCanvas } from './dom.js';
import { titleSync } from './syncui.js';
import { wardrobe } from './wardrobe.js';
import { STARTER_ARMOR, STARTER_WEAPON } from '../data/equipment.js';
import { dressedLook } from '../art/wardrobePieces.js';
import { offlineNote } from './offlineui.js';
import { Sync } from '../systems/sync.js';

const NAMES = ['Ash', 'Rowan', 'Kai', 'Wren', 'Ember', 'Soren', 'Lyra', 'Cass'];

export const Title = {
  show() {
    G.started = false;
    G.save = { time: { day: 1, min: 17.6 * 60, weather: 'sun' }, flags: {}, resources: {}, home: { level: 0, built: {}, beds: [] } };
    G.world = new World('town');
    this.t = 0;
    this.fountain = G.world.def.props.find((p) => p.kind === 'fountain');
    this.cam = new THREE.Vector3(this.fountain.x, 0, this.fountain.z - 2.5);
    G.engine.setTarget(this.cam, true);
    G.engine.gradePass.material.uniforms.fade.value = 1; fade(0, 2.2);
    const scr = el('div', 'title-screen');
    scr.innerHTML = `<div class="logo">HEARTHMARK</div><div class="tagline">Ashes and Hearth</div><div class="title-menu"></div><div class="title-foot">A RANKED-WORLD LIFE RPG · PROTOTYPE BUILD</div>`;
    G.ui.root.appendChild(scr); this.scr = scr;
    this.menu(); offlineNote(scr);
    const wake = () => { Audio.init(); Audio.music('title'); window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); };
    window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake);
  },
  // The title's buttons, from the save stored on this device. Cloud sync rebuilds them when it brings a save in.
  menu(note) {
    const menu = this.scr.querySelector('.title-menu'); menu.innerHTML = ''; menu.className = 'title-menu';
    const has = SaveSys.exists();
    const add = (label, fn, dis = false) => { const b = el('button', '', label); b.disabled = dis; b.addEventListener('click', () => { Audio.init(); Audio.sfx('ui_ok'); fn(); }); menu.appendChild(b); return b; };
    add('Continue', () => this.cont(), !has);
    add('New Game', () => this.creator());
    // Erasing on a synced device also stops syncing there, or the next visit would bring the save straight back.
    if (has) add('Erase Save', () => { if (confirm(Sync.on ? 'Erase the saved game on this device and stop syncing here? The copy in the cloud stays.' : 'Erase your saved game? This cannot be undone.')) { SaveSys.wipe(); Sync.unlink(); location.reload(); } });
    titleSync(menu, add, (n) => this.menu(n), note);
  },
  update(dt) {
    if (G.started || !G.world) return;
    this.t += dt;
    this.cam.set(this.fountain.x + Math.sin(this.t * 0.06) * 6, 0, this.fountain.z - 1.5 + Math.cos(this.t * 0.045) * 3);
    G.engine.setTarget(this.cam);
    G.world.update(dt, G.elapsed); Time.apply(dt);
  },

  cont() {
    const save = SaveSys.load(); if (!save) return;
    this.begin(save, false);
  },

  creator() {
    this.scr.style.display = 'none';
    // The player picks one of the drawn heroes. The saved look keeps DEFAULT_LOOK underneath, so a hero
    // whose PNG is missing still gets a generated sprite.
    const look = { ...DEFAULT_LOOK, sheet: HEROES[0].id };
    let trait = 'iron_will', row = 0, f = 0, name = NAMES[Math.floor(Math.random() * NAMES.length)];
    const wrap = el('div', 'creator');
    wrap.innerHTML = `<div class="cpanel frame"><div class="preview"><div class="stage"><div class="ring"></div></div>
      <div style="display:flex;gap:8px"><button class="btn ghost" data-r="-1">◀\uFE0E Turn</button><button class="btn ghost" data-r="1">Turn ▶\uFE0E</button></div>
      <div style="display:flex;gap:10px;align-items:center"><div class="por" style="width:72px;height:72px;border:1px solid var(--gold-lo);background:radial-gradient(circle at 50% 40%,#46507a,#141828 75%)"></div><div class="t2 hero-name" style="font-family:var(--display);color:var(--gold-hi);font-size:17px;letter-spacing:.08em"></div></div></div>
      <div class="opts"><h2>Awaken</h2><div class="t2" style="color:var(--ink-dim)">Who answered the Bureau's summons?</div>
      <div class="lbl">Name</div><input type="text" maxlength="14" value="${esc(name)}">
      <div class="hero-options"><div class="lbl">Hero</div><button class="btn ghost open-wardrobe">Wardrobe</button></div><div class="heroes"></div>
      <div class="lbl">Starting trait</div><div class="traits-pick"></div>
      <div style="display:flex;justify-content:space-between;margin-top:18px"><button class="btn ghost back">Back</button><button class="btn go">Begin your story</button></div></div></div>`;
    G.ui.root.appendChild(wrap);
    const stage = wrap.querySelector('.stage'); const cv = document.createElement('canvas'); cv.width = FRAME_W; cv.height = FRAME_H; cv.className = 'pix'; stage.appendChild(cv);
    let sheet = null;
    const redraw = () => {
      sheet = buildCharacterSheet(dressedLook(look, { armor: STARTER_ARMOR, weapon: STARTER_WEAPON }));
      if (row * FRAME_H >= sheet.height) row = 0; const hp = HEROES.find((h) => h.id === look.sheet)?.portrait; wrap.querySelector('.por').innerHTML = `<img class="pix" style="width:100%;height:100%;object-fit:cover" src="${hp || buildPortrait(look).toDataURL()}">`;
      wrap.querySelector('.hero-name').textContent = HEROES.find((h) => h.id === look.sheet)?.name || '';
    };
    const hp = wrap.querySelector('.heroes');
    const paintHeroes = () => {
      hp.innerHTML = '';
      for (const h of HEROES) {
        const d = el('div', 'hcard' + (look.sheet === h.id ? ' on' : ''));
        d.append(frameCanvas({ ...DEFAULT_LOOK, sheet: h.id }), el('div', 'hname', h.name));
        d.addEventListener('click', () => { look.sheet = h.id; Audio.sfx('ui_move'); paintHeroes(); redraw(); });
        hp.appendChild(d);
      }
    };
    paintHeroes();
    wrap.querySelector('.open-wardrobe').onclick = () => {
      const panel = wrap.querySelector('.cpanel'), previous = [...panel.children];
      const scroll = wrap.querySelector('.opts').scrollTop;
      const editor = wardrobe(look, null, (apply) => {
        panel.replaceChildren(...previous);
        if (apply) redraw();
        wrap.querySelector('.opts').scrollTop = scroll;
        wrap.querySelector('.open-wardrobe').focus({ preventScroll: true });
      });
      panel.replaceChildren(editor);
      editor.querySelector('.wd-cut[aria-pressed=true]').focus({ preventScroll: true });
    };
    const tp = wrap.querySelector('.traits-pick');
    const paintTraits = () => { tp.innerHTML = ''; for (const [id, t] of Object.entries(TRAITS)) if (t.start) { const d = el('div', 'tcard' + (trait === id ? ' on' : ''), `<b>${t.name}</b><div>${t.desc}</div>`); d.addEventListener('click', () => { trait = id; Audio.sfx('ui_move'); paintTraits(); }); tp.appendChild(d); } };
    paintTraits();
    // Down, right, up, left when turning; a hero drawn with three-quarter rows turns through the diagonals as well.
    const turnOrder = () => (sheet.height >= FRAME_H * DIAG_ROWS ? [0, ROW3Q.downright, 3, ROW3Q.upright, 1, ROW3Q.upleft, 2, ROW3Q.downleft] : [0, 3, 1, 2]);
    wrap.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { const o = turnOrder(); row = o[(Math.max(0, o.indexOf(row)) + (+b.dataset.r) + o.length) % o.length]; Audio.sfx('ui_move'); }));
    redraw();
    // The walk as the game plays it: four frames, about 150 ms each (a facing drawn with the eight-frame art plays its frames 1, 3, 5 and 7).
    const anim = setInterval(() => { f = (f + 1) % 4; const col = sheet.walk8?.[row] ? WALK8 + 2 * f : [1, 2, 3, 0][f]; const g = cv.getContext('2d'); g.clearRect(0, 0, FRAME_W, FRAME_H); g.drawImage(sheet, col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H); }, 150);
    wrap.querySelector('.back').addEventListener('click', () => { Audio.sfx('ui_back'); clearInterval(anim); wrap.remove(); this.scr.style.display = ''; });
    wrap.querySelector('.go').addEventListener('click', () => {
      Audio.sfx('ui_ok');
      const nm = wrap.querySelector('input').value.trim() || 'Ash';
      clearInterval(anim); wrap.remove();
      const save = newSave({ name: nm, look: { ...look }, trait });
      this.intro(() => this.begin(save, true));
    });
  },

  intro(done) {
    const ov = el('div', 'intro'); const line = el('div', 'line'); ov.append(line, el('div', 'skip', G.touch ? 'TAP TO CONTINUE' : 'CLICK / E TO CONTINUE · ESC TO SKIP'));
    let skip = null; if (G.touch) { skip = el('button', 'btn ghost skipbtn', 'Skip'); ov.appendChild(skip); } // there is no Esc on a phone
    G.ui.root.appendChild(ov); Audio.music('memory', 0.42);
    let i = -1, timer = null, finished = false, vo = null;
    const end = () => { if (finished) return; finished = true; vo?.pause?.(); clearTimeout(timer); window.removeEventListener('keydown', key); ov.style.opacity = 0; setTimeout(() => { ov.remove(); }, 1200); done(); };
    const next = () => {
      clearTimeout(timer); i++;
      if (i >= INTRO.length) return end();
      line.classList.remove('on'); vo?.pause?.(); vo = null;
      const url = VO_INDEX[`narrator:${INTRO[i]}`], k = i;
      // With narration, hold each line until its clip has finished (plus a beat); without it, the old fixed 5.2 s.
      setTimeout(() => {
        if (finished || k !== i) return;
        line.textContent = INTRO[k]; line.classList.add('on');
        if (!url) return;
        const a = vo = Audio.playFile(url, 1.0);
        clearTimeout(timer); timer = setTimeout(next, 15000); // safety net if the clip never loads or is blocked
        a?.addEventListener('loadedmetadata', () => { if (!finished && k === i) { clearTimeout(timer); timer = setTimeout(next, a.duration * 1000 + 1100); } });
      }, i === 0 ? 300 : 650);
      timer = setTimeout(next, url ? 15000 : 5200);
    };
    const key = (e) => { if (e.code === 'Escape') end(); else if (['KeyE', 'Enter', 'Space'].includes(e.code)) next(); };
    ov.addEventListener('click', next); window.addEventListener('keydown', key);
    skip?.addEventListener('click', (e) => { e.stopPropagation(); end(); });
    next();
  },

  async begin(save, isNew) {
    Game.opening = true;
    this.scr?.remove();
    G.engine.gradePass.material.uniforms.fade.value = 1;
    G.world?.dispose(); G.world = null;
    Game.start(save, isNew);
    Input.clear();
    await wait(0.3);
    await fade(0, 1.4);
    if (isNew) {
      await wait(1.6);
      Events.emit('system', 'Hearthmark... dormant. Host identified.');
      await wait(1.2);
      Story1.arrival(); // a fight at the west gate before anything is explained (systems/story1.js); the assay follows it
    } else Events.emit('toast', { text: `Welcome back, ${save.name}.`, kind: 'quest' });
    Game.opening = false;
  },
};
