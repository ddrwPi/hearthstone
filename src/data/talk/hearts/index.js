// The romance road (WORLD_PLAN.md §7, step 4g; story/love_interests.md): one file per woman who can be courted,
// holding her heart events, her supper lines, her walking-out lines and her courting. The engine is
// src/systems/romance.js; tools/talk_lint.mjs checks every file. Text only, and every line a placeholder for Drew.
//
// Who: the women in the game now. Adults only: Wren, Pell, Tilly and Kit are never here, and never will be.
//
// A file's default export:
//   id      : her bond id (npcs.js)
//   events  : her heart events, same shape as _events.js. They replace _events.js's slots at the same hearts.
//             The 10-heart slot is the vow, in two variants:
//               { id: '<id>_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' }, lines }
//               { id: '<id>_heart10_kin', hearts: 10, vow: 'kin', lines }
//             The lines end on her vow, in her own words; the engine then asks you to answer it.
//             A 5-heart event with `turn: true` IS her turn: the engine asks the question when its lines end.
//   supper  : her entry in _supper.js (same shape: accept, busy, arrive, seated, alone, stood, taste, private)
//   company : her entry in data/outings.js COMPANY_LINES, for walking out (yes, no, done, home, town, forest,
//             deepwood, camp, ruin, ford, hollow, knoll, fight). Only for those who had none.
//   romance :
//     turn    : the scene that leads to the question at 5 hearts, when her 5-heart event is not itself the turn.
//               4 to 7 lines, ending just before the question. The engine asks: something more, or family?
//     more    : her answer if you say something more (2 to 4 lines)
//     kin     : her answer if you say she is dear to you, as family (2 to 4 lines)
//     later   : her answer if you say you don't know yet (1 or 2 lines)
//     change  : { more, kin }: one line each, when you change your answer later (allowed until the vow)
//     places  : walking out, 6 to 9 hearts after "more": [{ map, near?, lines }]; `near` is a waypoint on that map.
//               Played once each, when you are there with her. 3 to 5 lines.
//     supper  : supper for two after "more": two scenes of 5 to 8 lines, the first and the second time
//     festival: { yes, no, day }: asked to keep a fair with you (one line each), and the day itself (3 to 5 lines).
//               '{fest}' in any of them is the fair's name.
//     keepsake: { name, spot, lines, look }: at 8 hearts after "more" she gives you something for the house.
//               spot is 'mantel', 'wall' or 'sill'; lines is the scene (3 to 5 lines); look is what the look-at says.
//     vowed   : after you answer her vow with yours (2 to 4 lines)
//     kinVowed: after you swear kin (2 or 3 lines)
//     wait    : one line, if you say "not yet" to either vow
//     home    : { breakfast: [3+ lines], evening: [3+ lines] }: once she has moved in. One is said when you talk
//               to her in your house, mornings before she goes out or evenings after she comes home.
//   Nell's file also has `spoken`: her turn's answer after Autumn 8 of Year 1, when Rusk has asked and she said yes.
//
// Speakers are [speaker, text] as everywhere: her id, 'player', 'narrator', or anyone else in town.
import mira from './mira.js';
import lio from './lio.js';
import sable from './sable.js';
import linnet from './linnet.js';
import goldie from './goldie.js';
import jessamy from './jessamy.js';
import rhea from './rhea.js';
import odessa from './odessa.js';
import nell from './nell.js';
import maddy from './maddy.js';
import calloway from './calloway.js';

export const HEART_FILES = [mira, lio, sable, linnet, goldie, jessamy, rhea, odessa, nell, maddy, calloway];
export const ROMANCE = Object.fromEntries(HEART_FILES.map((h) => [h.id, h.romance || {}]));
export const ROMANCE_IDS = HEART_FILES.map((h) => h.id);
// Never a love interest, whatever a file says (story/love_interests.md, rule 1).
export const NEVER = new Set(['wren', 'pell', 'tilly', 'kit']);
