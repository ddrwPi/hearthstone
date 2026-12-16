// Dev-only talk overlay (TALK_SYSTEM.md §14). F8 while facing someone (or standing near them) shows their facts,
// beats and every line with why it can or can't play right now. F8 again closes it. Loaded only by `npm run dev`.
import { G } from '../core/state.js';
import { Talk, talkId } from '../systems/talk.js';
import { talkSave } from '../systems/memory.js';
import { MOODS } from '../systems/talk_schema.js';
import { Life } from '../systems/life.js';

let root = null, target = null;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const short = (s, n = 70) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const val = (v) => (v === undefined ? '—' : JSON.stringify(v));

const CSS = `
.tdbg{position:fixed;top:8px;right:8px;bottom:8px;width:460px;z-index:9999;overflow:auto;background:rgba(14,12,20,.94);color:#e8e2d4;
 font:11px/1.45 ui-monospace,Menlo,monospace;padding:10px 12px;border:1px solid #5a4a7a;border-radius:6px;pointer-events:auto}
.tdbg h3{margin:10px 0 4px;font-size:12px;color:#f2c860}.tdbg h2{margin:0;font-size:14px;color:#fff}
.tdbg .ok{color:#8ae09a}.tdbg .no{color:#e08a8a}.tdbg .dim{color:#8a8498}.tdbg .pick{background:rgba(242,200,96,.15)}
.tdbg table{border-collapse:collapse;width:100%}.tdbg td{padding:1px 4px;vertical-align:top}
.tdbg button{font:inherit;background:#2a2438;color:#e8e2d4;border:1px solid #5a4a7a;border-radius:3px;padding:1px 6px;margin:0 3px 3px 0;cursor:pointer}
.tdbg details summary{cursor:pointer;color:#c0b8d0}`;

function nearestId() {
  const f = G.game?.focus;
  if (f?.type === 'npc' && !f.npc.forestSable) return talkId(f.npc.id);
  const p = G.player?.pos; let best = null, bd = 6;
  for (const e of G.entities) {
    if (e.kind !== 'npc' || e.forestSable || e.group?.visible === false) continue;
    const d = Math.hypot(e.pos.x - p.x, e.pos.z - p.z); if (d < bd) { bd = d; best = talkId(e.id); }
  }
  return best;
}

function lineRows(rows, picked) {
  if (!rows.length) return '<div class="dim">none</div>';
  const order = { ok: 0, cooldown: 1, once: 2, 'already reacted': 2, mood: 3, when: 4 };
  const sorted = [...rows].sort((a, b) => (order[a.why] - order[b.why]) || (b.spec - a.spec) || (b.weight - a.weight));
  return '<table>' + sorted.slice(0, 5).map((r) => {
    const fails = r.checks.filter((c) => !c.ok).map((c) => `${c.key} wants ${val(c.want)}, is ${val(c.got)}`);
    return `<tr class="${picked === r.id ? 'pick' : ''}"><td class="${r.why === 'ok' ? 'ok' : 'no'}">${r.why === 'ok' ? '✓' : '✗ ' + r.why}</td>
      <td><b>${esc(r.id)}</b> <span class="dim">spec ${r.spec} · w ${r.weight}${r.said != null ? ' · said day ' + r.said : ''}</span><br>${esc(short(r.say))}
      ${fails.length ? `<br><span class="no">${esc(fails.join('; '))}</span>` : ''}</td></tr>`;
  }).join('') + (rows.length > 5 ? `<tr><td></td><td class="dim">…and ${rows.length - 5} more</td></tr>` : '') + '</table>';
}

