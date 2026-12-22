// Dialogue window: typewriter text, portraits, nameplates, branching choices, scene fx, System voice, VO hook.
// Line formats: [speaker, text] or [speaker, text, voiceUrl] | { choice: [{label, then?, fx?}] } | { fx: 'flash'|'shake'|'sfx:name'|'music:cue'|fn }
import { G } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { NPCS } from '../data/npcs.js';
import { Romance } from '../systems/romance.js';
import { heartsOf } from '../systems/stats.js';
import { el, esc, portraitURL, sub } from './dom.js';

const CPS = 58; // characters per second
const HEART = 'M8 14.5C6.8 13.4 1 9.2 1 5.5A3.8 3.8 0 0 1 8 3.4A3.8 3.8 0 0 1 15 5.5C15 9.2 9.2 13.4 8 14.5Z';

function bondMeter(id) {
  const hearts = heartsOf(id), progress = (G.save.bonds[id].pts || 0) % 100;
  const meter = el('span', 'bond-meter');
  meter.setAttribute('role', 'meter');
  meter.setAttribute('aria-label', `Bond with ${NPCS[id].name}`);
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', '10');
  meter.setAttribute('aria-valuenow', hearts + progress / 100);
  meter.setAttribute('aria-valuetext', `${hearts} of 10 hearts` + (progress ? `, ${progress}% toward the next heart` : ''));
  // The number counts completed hearts. Only the next heart shows partial progress.
  const row = Array.from({ length: 10 }, (_, i) => {
    const partial = i === hearts && progress ? `<path class="filled" d="${HEART}" style="clip-path:inset(0 ${100 - progress}% 0 0)"/>` : '';
    return `<svg viewBox="0 0 16 16"><path class="${i < hearts ? 'filled' : 'empty'}" d="${HEART}"/>${partial}</svg>`;
  });
  meter.innerHTML = `<span aria-hidden="true">${row.join('')}</span><b>${hearts}/10</b>`;
  return meter;
}

export class Dialogue {
  constructor(root) {
    this.root = el('div', 'dlg hidden');
    this.por = el('div', 'por frame nodia');
    this.box = el('div', 'box frame');
    this.nm = el('div', 'nm'); this.tx = el('div', 'tx'); this.more = el('div', 'more', '▼');
    this.choicesEl = el('div', 'choices');
    this.box.append(this.nm, this.tx, this.more);
    this.root.append(this.por, this.box, this.choicesEl);
    root.appendChild(this.root);
    this.active = false; this.pending = []; this.speakers = {}; this.choices = null; this.sel = 0;
    // Optional VO resolver: (speaker, text) => url | null. Hook ElevenLabs output here (see GAME_DESIGN.md).
    this.voiceResolver = null; this.voice = null; this.music = null;
    this.box.addEventListener('click', () => this.advance());
    // Keys are routed by ui.js (single dispatcher keeps dialogue > panels > menu ordering explicit).
  }

  play(lines, onDone) {
    if (!lines || !lines.length) { onDone?.(); return; }
    if (this.active) { this.pending.push([lines, onDone]); return; }
    this.lines = [...lines]; this.i = 0; this.onDone = onDone; this.active = true; this.full = ''; this.tx.textContent = ''; this.nm.textContent = '';
    this.root.classList.remove('hidden');
    this.next();
  }

  next() {
    this.hideChoices();
    if (this.i >= this.lines.length) return this.finish();
    const L = this.lines[this.i++];
    if (L.fx) { this.runFx(L.fx); return this.next(); }
    if (L.choice) { this.showChoices(L.choice); return; }
    this.show(L[0], sub(L[1]), L[2]);
  }

  runFx(fx) {
    if (typeof fx === 'function') return fx();
    if (fx === 'flash') { G.engine.gradePass.material.uniforms.flash.value.set(1, 1, 1, 0.9); Audio.sfx('magic'); }
    else if (fx === 'shake') { G.shake = 0.9; Audio.sfx('slam'); }
    else if (fx.startsWith('music:')) this.music = fx.slice(6);
    else if (fx.startsWith('sfx:')) Audio.sfx(fx.slice(4));
  }

