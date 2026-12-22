// One selection for the HUD, Journal and map. Save only the player's choice.
// The automatic choice keeps following the story as quests and maps change.
import { G, Events } from '../core/state.js';
import { Quests } from './quests.js';
import { QUESTS } from '../data/story.js';

export const contractKey = (b) => `contract:${G.save.bounty.day}:${b.rank}:${b.target}`;

export function track(key) {
  if (key) G.save.quests.tracked = key;
  else delete G.save.quests.tracked;
  Events.emit('quests');
}

export function tracked() {
  const { active, tracked: key } = G.save.quests;
  if (key && active[key]) return { key, title: QUESTS[key].title, pinned: true };
  const contracts = G.save.bounty.list.filter((b) => b.taken && !b.failed && !b.claimed);
  const b = contracts.find((b) => contractKey(b) === key);
  const urgent = active.q_tremor?.done[0] && !G.save.flags.wren_home;
  const local = Object.keys(active).find((id) => QUESTS[id].local === G.world.id);
  const id = urgent ? 'q_tremor' : local || Quests.storyOrder()[0] || Object.keys(active)[0];
  if (!b && id) return { key: id, title: QUESTS[id].title };
  const contract = b || contracts[0];
  if (!contract) return null;
  const guide = G.errands.contract(contract);
  return { key: contractKey(contract), title: guide.text, pinned: !!b, contract, guide };
}
