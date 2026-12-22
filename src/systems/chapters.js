// Chapters: the story clock (CHAPTER2_PLAN.md §4). A chapter opens on the first morning that the chapter before
// it is finished and its own first day has come, so a slow player is never failed and a fast one gets time to
// live. Opening one sets `chN_started` (which the talk system and its spoiler gates read) and notes the day in
// save.chapters[N]. Quests can then start by the day, counted from that morning (`opens` on a quest).
//
// Everything owed is worked out from the save, never held in memory: the game is saved while the screen is
// still dark on a new morning, so whatever was about to be said must survive a reload.
import { G, Events } from '../core/state.js';
import { CHAPTERS, QUESTS, STORY_RESTS } from '../data/story.js';
import { sceneOf } from './score.js';
import { Quests } from './quests.js';
import { Time } from './time.js';
import { talkSave } from './memory.js';

const book = () => (G.save.chapters ||= {});

export const Chapters = {
  // The highest chapter begun. Chapter 1 begins with the game.
  current() { let ch = 1; for (const n of Object.keys(CHAPTERS)) if (G.save.flags?.[`ch${n}_started`]) ch = Math.max(ch, Number(n)); return ch; },
  // The day chapter `n` opened, or null.
  day(n) { return n === 1 ? 1 : book()[n]?.day ?? null; },

  // As a day begins: open the next chapter if it is due. One a morning.
  newDay() {
    const s = G.save, today = s.time.day;
    for (const [n, c] of Object.entries(CHAPTERS)) {
      if (s.flags[`ch${n}_started`] || !s.flags[c.after] || (c.day && today < c.day) || (c.ready && !c.ready(s))) continue; // by a deed, not a date (HOOK_PLAN.md §11)
      book()[n] = { day: today, told: false };
      s.flags[`ch${n}_started`] = true; Events.emit('flag', { id: `ch${n}_started` });
      break;
    }
  },

  // The first morning a quest may start, or null while what it waits for is not done. `opens: { ch, days?, after?,
  // gap? }`: `days` is counted from the morning the chapter opened; `after` waits for another quest (or several) to
  // be finished, and the quest then starts `gap` mornings later (one, if no gap is given). So a beat that follows
  // another is always a night away, never the same day, however the day is reached (a reload wakes nobody).
  opensOn(q) {
    const o = q.opens, from = this.day(o.ch); if (from == null) return null;
    let day = from + (o.days || 0);
    if (o.after) {
      const need = [].concat(o.after); if (!need.every((x) => Quests.done(x))) return null;
      const t = talkSave().flagDay, last = Math.max(...need.map((x) => t['q:' + x] ?? G.save.time.day));
      day = Math.max(day, last + (o.gap || 1));
    }
    return day;
  },
  // Quests whose morning has come. `weekday`, if given, also waits for that day of the week.
  due() {
    const today = G.save.time.day, out = [];
    for (const [id, q] of Object.entries(QUESTS)) {
      const o = q.opens; if (!o || Quests.active(id) || Quests.done(id)) continue;
      const day = this.opensOn(q); if (day == null || today < day) continue;
      if (o.weekday && Time.weekday() !== o.weekday) continue;
      out.push(id);
    }
    return out;
  },

  // The next dated thing the story has promised: a quest waiting for its morning, or the next chapter. For the
  // tracker: { day, text }, or null. `day` may be today or earlier, when it only waits for you to sleep.
  upcoming() {
    const s = G.save, out = [];
    for (const [id, q] of Object.entries(QUESTS)) {
      const o = q.opens; if (!o || !q.tease || Quests.active(id) || Quests.done(id)) continue;
      const day = this.opensOn(q); if (day == null) continue;
      out.push({ day, text: q.tease });
    }
    for (const [n, c] of Object.entries(CHAPTERS)) {
      if (s.flags[`ch${n}_started`] || !s.flags[c.after]) continue;
      if (c.ready && !c.ready(s)) out.push({ day: null, text: `Chapter ${n}: ${c.waits || 'not yet'}` }); // waits on a deed: no day to give
      else out.push({ day: c.day || 0, text: `Chapter ${n}` });
    }
    const next = out.sort((a, b) => (a.day ?? 1e9) - (b.day ?? 1e9))[0]; if (next) return next;
    return s.flags[STORY_RESTS.after] ? { day: null, text: STORY_RESTS.tracker, rests: true } : null; // the last chapter built is told: say so, where a promise would be
  },

  nextNote(up) {
    if (up.day == null) return up.text;
    if (up.day <= G.save.time.day + 1) return `Sleep until morning · ${up.text}`;
    const week = ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'];
    return `${week[(up.day - 1) % 7]}-day · ${up.text}`;
  },

  // What the story owes you now: the opening of a chapter you have not been shown, and any quest that is due.
  // `lines` are for the dialogue window; call `then` when they have been read (or at once if there are none).
  wake() {
    const owed = Object.entries(book()).filter(([n, b]) => !b.told && CHAPTERS[n]), lines = [];
    const scene = (key) => lines.push(...(sceneOf(key) || []));
    for (const [n] of owed) scene(CHAPTERS[n].scene);
    const due = this.due(); for (const id of due) if (QUESTS[id].wake) scene(QUESTS[id].wake); // what that morning brings
    lines.push(...(G.story?.morning?.() || [])); // what the story has to report today (systems/story2.js)
    const then = () => {
      G.story?.morningSaid?.(); // the morning's report has been read
      for (const [n, b] of owed) {
        b.told = true; const c = CHAPTERS[n];
        G.ui?.banner(`CHAPTER ${n}`, c.title);
        (c.start || []).forEach((id) => Quests.start(id));
      }
      due.forEach((id) => Quests.start(id));
    };
    return { lines, then };
  },
  // The same, played by itself: for a save loaded with something still owed.
  resume() {
    for (const id of G.save.quests.completed) for (const n of QUESTS[id]?.next || []) if (!Quests.active(n) && !Quests.done(n)) Quests.start(n); // shut during the closing scene that hands over
    const w = this.wake(); if (!w.lines.length) return w.then();
    G.ui?.dialogue ? G.ui.dialogue.play(w.lines, w.then) : w.then();
  },
};