function render() {
  if (!root) return;
  if (!G.save || !target) { root.innerHTML = '<h2>Talk overlay</h2><p class="dim">Face someone and press F8.</p>'; return; }
  const x = Talk.explain(target), f = x.facts;
  const picked = { main: x.next.main?.line.id, greet: x.next.greet?.line.id, bark: x.next.bark?.line.id };
  let h = `<h2>${esc(target)}</h2><div class="dim">day ${f['time.dayCount']} · ${f['time.weekday']} ${f['time.season']} ${f['time.day']} · ${f['time.hour']}:00 · ${f['time.weather']}</div>`;
  const lw = Life.weights(target);
  h += `<div>mood <b>${esc(x.mood)}</b> <span style="opacity:.6">(${MOODS.map((m) => m + ' ' + lw[m]).join(', ')})</span> · hearts <b>${f['npc.hearts']}</b> · away ${val(f['npc.awayDays'])} · talked today ${f['npc.saidToday'] ? 'yes' : 'no'} · beat <b>${esc(x.beat ?? '—')}</b>${x.hasMore ? ' · has more' : ''}</div>`;
  h += `<div style="margin-top:6px"><button data-a="day">+1 day</button><button data-a="mood">Next mood</button><button data-a="forget">Forget said lines</button><button data-a="refresh">Refresh</button></div>`;
  h += `<h3>Next picks</h3><table>
    <tr><td>main</td><td>${x.next.main ? `<b>${esc(x.next.main.line.id)}</b> <span class="dim">(${x.next.main.group})</span> ${esc(short(x.next.main.line.say ?? '(scene)'))}` : '<span class="dim">nothing</span>'}</td></tr>
    <tr><td>greet</td><td>${x.next.greet ? `<b>${esc(x.next.greet.line.id)}</b> ${esc(short(x.next.greet.line.say))}` : '<span class="dim">none (skipped)</span>'}</td></tr>
    <tr><td>bark</td><td>${x.next.bark ? `<b>${esc(x.next.bark.line.id)}</b> ${esc(short(x.next.bark.line.say))}` : '<span class="dim">none</span>'}</td></tr></table>`;
  h += `<h3>Beats</h3>`;
  h += x.groups.beats.length ? '<table>' + x.groups.beats.map((b) => `<tr><td class="${b.state === 'open' ? 'ok' : 'dim'}">${b.state}</td><td><b>${esc(b.id)}</b>
    ${b.window ? `<span class="dim">days ${val(b.window.open)}–${b.window.close === Infinity ? '∞' : val(b.window.close)}</span>` : '<span class="dim">gated</span>'}
    <br><button data-a="beat_open" data-b="${esc(b.id)}">open</button><button data-a="beat_close" data-b="${esc(b.id)}">close</button><button data-a="beat_reset" data-b="${esc(b.id)}">reset</button></td></tr>`).join('') + '</table>' : '<div class="dim">none</div>';
  const knows = Object.entries(f._known || {});
  h += `<h3>Knows about</h3>` + (knows.length ? knows.map(([ty, k]) => `<div>${esc(ty)}: <b>${k.how}</b> <span class="dim">(${k.entry.id}, day ${k.entry.day}, size ${k.entry.size})</span></div>`).join('') : '<div class="dim">nothing recent</div>');
  for (const [g, rows] of Object.entries(x.groups)) {
    if (g === 'beats') continue;
    h += `<h3>${esc(g)} <span class="dim">(${rows.length})</span></h3>` + lineRows(rows, g === 'greet' ? picked.greet : g === 'barks' ? picked.bark : picked.main);
  }
  const facts = Object.entries(f).sort(([a], [b]) => a.localeCompare(b));
  h += `<details><summary>All facts (${facts.length})</summary><table>${facts.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(val(v))}</td></tr>`).join('')}</table></details>`;
  h += `<details><summary>Memory log (${talkSave().log.length})</summary>${talkSave().log.slice(-15).reverse().map((e) => `<div>${e.id} day ${e.day} <b>${esc(e.type)}</b> size ${e.size} ${esc(JSON.stringify(e.data))} <span class="dim">seen by ${esc(e.seenBy.join(', ') || 'nobody')}</span></div>`).join('')}</details>`;
  root.innerHTML = h;
}

function act(a, beat) {
  const t = talkSave();
  if (a === 'day') G.game.newDay();
  else if (a === 'mood') t.mood[target] = MOODS[(MOODS.indexOf(t.mood[target] || 'fine') + 1) % MOODS.length]; // step through the four
  else if (a === 'forget') { for (const k of Object.keys(t.said)) if (k.startsWith(target + '_')) delete t.said[k]; }
  else if (a.startsWith('beat_')) {
    const b = (t.beats[target] ||= {});
    if (a === 'beat_open') b[beat] = 'open'; else if (a === 'beat_close') b[beat] = 'missed'; else delete b[beat];
  }
  render();
}

export function install() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'F8' || !G.started) return;
    e.preventDefault();
    if (root) { root.remove(); root = null; return; }
    target = nearestId();
    root = document.createElement('div'); root.className = 'tdbg';
    root.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) act(b.dataset.a, b.dataset.b); });
    document.body.appendChild(root); render();
  });
}
