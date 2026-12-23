// The house opens to visitors as soon as an awake resident crosses the threshold.
// A plan to walk home is not an arrival.
import { G } from '../core/state.js';
import { hasArrived, household, livesWithYou, residenceName, visitMap } from '../data/households.js';
import { npcShortName } from '../data/npcs.js';
import { npcPlan } from './questguide.js';

const STEP = {
  mira: 'A pencil hangs by the letter slot. Someone has tied a smaller pencil to it in case the first one breaks.',
  garrick: 'The iron knocker fits your hand exactly. On the back, where only a visitor would find it, is a tiny hammered rose.',
  lio: 'A bunch of mint hangs upside down under the eaves. A bee has fallen asleep in it.',
  tobin: 'A turnip big enough to feed a family holds the boot scraper in place.',
  sable: 'There is a little mirror above the latch. From here you can see both ends of the lane.',
  pell: 'Someone has chalked a chessboard on the step. One of the white knights is a seashell.',
  hollis: 'A round wooden shield does duty as a doorbell. A spoon hangs beside it on a string.',
  maddy: 'Pencil marks climb the doorpost. Beside the highest one, in a different hand, someone has written “Wren, heels down.”',
  percy: 'The brass tag says “Inn, Room 6”. The number has been polished so hard you can see your nose in it.',
  thessaly: 'The knocker is cold to the touch. Your fingers leave little stars in the frost.',
  linnet: 'A paper tag on the chipped step reads “Local stone. Excellent example of a trip hazard.”',
  goldie: 'Three sizes of paw print cross the step. There is a clean towel on a low hook.',
  calder: 'Six bits of sea glass hang on fishing line. The breeze picks out the first few notes of a tune you know.',
  nell: 'A floury handprint on the latch has a much smaller handprint pressed into its palm.',
  odessa: 'A slate on the door asks how many legs four hens have. Someone has drawn four hens in boots to work it out.',
  calloway: 'A practice sword lies across two pegs. The grip has been wound afresh for a much smaller hand.',
  jessamy: 'The brass boot scraper shines. So do all four screws that hold it down.',
  rhea: 'An inn key on a long cord hangs inside the window. The cord just reaches the door.',
  elders: 'Two walking sticks lean against the wall. A little wooden duck sits on the handle of each.',
};

export const GREETING = {
  mira: "Oh, I'm off duty. I mean, I will be as soon as I finish this page.",
  garrick: "Mind the hooks. Had to wrestle one out of my sleeve.",
  lio: "Mind the mint when you go. There's a bee.",
  tobin: "Shop's shut. If you're after that turnip, it's spoken for.",
  sable: "Saw you coming. Pull the door to.",
  pell: "If you can see a way out of that check, leave me a hint.",
  v_marten: "Don't touch the knight. I've got them in three moves.",
  hollis: "How's that for a doorbell? Made it myself.",
  maddy: "Come in, love. I'll clear you a place.",
  wren: "Did you see the marks on the door? I've grown!",
  percy: "Oh! You can put your coat on mine. Mind the buttons.",
  thessaly: "Mind you shut the gate. I like to keep the weather in.",
  linnet: "I heard you, yes. Did you mind the step?",
  goldie: "Shh, I've only just got the little one down.",
  calder: "Do that knock again, would you? A shade slower.",
  nell: "If that's my bread tin, put it down gently. There's dough rising in here.",
  odessa: "Did you get eight for the hens? Good. Come in.",
  calloway: "Training's over. Go and put your feet up. That's an order.",
  jessamy: "You're quite safe. I've checked the lane twice.",
  rhea: "Just checking my sums. Could use another pair of eyes.",
  tf_oldman: "Come and sit by me. She’ll make us get up in a minute.",
  tf_oldwoman: "Come in, dear. He’s been saving you a seat.",
};

// Away from town (including on reload), schedules stand in for the street
// actors. Check again at the moment of entry, even if a prompt is already up.
export function doorstep(owner) {
  const s = G.save;
  const look = (line) => ({ label: 'Look', lines: [STEP[owner], line] });
  if (!hasArrived(owner, s)) return { label: 'Look', lines: ['The shutters are fastened. The little brass nameplate is blank.'] };
  const members = household(owner).filter((key) => !livesWithYou(key, s));
  if (!members.length) return look(`${npcShortName(owner)} lives with you at the Homestead now.`);
  const room = visitMap(owner);
  let asleep = false, resting;
  for (const key of members) {
    const { npc, plan, owner: address } = npcPlan(key.replace(/^v_/, ''));
    if (address !== owner) continue;
    if (G.world?.id === 'town' && (!npc?.in || npc.in !== plan.inside)) continue;
    if (!plan.inside && plan.map !== room) continue;
    if (plan.recovering) { resting = key; continue; }
    if (!plan.awake) { asleep = true; continue; }
    return { label: 'Visit', room, host: key };
  }
  if (resting) return look(`${npcShortName(resting)} is still recovering. You leave the house quiet.`);
  if (asleep) return look('The house is asleep. You let the latch be.');
  return { label: 'Knock', lines: [STEP[owner], 'You knock and wait. No one answers.'] };
}

export function residenceDoor(b) {
  return {
    type: 'prop', kind: 'residence', id: b.id, owner: b.owner, x: b.door ?? b.x + b.w / 2, z: b.z + b.d + 0.55, r: 1.3,
    get name() { return residenceName(b.owner, G.save); },
    get label() { return doorstep(b.owner).label; },
  };
}
