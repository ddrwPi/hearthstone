// The day and the week on one card (HOOK_PLAN.md §7.2 and §7.3; step 5). `Day.today()` gathers what this morning
// holds, each as { head, lines }: the story's next step, who is looking for you, your beds, the town's custom, the
// board, and what is coming with its day. `Day.calendar(n)` lists the next n days with whatever is dated on them.
// Nothing is saved: it is all read from the save as it stands.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { Quests } from './quests.js';
import { Chapters } from './chapters.js';
import { Rank } from './rank.js';
import { Seek } from './seek.js';
import { Supper } from './supper.js';
import { Post } from './post.js';
import { Story1 } from './story1.js';
import { NPCS, VILLAGERS, villagerId } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { QUESTS } from '../data/story.js';
import { FESTIVALS, dateOf, dayCountOf } from '../data/calendar.js';
import { STIPEND_DAY } from '../data/rank.js';
import { WEEKDAY_CUSTOMS, BIRTHDAYS, FESTIVAL_STATE, DAY_TEXT as T } from '../data/day.js';

const WEEK = ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'];
const wd = (day) => WEEK[(day - 1) % 7];
const first = (id) => NPCS[id]?.name.split(' ').filter((w) => w !== 'Old')[0] || id;
const inDays = (n) => (n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);
const met = (id) => !!G.save.bonds?.[id]?.met;

