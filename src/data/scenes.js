// Town scenes (WORLD_PLAN.md §6, "Scenes you cannot lose"; step 4e). Small things that happen in town whether you are
// there or not, from story/townsfolk.md ("Life in town, season by season" and "Who's close to whom"). Each morning the
// pool is rolled (systems/scenes.js): an unseen scene that is possible today has a chance to be set, and the chance
// climbs every day it is possible and is not set. At most two a day. On its day its people go to `where` for `hours`,
// and when you come within earshot they play it out over their heads, like an exchange. A scene counts as seen once
// you have been near enough to watch its middle line (`mid`, default the middle); otherwise it goes back in the pool.
//
//   who      talk ids of everyone in it (all must be in town that day, inside their own hours)
//   where    a spot on the town map, or 'map:spot' for a room; or a list of { when, at } like a routine (first holds)
//   hours    [from, to]: when they gather there
//   days     weekdays it can happen on (any if absent); season: seasons (any if absent); rain: true if it can rain
//   when     routine facts (flags, quests, story.chapter, town.open.*), as in npcs.js
//   lines    [[who, text], ...] 4 to 9 lines, played one at a time over the speaker's head
//   pointer  said by the unnamed and the tavern rumour on the day, so you can find it
//
// Every line is a placeholder for Drew. Dated canon events (the proposal, the weddings, a birth) are not here: the Nell
// and Rusk story is a canon fork in story/love_interests.md.
const OPEN = (d) => ({ [`town.open.${d}`]: true });
const SCHOOL = ['Moon', 'Ember', 'Root', 'Gale'];

