// The rank page (HOOK_PLAN.md §3, step 1): the two numbers, the petitions with their proofs, the stipend, and what
// your rank allows. Shown as the Rank tab of the menu and at the Bureau (the Registry Counter and the crystal).
import { G } from '../core/state.js';
import { Rank } from '../systems/rank.js';
import { Quests } from '../systems/quests.js';
import { hearthPower, RANKS, RANK_COLORS } from '../systems/stats.js';
import { PETITIONS, RULES, STIPEND_DAY } from '../data/rank.js';
import { el, esc, fmt, coin } from './dom.js';

export const rankLink = (label) => label ? `<button class="rank-link">View ${esc(label)}</button>` : '';

// Why the letter has not moved for a petition that is complete, or '' if nothing holds it.
export function hearingLine(rank) {
  const s = G.save;
  if (rank === 'E') return Quests.reportNote('q_rift');
  if (RANKS[RANKS.indexOf(s.rank) + 1] !== rank) return 'Complete, and filed ahead of its turn.';
  const waits = G.game.rankWaits();
  return waits ? `Complete. The hearing waits for the story (Chapter ${waits}).` : 'Go downstairs inside the Bureau and touch the Assay Crystal in the Mana Testing Chamber.';
}

export function rankPage(c) {
  const s = G.save, rank = s.rank, i = RANKS.indexOf(rank), next = RANKS[i + 1];
  // The two numbers
  const top = el('div', 'status-top');
  top.innerHTML = `<div class="rank-big" style="color:${RANK_COLORS[rank]}">${rank}</div>
    <div><div class="t2" style="color:var(--ink-dim)">ASSAY RANK · what the Bureau allows you</div>
    <div class="power" style="margin-top:6px"><small>HEARTH POWER</small>${fmt(hearthPower())}</div>
    <div class="t2" style="color:var(--ink-dim)">what you have built</div></div>`;
  c.appendChild(top);
  if (!Rank.registered()) { c.appendChild(el('div', 'sub', 'Talk to Mira on the Bureau terrace north of the plaza to register your Mark.')); return; }

  // Petitions
  const open = Rank.open();
  for (const r of open) {
    const def = PETITIONS[r], ps = Rank.proofs(r), [n] = Rank.count(r, ps);
    c.appendChild(el('div', 'section-t', `<span style="color:${RANK_COLORS[r]}">Rank ${r}</span> checklist · ${n} of ${ps.length} filed`));
    if (n === ps.length) c.appendChild(el('div', 'statl', esc(hearingLine(r))));
    else c.appendChild(el('div', 'sub hint', esc(def.intro)));
    // Keep the same order as the tracker within each group. Already filed proofs go last.
    for (const p of ps.sort((a, b) => a.met - b.met)) {
      const prog = p.met ? '<span class="req ok">✓ Filed</span>' : `<span class="req no">Still needed${p.need > 1 ? ` · ${p.have}/${p.need} done` : ''}</span>`;
      const [title, detail] = !p.met && p.hint ? [p.text, p.hint] : [p.title, p.text];
      const pays = p.mark || p.met ? '' : `<div class="facts"><span class="fact gold">${coin(def.gold)}</span><span class="fact good">+${def.power} Hearth Power</span></div>`;
      c.appendChild(el('div', 'row' + (p.met ? ' dimrow' : ''), `<div class="ic" style="font:700 18px/32px serif;text-align:center;color:${p.met ? '#9ae09a' : 'var(--gold)'}">${p.met ? '◆' : '◇'}</div><div class="main"><div class="t1">${esc(title)} ${prog}</div><div class="t2">${esc(detail)}</div>${pays}</div>`));
    }
  }
  const last = open[open.length - 1], after = RANKS[RANKS.indexOf(last ?? rank) + 1];
  if (after && !PETITIONS[after] && (!last || Rank.complete(last))) c.appendChild(el('div', 'sub', `The petition for Rank ${after} has not been drawn up yet.`));
  if (!next) c.appendChild(el('div', 'sub', 'You stand at the summit of the ranks. There is nothing left to petition for.'));

  // Stipend
  const days = Rank.daysToStipend(), earned = Rank.earned();
  c.appendChild(el('div', 'section-t', 'Stipend'));
  c.appendChild(el('div', 'row', `<div class="main"><div class="t1">${fmt(Rank.rate())} gold each ${STIPEND_DAY}-day</div>
    <div class="t2">Paid in a week you clear at least one contract. This week: <span class="req ${earned ? 'ok' : 'no'}">${earned ? '✓ earned' : 'no contract cleared yet'}</span> ${STIPEND_DAY}-day is ${days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`}.</div></div>`));

  // What the rank allows
  c.appendChild(el('div', 'section-t', `What Rank ${rank} allows`));
  for (const rule of RULES) {
    const lift = rule.lifts.find((r) => RANKS.indexOf(r) > i);
    c.appendChild(el('div', 'row', `<div class="main"><div class="t1">${esc(rule.name)}</div><div class="t2">${esc(rule.at(i))}${lift ? ` <span style="color:${RANK_COLORS[lift]}">At Rank ${lift}: ${esc(rule.at(RANKS.indexOf(lift)))}</span>` : ''}</div></div>`));
  }
}
