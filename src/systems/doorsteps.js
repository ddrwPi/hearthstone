// Private homes use the ordinary look-at dialogue. The doorstep is part of town, so read who has
// actually crossed the threshold, just as the window lights do. A plan to walk home isn't an arrival.
import { G } from '../core/state.js';
import { hasArrived, household, livesWithYou, residenceName } from '../data/households.js';
import { npcShortName } from '../data/npcs.js';
import { REST_DAYS } from '../data/team.js';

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
};

const ANSWER = {
  mira: "Oh, I'm off duty. I mean, I will be as soon as I finish this page.",
  garrick: "Leave it on the step if it's broken. I'll take it down to the forge in the morning.",
  lio: "Mind the mint when you go. There's a bee.",
  tobin: "Shop's shut. If you're after that turnip, it's spoken for.",
  sable: "Saw you coming. Night.",
  pell: "If you can see a way out of that check, leave me a hint.",
  v_marten: "Don't touch the knight. I've got them in three moves.",
  hollis: "Lovely sound, isn't it? You should hear it from this side.",
  maddy: "If you've brought a dish back, love, pop it by the step.",
  wren: "I was hardly on tiptoe at all.",
  percy: "One moment! I've got my arm stuck in the sleeve. The wrong sleeve, as it turns out.",
  thessaly: "Mind you shut the gate. I like to keep the weather in.",
  linnet: "I heard you, yes. Did you mind the step?",
  goldie: "Shh, I've only just got the little one down.",
  calder: "Do that knock again, would you? A shade slower.",
  nell: "If that's my bread tin, put it down gently. There's dough rising in here.",
  odessa: "Eight. Unless they've brought a friend.",
  calloway: "Training's over. Go and put your feet up. That's an order.",
  jessamy: "You're quite safe. I've checked the lane twice.",
  rhea: "Just settling my accounts. Try me again tomorrow.",
};

function visit({ id, owner }) {
  const s = G.save;
  if (!hasArrived(owner, s)) return { label: 'Look', lines: ['The shutters are fastened. The little brass nameplate is blank.'] };
  const members = household(owner).filter((key) => !livesWithYou(key, s));
  if (!members.length) return { label: 'Look', lines: [STEP[owner], `${npcShortName(owner)} lives with you at the Homestead now.`] };
  const inside = G.entities.filter((e) => e.kind === 'npc' && e.in === id && members.includes(e.id) && !G.story?.hidden?.(e.id.replace(/^v_/, '')));
  const awake = inside.find((e) => e.plan?.awake);
  if (inside.length && !awake) return { label: 'Look', lines: [STEP[owner], 'The house is asleep. You let the latch be.'] };
  if (!awake) return { label: 'Knock', lines: [STEP[owner], 'You knock and wait. No one answers.'] };
  const name = awake.id === 'v_marten' ? 'Marten' : npcShortName(awake.id);
  const fell = s.team?.[awake.id]?.fell;
  if (fell != null && s.time.day < fell + REST_DAYS) return { label: 'Look', lines: [STEP[owner], `${name} is still recovering. You leave the house quiet.`] };
  return { label: 'Knock', lines: [STEP[owner], `${name} calls through the door. “${ANSWER[awake.id]}”`] };
}

export function residenceDoor(b) {
  return {
    type: 'prop', kind: 'read', id: b.id, x: b.door ?? b.x + b.w / 2, z: b.z + b.d + 0.55, r: 1.3,
    get name() { return residenceName(b.owner, G.save); },
    get label() { return visit(b).label; },
    lines: () => visit(b).lines,
  };
}