export const SCENES = [
  { id: 'sc_nell_cake', who: ['nell', 'wren'], where: [{ when: OPEN('market'), at: 'bakery_front' }, { at: 'plaza_n' }], hours: [8, 11], season: ['Spring'],
    pointer: "Nell's icing her own birthday cake, they say. Nobody else does it right.",
    lines: [['wren', "Can I do the roses?"], ['nell', "You can do one corner."], ['wren', "One corner of roses?"], ['nell', "One corner of one rose."],
      ['wren', "It's your birthday. You're supposed to be sitting down."], ['nell', "I sat down at four this morning. It didn't take."], ['wren', "...Happy birthday, Nell."], ['nell', "Lick the spoon, then. Go on."]] },
  { id: 'sc_chess', who: ['tobin', 'marten'], where: 'store_porch', hours: [14, 18], days: ['Hearth'],
    pointer: "Marten has the chess board out on Tobin's porch again.",
    lines: [['tobin', "Your move."], ['marten', "Hm. Hm-hm."], ['tobin', "Take your time."], ['marten', "There. The knight."],
      ['tobin', "...You've left your queen open."], ['marten', "Have I? Oh dear, my eyes must be going."], ['tobin', "Your eyes are fine. Your eyes beat me in four moves the year the pond froze."], ['marten', "Did they? I don't remember. Take the queen, Tobin."]] },
  { id: 'sc_soakers', who: ['sully', 'tobin', 'hollis', 'marten'], where: [{ when: OPEN('residential'), at: 'bath_front' }, { at: 'pond' }], hours: [14, 17], days: ['Root'],
    pointer: "The Soakers are taking bets again. Sully's got the book out.",
    lines: [['sully', "Place your bets! Will Garrick set foot in the tavern by midwinter?"], ['tobin', "I'll bet a copper he never does."], ['marten', "Spring. He'll go in the spring."],
      ['sully', "Hollis?"], ['hollis', "I don't bet on Garrick."], ['sully', "Then what do you bet on?"], ['hollis', "Rain on Gale-day."], ['sully', "Rain on Gale-day. Evens. You're a dull man, Hollis Brand."]] },
  { id: 'sc_hale_poem', who: ['hale', 'pell', 'odessa'], where: 'fountain_side', hours: [17, 18], days: SCHOOL, when: { 'flag.fork_odessa': '!' }, // no more poems after the fork (step 4g)
    pointer: "The sergeant's been seen hanging about the fountain with a bit of paper.",
    lines: [['hale', "Crane, see that Miss Finch gets this."], ['pell', "Miss Finch is right there, Sergeant."], ['hale', "Then it's a very short delivery."],
      ['odessa', "Thank you, Pell. ...“Your eyes are like the evening moon, / which is a type of tune.”"], ['odessa', "The second line wants another foot. And moons aren't tunes."], ['pell', "Should I tell him?"], ['odessa', "Tell him the first line is lovely."], ['hale', "...Carry on."]] },
  { id: 'sc_kit_hat', who: ['kit', 'hollis', 'tilly'], where: 'plaza_w', hours: [12, 13], days: SCHOOL,
    pointer: "Someone's made off with a farmer's hat by the west plaza. I'd look for a very short farmer.",
    lines: [['tilly', "Kit, whose hat is that?"], ['kit', "It was sad. I rescued it."], ['hollis', "That's the farmer's hat, lad. He'll need it back."],
      ['kit', "He wasn't using it. It was on his head."], ['hollis', "That's using it."], ['kit', "...Can it be rescued tomorrow instead?"], ['hollis', "Tell you what. We'll take it back together. You can carry the hammer."], ['kit', "The SMALL hammer?"]] },
  { id: 'sc_garrick_goldie', who: ['garrick', 'goldie'], where: 'pond', hours: [9, 12], days: ['Hearth'],
    pointer: "Goldie's walking the dogs by the pond, and the blacksmith's fishing there. That'll go well.",
    lines: [['goldie', "Morning! Mind the leads, they're— sorry! Sorry. Admiral, sit."], ['garrick', "..."], ['goldie', "Catching anything?"], ['garrick', "No."],
      ['goldie', "Well. Lovely day for not catching anything."], ['garrick', "I've left something at the forge."], ['goldie', "You've left your rod."], ['garrick', "...I'll come back for it."]] },
  { id: 'sc_cow', who: ['abe', 'lio'], where: 'apoth_front', hours: [11, 13], days: ['Moon', 'Root'], season: ['Spring'],
    pointer: "Abe Whitlock's at the apothecary about his cow, I heard. Poor man.",
    lines: [['abe', "She hasn't eaten in three days."], ['lio', "Is she drinking?"], ['abe', "A bit. She looks at me like I've let her down."],
      ['lio', "Mix this into warm mash twice a day. Sit with her while she eats."], ['abe', "Sit with her?"], ['lio', "Cows eat better with company. So do farmers."], ['abe', "...How much do I owe you?"], ['lio', "Bring me a jug of her milk when she's better."]] },
  { id: 'sc_busk', who: ['calder', 'pell'], where: 'plaza_s', hours: [13, 17], days: ['Hearth'],
    pointer: "Calder's busking in the south plaza this afternoon. The children are already there.",
    lines: [['calder', "And the knight came down from the hill, with the fire in his hand—"], ['calder', "Chorus! Everyone!"], ['pell', "...keep the fire, keep the fire..."],
      ['calder', "Louder, Pell. The children can't hear you."], ['pell', "KEEP THE FIRE—"], ['calder', "There. That's a voice. Again!"], ['pell', "I'm never doing that again."], ['calder', "You'll do it every Hearth-day. I can tell."]] },
  { id: 'sc_tea', who: ['agathe', 'lio'], where: 'inn_front', hours: [16, 18], days: ['Hearth'], when: OPEN('residential'),
    pointer: "Lio usually takes tea with Mother Agathe on Hearth-days.",
    lines: [['agathe', "Cake."], ['lio', "I only came for tea."], ['agathe', "Cake, then tea."], ['lio', "I've eaten today."],
      ['agathe', "What did you eat?"], ['lio', "...A herb."], ['agathe', "Two slices."], ['lio', "Yes, Mother Agathe."]] },
  { id: 'sc_assess', who: ['tilly', 'mira'], where: 'bureau_desk', hours: [9, 12], days: ['Sun'],
    pointer: "Little Tilly Whitlock's at the assessor's desk again. Watching very hard.",
    lines: [['tilly', "May I assess you, Miss Ashdown?"], ['mira', "...Go on."], ['tilly', "Posture: very good. Handwriting: excellent. Kindness: high. Sleep: low."],
      ['mira', "That's very thorough."], ['tilly', "Rank: I've put “A, unofficially”."], ['mira', "I'm not an Ascendant, Tilly."], ['tilly', "That's why it's unofficial."], ['mira', "...Thank you. I'll file it."]] },
  { id: 'sc_book_club', who: ['mira', 'linnet', 'odessa'], where: 'library:club', hours: [19, 21], days: ['Moon'], when: OPEN('gardens'), rain: true,
    pointer: "Book club at the Library tonight. Three of them and one book.",
    lines: [['odessa', "I read the ending first."], ['mira', "Odessa."], ['odessa', "It should have been different."], ['linnet', "It should. The sister should have stayed."],
      ['mira', "I have notes on why she left. Eleven cards."], ['linnet', "Read us one."], ['mira', "...Card one: because nobody asked her to stay."], ['odessa', "Oh. Well. That's the whole book."]] },
  { id: 'sc_percy_party', who: ['percy', 'agathe', 'wren'], where: 'inn_front', hours: [18, 21], season: ['Summer'], when: { ...OPEN('residential'), 'flag.coach_arrived': true },
    pointer: "It's young Lyle's birthday. He's out by the inn with a cake, but nobody's turned up yet.",
    lines: [['percy', "It's quite all right. People are busy. I'm a busy man myself."], ['agathe', "Nobody's come?"], ['percy', "I've had a very full afternoon of being alone with a cake."],
      ['agathe', "Wren. Go and fetch everyone you know."], ['wren', "Everyone?"], ['agathe', "Everyone. Tell them there's cake and I'll know if they don't come."], ['percy', "...Is that how parties work?"], ['agathe', "In my inn it is."]] },
];
