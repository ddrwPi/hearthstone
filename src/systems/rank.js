// Rank you can see and feel (HOOK_PLAN.md §3, step 1).
//
// - Petitions: the page of proofs for each rank (data/rank.js). A proof is looked at about once a second; the day
//   it is first met it is filed for good and pays its gold and Deeds. A petition for a rank you
//   already hold counts as filed and pays nothing. When the petition for the next rank is complete the one after
//   it opens early; the letter itself still waits for its hearing (Chapter 1's report for E, the crystal after).
// - The stipend: paid into your purse each Star-day morning, a fixed sum for your rank, if you cleared a contract
//   that week. Nothing piles up and nothing is collected.
// - What F is not licensed for: selling chaos shards (shops and the Shipping Bin ask `maySell`), the board's
//   higher columns (`holds`), and the wood, where the Bureau's notice is read out and nothing else stops you.
// - The roll: when your letter passes someone's, they say so once when they next see you.
//
// Saved as save.rankbook, made on first use:
//   { filed: { 'E.roof': day }, tally: { harvest, cook, supper2 }, week: contracts cleared since Star-day, wood: day,
//     pass: [ids waiting to speak], passed: { id: day } }.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Time } from './time.js';
import { Quests } from './quests.js';
import { Voices } from './voices.js';
import { RANKS, addPower } from './stats.js';
import { ROLL } from '../data/team.js';
import { CH1 } from '../data/ch1.js';
import { PETITIONS, STIPEND, STIPEND_DAY, STIPEND_NEEDS, LICENSED_GOODS, RANK_TEXT, PASSED } from '../data/rank.js';

const idx = (r) => RANKS.indexOf(r);
function book() {
  const b = (G.save.rankbook ||= {});
  b.filed ||= {}; b.tally ||= {}; b.week ||= 0; b.pass ||= []; b.passed ||= {};
  if (b.stipend) { if (b.stipend.due) G.save.gold += b.stipend.due; delete b.stipend; } // pay that was waiting at the counter under the old rule
  return b;
}

