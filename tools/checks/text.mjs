// Run with node tools/checks/text.mjs (npm run check:text). Holds what the journal and the Bounty Board say to the
// lengths in story/README.md, "Rules for descriptions": a notice's reason is one sentence of 16 words or fewer; a
// quest or favour description is one or two sentences, 22 words a sentence at most and 32 in all. Length is all a
// script can judge. Whether a description says straight what to do and why is for whoever writes it.
import { QUESTS } from '../../src/data/story.js';
import { CONTRACTS } from '../../src/data/errands.js';

const NOTICE = { sentences: 1, words: 16, total: 16 }, QUEST = { sentences: 2, words: 22, total: 32 };
const words = (t) => t.split(/\s+/).filter(Boolean).length;
const sentences = (t) => t.split(/(?<=[.!?])\s+/).filter(Boolean);
const quiet = process.argv.includes('--quiet'), fails = [];
let count = 0;

function hold(where, text, max) {
  count++;
  const parts = sentences(text), long = parts.find((p) => words(p) > max.words);
  if (parts.length > max.sentences) fails.push(`${where}: ${parts.length} sentences, ${max.sentences} at most`);
  if (long) fails.push(`${where}: a sentence of ${words(long)} words, ${max.words} at most`);
  if (words(text) > max.total) fails.push(`${where}: ${words(text)} words, ${max.total} at most`);
}

// A description may depend on the save (a quest that reads differently once it is under way): hold every reading.
function SAVES(id) {
  const at = (n, extra = {}) => ({
    quests: { active: { [id]: { done: QUESTS[id].objectives.map((_, i) => i < n) } } }, ...extra,
  });
  return [
    {}, ...QUESTS[id].objectives.map((_, i) => at(i + 1)),
    at(3, { ch1: { stacked: 1 }, time: { day: 2, min: 20 * 60 } }),
    ...['bram_known', 'tobin_told', 'grounds_sank', 'lantern_returned'].map((flag) => at(1, { flags: { [flag]: true } })),
  ];
}
for (const [id, q] of Object.entries(QUESTS)) {
  if (q.desc == null) { fails.push(`${id}: no description`); continue; }
  const readings = typeof q.desc === 'function' ? [...new Set(SAVES(id).map((s) => q.desc(s)))] : [q.desc];
  for (const text of readings) hold(`${id} "${q.title}"`, text, QUEST);
}
for (const c of CONTRACTS) {
  if (!c.why) { fails.push(`notice "${c.text}": no reason`); continue; }
  hold(`notice "${c.text}"`, c.why, NOTICE);
}

if (fails.length) { console.error(`Descriptions too long (story/README.md, "Rules for descriptions"):\n  ${fails.join('\n  ')}`); process.exit(1); }
if (!quiet) console.log(`Text checks passed for ${count} descriptions: ${Object.keys(QUESTS).length} quests and favours, ${CONTRACTS.length} notices.`);