  show(who, text, voiceUrl) {
    const npc = NPCS[who], reg = this.speakers[who];
    this.root.classList.toggle('narr', who === 'narrator');
    this.root.classList.toggle('system', who === 'system');
    let name = '', pic = null;
    if (who === 'player') { name = G.save?.name || 'You'; pic = portraitURL('player'); }
    else if (who === 'system') { name = 'SYSTEM'; Audio.sfx('system'); }
    else if (npc) { name = npc.name; pic = portraitURL(who); }
    else if (reg) { name = reg.name; pic = portraitURL(who, reg); }
    this.nm.textContent = name;
    this.nm.style.setProperty('--speaker', npc?.color || '');
    if (Romance.loveInterest(who)) this.nm.append(bondMeter(who));
    this.por.classList.toggle('none', !pic);
    if (pic) this.por.innerHTML = `<img class="pix" src="${pic}" alt="">`;
    this.full = text; this.shown = 0; this.typing = true; this.more.style.visibility = 'hidden';
    this.tx.textContent = '';
    this.voice?.pause?.(); this.voice = null;
    const url = voiceUrl || this.voiceResolver?.(who, text);
    if (url) this.voice = Audio.playFile(url, 1.0);
    this.blipK = 0;
  }

  update(dt) {
    if (!this.active || !this.typing) return;
    const prev = Math.floor(this.shown);
    this.shown = Math.min(this.full.length, this.shown + dt * CPS);
    const n = Math.floor(this.shown);
    if (n !== prev) {
      this.tx.textContent = this.full.slice(0, n);
      if (!this.voice && (this.blipK = (this.blipK + n - prev)) >= 3) { this.blipK = 0; Audio.sfx('blip'); }
    }
    if (n >= this.full.length) { this.typing = false; this.more.style.visibility = 'visible'; }
  }

  advance() {
    if (!this.active || this.choices) return;
    if (this.typing) { this.shown = this.full.length; this.tx.textContent = this.full; this.typing = false; this.more.style.visibility = 'visible'; return; }
    Audio.sfx('ui_move');
    this.next();
  }

  showChoices(list) {
    this.choices = list; this.sel = 0; this.choicesEl.innerHTML = '';
    if (!this.full) { this.box.style.visibility = 'hidden'; this.por.classList.add('none'); }
    this.more.style.visibility = 'hidden';
    list.forEach((c, k) => {
      const b = el('button', 'choice frame nodia', `<span class="kn">${k + 1}</span>${esc(sub(c.label))}`);
      b.addEventListener('click', () => this.choose(k)); b.addEventListener('mouseenter', () => { this.sel = k; this.paintSel(false); });
      this.choicesEl.appendChild(b);
    });
    this.paintSel();
  }
  paintSel(reveal = true) {
    const list = this.choicesEl;
    [...list.children].forEach((b, k) => b.classList.toggle('sel', k === this.sel));
    if (reveal && list.scrollHeight > list.clientHeight) list.children[this.sel]?.scrollIntoView({ block: 'nearest' });
  }
  hideChoices() { this.choices = null; this.choicesEl.innerHTML = ''; this.box.style.visibility = ''; }
  choose(k) {
    const c = this.choices?.[k]; if (!c) return;
    Audio.sfx('ui_ok'); this.hideChoices();
    if (c.then) this.lines.splice(this.i, 0, ...c.then);
    if (c.fx) c.fx();
    this.next();
  }

  finish() {
    this.active = false; this.music = null; this.full = ''; this.root.classList.add('hidden'); this.voice?.pause?.(); this.voice = null;
    Input.clear();
    const f = this.onDone; this.onDone = null; f?.();
    if (!this.active && this.pending.length) { const [l, d] = this.pending.shift(); this.play(l, d); }
  }

  onKey(e) {
    if (!this.active) return;
    if (this.choices) {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { this.sel = (this.sel + this.choices.length - 1) % this.choices.length; this.paintSel(); Audio.sfx('ui_move'); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { this.sel = (this.sel + 1) % this.choices.length; this.paintSel(); Audio.sfx('ui_move'); }
      else if (['KeyE', 'Enter', 'Space'].includes(e.code)) this.choose(this.sel);
      else if (/^Digit[1-9]$/.test(e.code)) this.choose(+e.code.slice(5) - 1);
      return;
    }
    if (['KeyE', 'Enter', 'Space', 'KeyJ'].includes(e.code)) this.advance();
  }
}
