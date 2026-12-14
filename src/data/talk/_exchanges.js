// Two to four lines between townsfolk standing together (TALK_SYSTEM.md §6, §10). They play as speech above
// their heads once step 4 of the build order is built; until then they're checked by the lint script only.
// Where people already meet: the fountain from 19:00 (Garrick and Pell) and 20:00 (Tobin too); the fountain at
// noon (Mira and Pell); the west end of the plaza at noon (Garrick and Hollis).
export default [
  // Garrick and Tobin, the fountain, 20:00
  { id: 'x_fountain_eaten', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
    lines: [['tobin', "You eat today?"], ['garrick', "Yes."], ['tobin', "Liar."], ['garrick', "...Is there stew?"]] },
  { id: 'x_fountain_breeze', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
    lines: [['tobin', "Nice evening."], ['garrick', "Mm."], ['tobin', "Bit of a breeze."], ['garrick', "Mm."]] },
  { id: 'x_fountain_forge_day', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20', 'time.weekday': 'Ember' },
    lines: [['tobin', "Ember-day, forge-day. My grandmother used to say that."], ['garrick', "Your grandmother said everything."], ['tobin', "She did. Mostly true, too."]] },
  { id: 'x_fountain_rain', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20', 'time.weather': 'rain' },
    lines: [['tobin', "Rain."], ['garrick', "Rain."], ['tobin', "Good for turnips."], ['garrick', "Everything's good for turnips, to hear you."]] },
  { id: 'x_fountain_tremor', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20', 'quest.q_faces': 'done', 'flag.warden_defeated': '!' },
    lines: [['tobin', "Felt that last one in my teeth."], ['garrick', "Tongs came off the wall."], ['tobin', "Something's waking in that wood."], ['garrick', "Something's always waking in that wood."]] },
  { id: 'x_fountain_chimney', who: ['garrick', 'tobin', 'pell'], where: 'fountain_side', when: { 'time.hour': '>=20', 'you.home': '>=1' },
    lines: [['pell', "Do you think the fountain will ever sing again?"], ['tobin', "Stranger things have happened."], ['garrick', "Name one."], ['tobin', "Smoke out of Bram's chimney."]] },
  // Pell and Tobin, the fountain, 20:00
  { id: 'x_fountain_kettle', who: ['pell', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
    lines: [['pell', "Tell the one about the kettle."], ['tobin', "Which kettle?"], ['pell', "The fountain one."], ['tobin', "Ask your grandfather. He tells it better. Don't tell him I said so."]] },
  // Pell and Garrick, the fountain, 19:00
  { id: 'x_fountain_hands', who: ['pell', 'garrick'], where: 'fountain_side', when: { 'time.hour': 19 },
    lines: [['pell', "Can I draw your hands?"], ['garrick', "No."], ['pell', "I already did."], ['garrick', "...Show me."]] },
  // Mira and Pell, the fountain at noon
  { id: 'x_fountain_hello', who: ['mira', 'pell'], where: 'fountain_side', when: { 'time.hour': 12 },
    lines: [['mira', "Good afternoon, fountain."], ['pell', "It says hello back."], ['mira', "Does it?"], ['pell', "Not out loud. It's shy."]] },
  { id: 'x_fountain_measured', who: ['mira', 'pell'], where: 'fountain_side', when: { 'time.hour': 12 },
    lines: [['pell', "Could the crystal measure me?"], ['mira', "It only measures Marks."], ['pell', "So I'd come out blank?"], ['mira', "Unmeasured. That's different. That's much better."]] },
  { id: 'x_fountain_post', who: ['mira', 'pell'], where: 'fountain_side', when: { 'time.hour': 12, 'time.weekday': 'Gale' },
    lines: [['pell', "Post day?"], ['mira', "Post day."], ['pell', "Do you want half my bun?"], ['mira', "...Yes. Thank you. Yes."]] },
  // Garrick and Hollis, the west end of the plaza at noon
  { id: 'x_plaza_tavern', who: ['hollis', 'garrick'], where: 'plaza_w', when: { 'time.hour': 12 },
    lines: [['hollis', "Tavern, Hearth-day?"], ['garrick', "No."], ['hollis', "Next Hearth-day?"], ['garrick', "Also no."]] },
  { id: 'x_plaza_thanks', who: ['hollis', 'garrick'], where: 'plaza_w', when: { 'time.hour': 12 },
    lines: [['hollis', "Garrick! Did I ever thank you for—"], ['garrick', "Yes."], ['hollis', "Properly, though?"], ['garrick', "Every day. Stop."]] },
  { id: 'x_plaza_hinge', who: ['hollis', 'garrick'], where: 'plaza_w', when: { 'time.hour': 12 },
    lines: [['hollis', "Hinge for you. Squeaks."], ['garrick', "Everything squeaks. You've oiled nothing in ten years."], ['hollis', "I've been busy being grateful."], ['garrick', "Hmph. Leave it."]] },
];
