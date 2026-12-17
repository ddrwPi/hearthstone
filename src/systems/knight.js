// The Ember Knight's Name (story/side_stories.md; WORLD_PLAN.md §10, step 3): Hollis's story, from his 7-heart
// event to the plaque Garrick recuts. The quest is `sq_knight` in data/story.js; this is what it needs from the
// world: the founding records in the Library, the sabre from an appraised relic, and Garrick keeping the sabre.
import { G, Events } from '../core/state.js';
import { SCENES } from '../data/story.js';
import { Quests } from './quests.js';
import { Inv } from './inventory.js';

const ID = 'sq_knight', SABRE = 'old_guard_sabre';
const live = (i) => Quests.active(ID) && Quests.live(ID, i) && !Quests.objectiveDone(ID, i);

// A save that saw Hollis's 7-heart event before the quest existed starts it on load.
export function knightDefaults(save) {
  if (save.bonds?.hollis?.events?.[7] && !save.quests.active[ID] && !save.quests.completed.includes(ID)) setTimeout(() => Quests.start(ID, true), 0);
}

export const Knight = {
  // The founding records, on the table in the Library
  use(it) {
    if (it.kind !== 'knight_records') return false;
    const s = G.save;
    if (live(0) || s.flags.knight_rubbing) return G.ui.dialogue.play(SCENES.knight_rubbing, () => { if (!s.flags.knight_rubbing) { s.flags.knight_rubbing = true; Events.emit('flag', { id: 'knight_rubbing' }); Quests.checkState(); } }), true;
    G.ui.dialogue.play([['narrator', 'The founding records of Emberhollow: ledgers of who came, who built what, and who paid the well-digger. Mostly the well-digger.']]);
    return true;
  },
  // While Hollis's story wants something of the knight's, the next relic appraised is her sabre.
  appraise(relic) {
    if (!live(3) || Inv.count(SABRE) || G.save.flags.knight_sabre) return null;
    G.save.flags.knight_sabre = true; return SABRE;
  },
};

Events.on('heart_event', (e) => { if (e.npc === 'hollis' && e.hearts === 7) Quests.start(ID); });
Events.on('objective', (e) => { if (e.id === ID && e.i === 4) { Inv.remove(SABRE, 1); G.save.flags.knight_cut_day = G.save.time.day; } }); // Garrick keeps it, to read the crest while he cuts