export const Day = {
  // Everything dated on a day count: [{ text, kind }].
  on(day) {
    const s = G.save, d = dateOf(day), out = [], held = (id) => { const st = FESTIVALS[id].state; return st === 'kept' || st === 'quiet' || s.festivals?.[id]; };
    for (const [id, f] of Object.entries(FESTIVALS)) if (f.season === d.season && f.day === d.day) out.push({ kind: 'festival', text: held(id) ? f.name : `${f.name} (${FESTIVAL_STATE[f.state]})`, held: !!held(id) });
    for (const [id, [season, n]] of Object.entries(BIRTHDAYS)) if (season === d.season && n === d.day && met(id)) out.push({ kind: 'birthday', text: `${first(id)}'s birthday` });
    if (Rank.registered() && wd(day) === STIPEND_DAY) out.push({ kind: 'stipend', text: Rank.earned() || day > G.save.time.day + Rank.daysToStipend() ? `Stipend: ${Rank.rate()} gold` : `Stipend: ${Rank.rate()} gold if you clear a contract first` });
    if (wd(day) === 'Gale') out.push({ kind: 'post', text: 'The post wagon' });
    const up = Chapters.upcoming(); if (up && up.day != null && Math.max(up.day, s.time.day + 1) === day) out.push({ kind: 'story', text: up.text });
    if (Quests.active('q_home') && s.home.level === 0 && s.ch1?.stacked != null && day === Math.max(s.ch1.stacked + 1, s.time.day)) out.push({ kind: 'story', text: 'The roof-raising' });
    if (Quests.active('q_rift') && Quests.allDone('q_rift') && Story1.hearingDay() != null && day === Math.max(Story1.hearingDay(), s.time.day)) out.push({ kind: 'story', text: 'Your hearing at the Bureau' });
    return out;
  },
  // The next dated things, soonest first: [{ day, text }].
  coming(n = 4, span = 30) {
    const out = [], today = G.save.time.day;
    for (let d = today; d <= today + span && out.length < n; d++) for (const e of this.on(d)) if (out.length < n && !(e.kind === 'festival' && !e.held)) out.push({ day: d, text: e.text });
    return out;
  },
  beds() {
    const h = G.save.home; let ripe = 0, dry = 0, empty = 0;
    for (const b of h.beds || []) {
      if (!b.crop) { empty++; continue; }
      const seed = Object.values(ITEMS).find((it) => it.type === 'seed' && it.crop === b.crop), need = seed?.days || 3;
      if (b.days >= need) ripe++; else if (!b.watered) dry++;
    }
    return { ripe, dry, empty, n: (h.beds || []).length };
  },
  today() {
    const s = G.save, day = s.time.day, out = [];
    // The story: what is in hand, or what it waits for
    const main = Object.keys(s.quests.active).filter((id) => QUESTS[id].kind === 'main');
    const story = [];
    for (const id of main) { const def = QUESTS[id], a = s.quests.active[id]; const k = def.objectives.findIndex((o, i) => !a.done[i] && Quests.live(id, i)); const note = def.turnIn && a.done.every(Boolean) ? (Quests.reportNote(id) || `Report to ${first(def.turnIn.npc)}`) : k >= 0 ? def.objectives[k].text : null; if (note) story.push(`${def.title}: ${note}`); }
    if (story.length) out.push({ head: T.story, lines: story });
    // Who is looking for you
    const people = [], seek = Seek.who(), sid = G.save.seek?.id, seeker = seek && seek === sid ? (VILLAGERS.find((v) => villagerId(v) === sid)?.name || seek) : seek; // someone without hearts has their name in the villagers' list
    if (seeker) people.push(`${seeker} is looking for you`);
    for (const [id, def] of Object.entries(QUESTS)) if (def.giver && def.kind !== 'favour' && Quests.offerable(id) && met(def.giver)) people.push(`${first(def.giver)} has something to ask`);
    for (const b of (s.bounty?.list || [])) if (b.taken && !b.claimed && !b.failed && b.to) people.push(`${first(b.to)} is waiting on a delivery`);
    const guests = Supper.peek?.()?.guests || []; if (guests.length && !Supper.peek().served) people.push(`Supper at six: ${guests.map(first).join(', ')}`);
    const letters = Post.unread(); if (letters) people.push(`${letters} unread ${letters > 1 ? 'letters' : 'letter'} in your letterbox`);
    if (people.length) out.push({ head: T.people, lines: [...new Set(people)] });
    // Your beds
    const b = this.beds(), beds = [];
    if (b.ripe) beds.push(`${b.ripe} ${b.ripe > 1 ? 'beds are' : 'bed is'} ready to harvest`);
    if (b.dry) beds.push(`${b.dry} ${b.dry > 1 ? 'beds want' : 'bed wants'} water`);
    if (b.n && b.empty) beds.push(`${b.empty} ${b.empty > 1 ? 'beds are' : 'bed is'} empty`);
    if (beds.length) out.push({ head: T.ripe, lines: beds });
    // In town today
    const custom = [...(WEEKDAY_CUSTOMS[Time.weekday()] || []), ...this.on(day).filter((e) => e.kind === 'festival' || e.kind === 'birthday').map((e) => e.text)];
    if (custom.length) out.push({ head: T.custom, lines: custom });
    // On the board
    Quests.refreshBounties();
    const mine = s.bounty.list.filter((x) => Quests.bountyOpen(x) && !x.claimed && !x.failed), open = mine.find((x) => x.open && !Quests.inColumn(x));
    if (Rank.registered() && mine.length) out.push({ head: T.contract, lines: [`${mine.length} ${mine.length > 1 ? 'contracts' : 'contract'} you may take`, ...(open ? [`Open this week, from the ${open.rank} column: ${open.text}`] : [])] });
    // Coming
    const coming = this.coming(4).filter((e) => e.day > day);
    if (coming.length) out.push({ head: T.dated, lines: coming.map((e) => `${wd(e.day)}-day, ${inDays(e.day - day)}: ${e.text}`) });
    return out;
  },
  // The next `n` days, each with what falls on it.
  calendar(n = 28) {
    const today = G.save.time.day, out = [];
    for (let d = today; d < today + n; d++) { const t = dateOf(d); out.push({ day: d, label: `${wd(d)} · ${t.season} ${t.day}`, today: d === today, items: this.on(d) }); }
    return out;
  },
  nextFestival() { const t = dateOf(G.save.time.day); let best = null; for (const f of Object.values(FESTIVALS)) { let d = dayCountOf(t.year, f.season, f.day); if (d < G.save.time.day) d = dayCountOf(t.year + 1, f.season, f.day); if (!best || d < best.day) best = { day: d, name: f.name }; } return best; },
};
