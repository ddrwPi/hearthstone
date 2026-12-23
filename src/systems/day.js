// The day and the week on one card (HOOK_PLAN.md §7.2 and §7.3; step 5). `Day.today()` gathers what this morning
// holds, as a few { key, text } lines: the story's next step, who is looking for you, your beds, the town's custom,
// the board, and the next dated thing. `Day.today(true)` is every line. `Day.calendar(n)` lists the next n days with whatever is dated on them.
// Nothing is saved: it is all read from the save as it stands.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { npcLocation } from './questguide.js';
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
import { WEEKDAY_CUSTOMS, BIRTHDAYS, FESTIVAL_STATE, DAY_BRIEF } from '../data/day.js';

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
    if (Quests.allDone('q_rift') && Story1.hearingDay() != null && day === Math.max(Story1.hearingDay(), s.time.day) && Rank.complete('E')) out.push({ kind: 'story', text: 'Your hearing at the Bureau' });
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
  // What this morning holds, as lines of { key, text } in reading order. The card you wake to is short: one line a
  // kind (two for people), `DAY_BRIEF` lines at most, the least pressing dropped first. `all` gives every line, as
  // the card's More button shows them. Returns { lines, more }: `more` is how many lines the short card left out.
  today(all = false) {
    const s = G.save, day = s.time.day;
    // The story: what is in hand, or what it waits for
    const main = Quests.storyOrder();
    const story = [];
    for (const id of main) {
      const step = Quests.steps(id)[0];
      if (!step) continue;
      const note = step.checklist ? Quests.reportNote(id) : step.text;
      story.push([QUESTS[id].title, note, npcLocation(step.npc, id)].filter(Boolean).join(' · '));
    }
    const up = Chapters.upcoming();
    if (!story.length && up && !up.rests) story.push(Chapters.nextNote(up));
    // Who is looking for you
    let people = []; const seek = Seek.who(), sid = G.save.seek?.id, seeker = seek && seek === sid ? (VILLAGERS.find((v) => villagerId(v) === sid)?.name || seek) : seek; // someone without hearts has their name in the villagers' list
    if (seeker) people.push(`${seeker} is looking for you`);
    for (const [id, def] of Object.entries(QUESTS)) if (def.giver && def.kind !== 'favour' && Quests.offerable(id) && met(def.giver)) people.push([`${first(def.giver)} has something to ask`, npcLocation(def.giver)].filter(Boolean).join(' · '));
    for (const b of (s.bounty?.list || [])) if (b.taken && !b.claimed && !b.failed && b.to) people.push([`${first(b.to)} is waiting on a delivery`, npcLocation(b.to)].filter(Boolean).join(' · '));
    const guests = Supper.peek?.()?.guests || []; if (guests.length && !Supper.peek().served) people.push(`Supper at six: ${guests.map(first).join(', ')}`);
    const letters = Post.unread(); if (letters) people.push(`${letters} unread ${letters > 1 ? 'letters' : 'letter'} in your letterbox`);
    people = [...new Set(people)];
    // Your beds
    const b = this.beds(), beds = [];
    if (b.ripe) beds.push(`${b.ripe} ${b.ripe > 1 ? 'beds are' : 'bed is'} ready to harvest`);
    if (b.dry) beds.push(`${b.dry} ${b.dry > 1 ? 'beds want' : 'bed wants'} water`);
    if (b.n && b.empty) beds.push(`${b.empty} ${b.empty > 1 ? 'beds are' : 'bed is'} empty`);
    // In town today: what falls on this date, and what the weekday always brings
    const dated = this.on(day).filter((e) => e.kind === 'festival' || e.kind === 'birthday').map((e) => e.text), customs = WEEKDAY_CUSTOMS[Time.weekday()] || [];
    // On the board
    Quests.refreshBounties();
    const mine = Rank.registered() ? s.bounty.list.filter((x) => Quests.bountyOpen(x) && !x.taken && !x.claimed && !x.failed && !G.errands?.contract(x).expired) : [], open = mine.find((x) => x.open && !Quests.inColumn(x));
    const count = `${mine.length} ${mine.length > 1 ? 'contracts' : 'contract'} you may take`, upset = open && `Open this week, from the ${open.rank} column: ${open.text}`;
    // Coming
    const coming = this.coming(4).filter((e) => e.day > day && (main.length || e.text !== up?.text)).map((e) => `${wd(e.day)}-day, ${inDays(e.day - day)}: ${e.text}`);

    const full = [['story', story], ['people', people], ['ripe', beds], ['custom', [...customs, ...dated]], ['contract', mine.length ? [count, ...(upset ? [upset] : [])] : []], ['dated', coming]].flatMap(([key, texts]) => texts.map((text) => ({ key, text })));
    if (all) return { lines: full, more: 0 };
    // The short card. Each candidate is [how soon it is dropped, place on the card, key, text].
    const want = b.ripe || b.dry, growing = [b.ripe && `${b.ripe} ready to harvest`, b.dry && `${b.dry} ${b.dry > 1 ? 'want' : 'wants'} water`].filter(Boolean).join(' · ');
    const pick = [
      story[0] && [0, 0, 'story', story[0]],
      people[0] && [1, 1, 'people', people[0]],
      dated.length && [2, 4, 'custom', dated.join(' · ')],
      want && [3, 3, 'ripe', growing],
      coming[0] && [4, 6, 'dated', coming[0]], // never a morning without a dated thing (HOOK_PLAN.md, "How we will know it worked")
      people[1] && [5, 2, 'people', people.length > 2 ? `${people[1]}, and ${people.length - 2} more` : people[1]],
      !dated.length && customs.length && [6, 4, 'custom', customs.join(' · ')],
      mine.length && [7, 5, 'contract', upset || count],
      !want && beds.length && [8, 3, 'ripe', beds[0]],
    ].filter(Boolean).sort((x, y) => x[0] - y[0]).slice(0, DAY_BRIEF).sort((x, y) => x[1] - y[1]);
    return { lines: pick.map(([, , key, text]) => ({ key, text })), more: Math.max(0, full.length - pick.length) };
  },
  // The next `n` days, each with what falls on it.
  calendar(n = 28) {
    const today = G.save.time.day, out = [];
    for (let d = today; d < today + n; d++) { const t = dateOf(d); out.push({ day: d, label: `${wd(d)} · ${t.season} ${t.day}`, today: d === today, items: this.on(d) }); }
    return out;
  },
  nextFestival() { const t = dateOf(G.save.time.day); let best = null; for (const f of Object.values(FESTIVALS)) { let d = dayCountOf(t.year, f.season, f.day); if (d < G.save.time.day) d = dayCountOf(t.year + 1, f.season, f.day); if (!best || d < best.day) best = { day: d, name: f.name }; } return best; },
};
