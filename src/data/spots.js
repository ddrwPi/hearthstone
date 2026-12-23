// Work spots and seats (WORLD_PLAN.md §6, layer 1; step 4d). A spot is more than a place to stand: at their own
// work spot a person holds their working pose (their sheet's working column), facing the way given, and now and
// then stops for a breather. `beat` alternates the working pose with standing every so many seconds (a hammer
// coming down); `sway` rocks them a little side to side (a broom). Anyone standing about near a bench may sit on it
// for a while (systems/seats in entities/npc.js). `chance` is how likely they are to take up the work each time
// they pick what to do next (default 0.7, or 0.3 if `short`); `hold` is how long a stint lasts, [min, max] seconds
// (default [8, 18], or [2.5, 4.5] if `short`). Placeholders for Drew: who works where, facing, the timings.
export const WORK = {
  garrick: { at: 'forge_front', face: 'down', beat: 0.65, sound: 'clang', chance: 0.2, hold: [3, 6] }, // a few blows at the anvil now and then, not all day (Drew, 2026-12-17)
  mira: { at: 'bureau_desk', face: 'down' }, // writing in the ledger
  lio: { at: 'apoth_front', face: 'left' }, // watering the pots
  tobin: { at: 'store_front', face: 'down', sway: true }, // sweeping his step
  wren: { at: 'plaza_n', face: 'down' }, // scribbling in her notebook
  pell: { at: 'tf_lamp_s', face: 'up', days: ['Moon'] }, // lighting the lanterns on Moon-day
  sable: { at: 'gate_w', face: 'up', from: 17 }, // watching the sky at dusk
  percy: { at: 'plaza_n', face: 'down' }, // polishing his sword
  thessaly: { at: 'artisan_out', face: 'down' }, // a spell in her palm
  lisle: { at: 'lisle_desk', face: 'down' }, // writing in her book
  calloway: { at: 'academy_yard', face: 'down', beat: 1.4 }, // showing a guard
  gaunt: { at: 'auction_door', face: 'down' }, // counting coins
  // step 4e: the named townsfolk (art-src/folk/PROMPTS.md has each one's working pose)
  linnet: { at: ['desk', 'appraisal_front', 'tf_stall_ne'], face: 'down' }, // a relic held up to her loupe
  goldie: { at: 'shelter_front', face: 'left', chance: 0.4 }, // three leads taut, leaning back (the dogs wait for art)
  calder: { at: ['stage', 'plaza_s', 'fountain_east'], face: 'down' }, // the lute
  nell: { at: ['bakery_front', 'plaza_n', 'west_garden'], face: 'down' }, // a tray of loaves
  rusk: { at: ['tap', 'floor'], face: 'down' },
  jessamy: { at: 'tf_arch_w', face: 'down', chance: 0.9, hold: [20, 40] }, // at attention, the halberd planted (step 4f)
  rhea: { at: ['inn_front', 'end_table', 'tf_bench_e'], face: 'down', chance: 0.5 }, // writing in her account book
  agathe: { at: 'inn_front', face: 'down' }, // the teapot and a cup
  maddy: { at: 'inn_front', face: 'right' }, // stirring the pot on her hip
  bastian: { at: ['hospital_front', 'apoth_front'], face: 'down' }, // unrolling a bandage
  jory: { at: ['jory_cart', 'plaza_e'], face: 'down' }, // holding up a jar of honey
  marten: { at: 'fountain_side', face: 'down', chance: 0.3 }, // conducting a tune only he can hear
  sully: { at: 'bath_front', face: 'down' }, // writing a bet in his book
  hale: { at: ['gate_w', 'fountain_side'], face: 'down' }, // a poem, frowning, in his notebook
  odessa: { at: 'lessons', face: 'down' }, // reading aloud to the pupils
  tilly: { at: 'lessons_a', face: 'up' }, // writing very seriously
  kit: { at: '*', face: 'down', short: true }, // a stolen hat held up high
  abe: { at: '*', face: 'down', chance: 0.4 }, // the hoe on his shoulder
  sunny: { at: ['tf_bench_s', 'store_front'], face: 'down' }, // the drop spindle
  // the unnamed
  tf_marketwoman: { at: ['tf_stall_ne', 'tf_stall_e'], face: 'down' }, // holding out an apple
  tf_clerk: { at: 'tf_board', face: 'up' }, // pinning up a notice
  tf_oldman: { at: 'tf_coop', face: 'down', beat: 1.1 }, // crumbs for the birds
  tf_boy: { at: '*', face: 'down', beat: 0.7, short: true }, // throwing his ball, now and then
  tf_girl: { at: '*', face: 'down', short: true }, // crouching to look at something
  tf_pedlar: { at: '*', face: 'down' }, // showing off a ribbon
  tf_pilgrim: { at: '*', face: 'up' }, // praying
  tf_farmer: { at: 'tf_stall_e', face: 'down' }, // a sack over his shoulder, for the stall
  tf_farmwife: { at: 'tf_stall_ne', face: 'down' }, // a basket of eggs
  tf_labourer: { at: '*', face: 'down' }, // a sack on his shoulder
  tf_warden: { at: '*', face: 'down' }, // halberd across, on guard
  tf_oldwoman: { at: '*', face: 'down' }, // knitting
};

// Sitting: on a bench near where they are standing about. How long, and how likely each time they stop to think.
export const SIT = { near: 4.5, chance: 0.35, min: 12, max: 30 };
