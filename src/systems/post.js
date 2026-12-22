// The post (WORLD_PLAN.md §6, "Favours and letters"; step 4e). The wagon brings letters on Gale-day, from nine in the
// morning, to the letterbox on the homestead lane: the letters in data/post.js whose `when`
// holds, each once, and a note for every favour whose giver came looking for you and missed you (systems/seek.js),
// so nothing is only ever heard the warm way. The box's little flag is up while something is unread.
//
// Saved as save.post, made on first use: { box: [{ id, kind, day, read }], sent: { id: day }, pending: [{ kind, id }], last }.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Time } from './time.js';
import { Quests } from './quests.js';
import { LETTERS } from '../data/post.js';
import { QUESTS } from '../data/story.js';
import { NPCS, VILLAGERS, villagerId } from '../data/npcs.js';
import { Story1 } from './story1.js';

const COACH_DAY = 'Gale', COACH_HOUR = 9, KEEP = 12; // KEEP: read letters kept to read again
const BY_ID = Object.fromEntries(LETTERS.map((l) => [l.id, l]));
const nameOf = (id) => NPCS[id]?.name || VILLAGERS.find((v) => villagerId(v) === id)?.name || id;

function post() {
  const p = (G.save.post ||= {});
  p.box ||= []; p.sent ||= {}; p.pending ||= [];
  return p;
}

export const Post = {
  // Somebody wants you to have this next Gale-day (a favour you missed hearing in person).
  leave(item) { const p = post(); if (!p.pending.some((x) => x.kind === item.kind && x.id === item.id) && !p.box.some((x) => x.id === item.id && !x.read)) p.pending.push(item); },
  unread() { return G.save?.post ? post().box.filter((l) => !l.read).length : 0; },

  // Gale-day, once the wagon is in: into the box with it all.
  update() {
    if (!G.save?.time || !G.started) return;
    const p = post(), day = G.save.time.day;
    if (Time.weekday() === COACH_DAY && Time.hour() >= COACH_HOUR && p.last !== day) this.deliver(p, day);
    if (G.letterboxFlag) G.letterboxFlag.visible = this.unread() > 0; // the box's flag (world/props.js)
  },
  deliver(p, day) {
    p.last = day; let n = 0;
    for (const it of p.pending.splice(0)) if (it.kind !== 'favour' || Quests.offerable(it.id)) { p.box.push({ ...it, day, read: false }); n++; }
    for (const l of LETTERS) if (!p.sent[l.id] && l.when(G.save)) { p.sent[l.id] = day; p.box.push({ id: l.id, kind: 'letter', day, read: false }); n++; }
    const old = p.box.filter((l) => l.read); if (old.length > KEEP) p.box.splice(0, p.box.length, ...p.box.filter((l) => !l.read || old.indexOf(l) >= old.length - KEEP));
    if (n && (G.world?.id === 'town' || G.world?.id === 'homestead')) { Events.emit('toast', { text: n > 1 ? `${n} letters in your letterbox` : 'A letter in your letterbox', kind: 'quest' }); Audio.sfx('pickup'); }
  },

  // The lines a letter reads as, and for a favour the choice to take it on.
  read(l) {
    if (l.kind === 'favour') {
      const q = QUESTS[l.id], who = nameOf(q.giver);
      const out = [['narrator', `A note from ${who}, left when you weren't about. A favour, if you've the time.`], ['narrator', q.desc]];
      if (Quests.offerable(l.id)) out.push({ choice: [{ label: 'Take it on', fx: () => Quests.start(l.id) }, { label: 'Not now' }] });
      else out.push(['narrator', Quests.active(l.id) ? 'You are already seeing to it.' : 'It has been seen to.']);
      return out;
    }
    const def = BY_ID[l.id]; if (!def) return [];
    return [['narrator', `From ${def.from}: ${def.title}.`], ...def.lines.map((t) => ['narrator', t])];
  },
  title(l) { return l.kind === 'favour' ? `${nameOf(QUESTS[l.id]?.giver)}: a favour` : `${BY_ID[l.id]?.from}: ${BY_ID[l.id]?.title}`; },

  // The letterbox: what has come, in order; or the old letters to read again; or nothing.
  open() {
    const p = post(), ui = G.ui, fresh = p.box.filter((l) => !l.read);
    if (fresh.length) {
      const lines = [];
      for (const l of fresh) { l.read = true; lines.push(...this.read(l)); }
      Audio.sfx('ui_ok'); return ui.dialogue.play(lines);
    }
    const east = Story1.eastChoice(); if (east) return ui.dialogue.play(east); // Gale-day: a packet for the Ash Quarter (systems/story1.js)
    const old = p.box.filter((l) => l.read).slice(-6).reverse();
    const empty = ['narrator', `The letterbox is empty. The wagon brings the post on ${COACH_DAY}-day.`];
    if (!old.length) return ui.dialogue.play([empty]);
    return ui.dialogue.play([empty, { choice: [...old.map((l) => ({ label: `Read again: ${this.title(l)}`, then: this.read(l).filter((x) => Array.isArray(x)) })), { label: 'Close' }] }]);
  },
};
