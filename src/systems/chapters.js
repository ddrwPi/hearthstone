// Chapters: the story clock (CHAPTER2_PLAN.md §4). A chapter opens on the first morning that the chapter before
// it is finished and its own first day has come, so a slow player is never failed and a fast one gets time to
// live. Opening one sets `chN_started` (which the talk system and its spoiler gates read) and notes the day in
// save.chapters[N]. Quests can then start by the day, counted from that morning (`opens` on a quest).
//
// Everything owed is worked out from the save, never held in memory: the game is saved while the screen is
// still dark on a new morning, so whatever was about to be said must survive a reload.
import { G, Events } from '../core/state.js';
import { CHAPTERS, QUESTS, SCENES } from '../data/story.js';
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
      if (s.flags[`ch${n}_started`] || !s.flags[c.after] || today < c.day) continue;
      book()[n] = { day: today, told: false };
      s.flags[`ch${n}_started`] = true; Events.emit('flag', { id: `ch${n}_started` });
      break;
    }
  },

  // Quests whose day has come: `opens: { ch, days?, weekday?, after?, gap? }`. `days` is counted from the morning
  // the chapter opened; `weekday` waits for that day of the week; `after` waits for another quest to be finished,
  // and `gap` for that many mornings after it was.
  due() {
    const today = G.save.time.day, out = [];
    for (const [id, q] of Object.entries(QUESTS)) {
      const o = q.opens; if (!o || Quests.active(id) || Quests.done(id)) continue;
      const from = this.day(o.ch); if (from == null || today < from + (o.days || 0)) continue;
      if (o.weekday && Time.weekday() !== o.weekday) continue;
      if (o.after && !Quests.done(o.after)) continue;
      if (o.gap && today < (talkSave().flagDay['q:' + o.after] ?? today) + o.gap) continue;
      out.push(id);
    }
    return out;
  },

  // What the story owes you now: the opening of a chapter you have not been shown, and any quest that is due.
  // `lines` are for the dialogue window; call `then` when they have been read (or at once if there are none).
  wake() {
    const owed = Object.entries(book()).filter(([n, b]) => !b.told && CHAPTERS[n]), lines = [];
    const scene = (key) => { const sc = SCENES[key]; if (sc) lines.push(...(typeof sc === 'function' ? sc(G.save) : sc)); };
    for (const [n] of owed) scene(CHAPTERS[n].scene);
    const due = this.due(); for (const id of due) if (QUESTS[id].wake) scene(QUESTS[id].wake); // what that morning brings
    lines.push(...(G.story?.morning?.() || [])); // what the story has to report today (systems/story2.js)
    const then = () => {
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
    const w = this.wake(); if (!w.lines.length) return w.then();
    G.ui?.dialogue ? G.ui.dialogue.play(w.lines, w.then) : w.then();
  },
};