export const Rank = {
  tick: 0,

  init() {
    Events.on('harvest', () => { if (G.save) book().tally.harvest = (book().tally.harvest || 0) + 1; });
    Events.on('cook', () => { if (G.save) book().tally.cook = (book().tally.cook || 0) + 1; });
    Events.on('supper', (d) => { if (G.save && (d?.guests?.length || 0) >= 2) book().tally.supper2 = true; });
    Events.on('newday', () => { if (G.save) this.newDay(); });
    Events.on('contract', (d) => { if (!G.save) return; const b = book(); b.week++; if (d?.rank) b.tally['col_' + d.rank] = (b.tally['col_' + d.rank] || 0) + 1; }); // a contract cleared (systems/errands.js): this week's stipend is earned
    Events.on('rank', () => { if (G.save) this.onRank(); });
    // Chapter 1's report is the hearing for E: Mira will not hold it with lines of the petition blank.
    // It is held the morning after the rift is closed, in front of whoever turns up (HOOK_PLAN.md §11).
    const early = () => { const d = G.save.ch1?.riftDay; return d != null && G.save.time.day <= d; };
    Quests.gate('q_rift', {
      ready: () => this.complete('E') && !early(),
      step: () => {
        const proofs = this.proofs('E'), next = proofs.find((p) => !p.met);
        if (!next) return { text: early() ? CH1.hearingNote : CH1.hearingReady };
        return { text: next.text, checklist: this.checklist('E', proofs) };
      },
      wait: () => {
        const missing = this.proofs('E').filter((p) => !p.met);
        return missing.length ? RANK_TEXT.hearingWaits(missing) : CH1.hearingWaits;
      },
    });
  },

  // ---- Standing
  index(r = G.save.rank) { return idx(r); },
  holds(r) { return idx(G.save.rank) >= idx(r); },
  // May this be sold at your rank? Asked by every shop and the Shipping Bin.
  maySell(id) { const need = LICENSED_GOODS[id]; return !need || this.holds(need); },

  // ---- Petitions
  // The proofs of the petition for `rank`, each with how far along it is. A proof once filed stays filed, and the
  // petition for a rank you hold is filed whole.
  proofs(rank) {
    const def = PETITIONS[rank]; if (!def) return [];
    const s = G.save, b = book(), granted = this.holds(rank);
    return def.proofs.map((p) => {
      const [have, need] = p.test(s, b.tally), filed = granted || b.filed[`${rank}.${p.id}`] != null;
      return { ...p, have: filed ? need : Math.min(have, need), need, met: filed || have >= need, filed };
    });
  },
  count(rank, ps = this.proofs(rank)) { return [ps.filter((p) => p.met).length, ps.length]; },
  checklist(rank, ps = this.proofs(rank)) { return ps.length ? `Rank ${rank} checklist (${this.count(rank, ps).join('/')})` : ''; },
  complete(rank) { const ps = this.proofs(rank); return ps.length > 0 && ps.every((p) => p.met); },
  // The petitions on the page: the one for your next rank, and the ones after it for as long as each before is complete.
  open() {
    const out = [];
    for (let i = idx(G.save.rank) + 1; i < RANKS.length; i++) {
      const r = RANKS[i]; if (!PETITIONS[r]) break;
      out.push(r); if (!this.complete(r)) break;
    }
    return out;
  },
  // The rank after the last petition written, if every petition up to it is complete: nothing more to show yet.
  unwritten() { const o = this.open(), last = o[o.length - 1]; const next = RANKS[idx(last ?? G.save.rank) + 1]; return next && !PETITIONS[next] && (!last || this.complete(last)) ? next : null; },

  // File whatever has newly been met. `quiet` files without paying or saying anything (never used for a rank not held).
  check() {
    const b = book(), day = G.save.time.day;
    for (const rank of this.open()) {
      const def = PETITIONS[rank], fresh = [];
      for (const p of def.proofs) {
        const key = `${rank}.${p.id}`; if (b.filed[key] != null) continue;
        const [have, need] = p.test(G.save, b.tally); if (have < need) continue;
        b.filed[key] = day; if (!p.mark) fresh.push(p);
      }
      if (!fresh.length) continue;
      const gold = def.gold * fresh.length; G.save.gold += gold; Events.emit('gold', gold);
      addPower(def.power * fresh.length); Audio.sfx('system');
      Events.emit('system', fresh.length === 1 ? RANK_TEXT.proof(rank, fresh[0].title, gold) : RANK_TEXT.proofs(rank, fresh.length, gold));
      if (this.complete(rank)) Events.emit('toast', { text: RANK_TEXT.complete(rank), kind: 'quest' });
      Events.emit('quests'); // the tracker may be waiting on a petition
    }
  },

  // ---- Stipend
  rate() { return STIPEND[G.save.rank] || 0; },
  registered() { return Quests.done('q_register'); },
  earned() { return (G.save.rankbook?.week || 0) >= STIPEND_NEEDS; },
  daysToStipend() { for (let d = 0; d < 7; d++) if (['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'][(G.save.time.day - 1 + d) % 7] === STIPEND_DAY) return d; return 0; },
  // Star-day morning: paid if a contract was cleared since the last one, and the week starts again.
  newDay() {
    if (!this.registered() || Time.weekday() !== STIPEND_DAY) return;
    const b = book(), g = this.rate(), paid = b.week >= STIPEND_NEEDS;
    if (paid) { G.save.gold += g; Events.emit('stats'); }
    b.week = 0; b.tell = paid ? RANK_TEXT.stipendPaid(g, G.save.rank) : RANK_TEXT.stipendNone;
  },

  // ---- The roll
  // Your letter moved: whoever it passed has something to say when they next see you.
  onRank() {
    const b = book(), mine = idx(G.save.rank);
    for (const r of ROLL) if (PASSED[r.id] && idx(r.rank) < mine && !b.passed[r.id] && !b.pass.includes(r.id)) b.pass.push(r.id);
  },
  // Where your name stands among those shown: [place from the top, how many names].
  place(names) { const you = names.findIndex((n) => n.kind === 'you'); return [you + 1, names.length]; },

  update(dt) {
    if (!G.started || !G.save || !G.world || !G.player) return;
    this.tick -= dt; if (this.tick > 0) return; this.tick = 1;
    if (G.cutscene || G.ui?.dialogue?.active || G.game?.transitioning) return;
    const s = G.save, b = book();
    if (this.registered()) this.check();
    if (b.tell) { Events.emit('system', b.tell); if (b.tell !== RANK_TEXT.stipendNone) Audio.sfx('coin'); b.tell = null; } // said once the morning has had its say
    // The notice at the tree line
    if (!this.holds('E') && G.world.id === 'forest' && b.wood !== s.time.day) {
      const first = b.wood == null; b.wood = s.time.day;
      if (first) Events.emit('system', RANK_TEXT.woodFirst); else Events.emit('toast', { text: RANK_TEXT.woodAgain, kind: 'warn' });
    }
    // Someone you have passed on the roll
    if (b.pass.length) {
      const p = G.player.pos;
      for (const e of G.entities) {
        if (e.kind !== 'npc' || !b.pass.includes(e.id) || !e.visibleNow || e.talking || e.staged) continue;
        if (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) > 6) continue;
        b.pass.splice(b.pass.indexOf(e.id), 1); b.passed[e.id] = s.time.day;
        e.lookT = 2; Voices.sayText(e, PASSED[e.id]); break;
      }
    }
  },
};
