// High Assessor Corvina Lisle, 52, Unmarked: came on the capital wagon to audit Mira, re-assayed you (E again)
// and logged a fault "in the record". A second desk on the Bureau terrace; lodges at the inn; luncheon at the
// fountain from twelve to one. After the grounds sink she closes the Leisure District and means to write to the
// Council so the rift can be "fed". Not bondable (no hearts). She speaks as v_lisle.
// Voice: precise, fair, wrong for decent reasons. A miller's daughter the Assay made into someone: "The crystal
// does not care who your mother was. That is the entire point of it." (story/characters.md)
// Every line is gated to Chapter 2 or later (she names people the lint keeps back until then).
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
const CH2 = { 'story.chapter': '>=2' };

export default {
  id: 'lisle',
  gossipDelay: 2, // days before news reaches them (TALK_SYSTEM.md §9)
  temper: { bright: 0, fine: 7, low: 1, busy: 3 }, // the morning mood's leanings (systems/life.js, TALK_SYSTEM.md §9)

  beats: [
    { id: 'lisle_fault', gate: { ...CH2, 'flag.reassayed': true, 'npc.talks': '>=1' },
      say: "The crystal and Assessor Ashdown's report disagree about what you can do. That is the fault I recorded.",
      more: [
        ["Do you believe the crystal or Mira?", "If the crystal is right, you didn't close that rift. If you did, the crystal is wrong. Crystals are not wrong."],
        ["Will you sign Mira's report?", "Until I can account for the rift closing, I won't put my signature on that report. I wish Assessor Ashdown would stop taking it personally."],
      ],
      bark: "Your record's still under review." },
    { id: 'lisle_miller', gate: { ...CH2, 'flag.reassayed': true, 'npc.talks': '>=3' },
      say: "My father was a miller. Before the Assay, the most a girl like me could hope for at the Bureau was a clerk's desk.",
      more: [
        ["How did the Assay help you?", "The crystal does not care who your mother was. That is the entire point of it. I told the Council so."],
        ["Is that why you defend the Bureau?", "I owe my post to a system that let a miller's daughter rise this far. I won't dismiss it lightly."],
      ],
      bark: "My father was a miller." },
    { id: 'lisle_arithmetic', gate: { ...CH2, 'quest.q2_cold': 'done' },
      say: "People say I'm going to feed the whole town to the rift. I intend to give it only what it needs to stop it spreading.",
      more: [
        ["What if you leave the rift alone?", "A young rift spreads if you starve it. I've compared the maps before and after. Entire villages disappear."],
        ["Is there another way to contain the rift?", "Assessor Ashdown has spent hours searching the ledgers for another way to contain the rift. I hope she finds one."],
      ],
      bark: "We have to contain the rift." },
    { id: 'lisle_grate', gate: { 'flag.ch2_done': true },
      say: "Miss Wynd described the rift at the grounds as an empty grate. That's a new classification to me. I've written it down.",
      more: [
        ["Do you believe Thessaly?", "Miss Wynd has no rank, no post and a great many opinions. I was much the same once."],
        ["Have you asked the Council to feed the rift?", "My letter asking the Council to feed the rift is still on my desk. I'd like to hear Miss Wynd's explanation before I send it."],
      ],
      bark: "An empty grate, she called it." },
    // What Mira said she would want to do (data/story.js, ch2_letter): she has looked at the house.
    { id: 'lisle_house', gate: { ...CH2, 'flag.reassayed': true, 'npc.talks': '>=2' },
      say: "I took a look at the house the Bureau assigned you. I could see what I needed to from the gate.",
      more: [
        ["What did Mira write about my house?", "Assessor Ashdown marked that house habitable when the roof was falling in. You've since made an honest woman of her."],
        ["Did the repairs go in your report?", "I added a note about the repairs you made. Very few of the houses we assign ever get them."],
      ],
      bark: "Your house passes inspection now." },
  ],

  react: [
    { id: 'lisle_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden had a name. Bram Oakes, householder, of this parish. There is no column for that. I've ruled one." },
    { id: 'lisle_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'], 'you.rank': 'E' }, cooldown: 10,
      say: "The Commander tells me you fought well for an E-rank. I've made a note of it. I seem to be making that same note rather often." },
    { id: 'lisle_react_find', when: { ...CH2, 'npc.knows.find': ['saw', 'heard'], 'quest.q2_price': ['active', 'done'] }, cooldown: 10,
      say: "I hear you've had something valuable appraised. Remember to declare the sale, even if you sell to the Guildmaster." },
    { id: 'lisle_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'], 'you.rank': 'E' }, cooldown: 10,
      say: "A gate cleared at E. Another line in a column that won't add up." },
  ],

  situational: [
    { id: 'lisle_luncheon', when: { ...CH2, 'time.hour': 12, 'place.spot': 'fountain_side' },
      say: "Assessor Ashdown and I have lunch here from twelve to one. We've agreed to avoid discussing work. We're still looking for another topic." },
    { id: 'lisle_starday', when: { ...CH2, 'time.weekday': 'Star', 'time.hour': '<18' },
      say: "Star-day. Lyle reports at four. His reports are punctual. That is all I will say about them." },
    { id: 'lisle_galeday', when: { ...CH2, 'time.weekday': 'Gale' },
      say: "Gale-day. The wagon takes my reports east. I read each one a last time. I have never changed a word." },
    { id: 'lisle_cold', when: { ...CH2, 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "There are thirty-one hearths in this town. Every morning I count how many are still burning, and every morning there are fewer." },
    { id: 'lisle_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "Rain. My ledgers stay dry. That is the only thing about rain I have ever had an opinion on." },
    { id: 'lisle_evening', when: { ...CH2, 'time.hour': '>=18' },
      say: "After six I am not the High Assessor. I am a lodger at Mother Agathe's, told to finish her soup." },
  ],

  greet: [
    { id: 'lisle_greet_first', when: { ...CH2, 'npc.met': '!' }, say: "Good day. High Assessor Lisle, if you recall. We met at the wagon. I remember you quite well." },
    { id: 'lisle_greet_late', when: { ...CH2, 'time.hour': '>=21' }, say: "You're well past office hours. Make it brief, please." },
    { id: 'lisle_greet_again', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Again. Is there something further for the record?" },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, late and "again" greetings win. She has no bright days.
    { id: 'lisle_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Good day. Forgive me if I'm brief. I'm not at my most exact today." },
    { id: 'lisle_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Yes. Go on. You have most of my attention, which is less than usual." },
    { id: 'lisle_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "One moment. I'm totalling a column. ...Four hundred and six. Go on." },
    { id: 'lisle_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Plainly and quickly, please. I have six ledgers open and I intend to close them all before supper." },
  ],

  smalltalk: [
    { id: 'lisle_chat_fair', when: CH2, say: "I trust measurements because the same rules apply to everyone. I've yet to find a fairer way." },
    { id: 'lisle_chat_footnotes', when: CH2, say: "I read all ten years of Assessor Ashdown's ledgers. If you want her own opinion on a case, read the footnotes." },
    { id: 'lisle_chat_punctual', when: CH2, say: "Lyle reports every Star-day at four. I mentioned that he's always outside my door five minutes early. He went pink." },
    { id: 'lisle_chat_licence', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "The Guildmaster's licence is in order. I checked it three times. I would have liked to find something wrong." },
    { id: 'lisle_low_1', mood: 'low', when: { ...CH2 }, say: "I made a small error in my sums today. I caught it within the hour, but it still bothers me.",
      more: [
        ["Why does one mistake bother you?", "I can live with making a mistake. What worries me is how close I came to signing off on it."],
      ] },
  ],

  about: {
    mira: [{ id: 'lisle_about_mira', when: CH2, say: "Ashdown keeps the best ledgers on the frontier. She thinks I've come to find fault with her. I've come to see what happened." }],
    percy: [{ id: 'lisle_about_percy', when: CH2, say: "Lyle tries very hard. I've had clerks who tried less and did more. I'd take Lyle." }],
    calloway: [{ id: 'lisle_about_calloway', when: CH2, say: "The Commander and I disagree on nearly everything and respect each other entirely. It saves a great deal of time." }],
    tobin: [{ id: 'lisle_about_tobin', when: CH2, say: "Mr Reed gives you a full measure of flour. I told him my father was a miller and he gave me a turnip." }],
    gaunt: [{ id: 'lisle_about_gaunt', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "Mr Gaunt wished me happy birthday. I have told nobody here my birthday. Who has been reading my file?" }],
    thessaly: [{ id: 'lisle_about_thessaly', when: { 'flag.ch2_done': true }, say: "Miss Wynd and I have exchanged eleven words. Nine of them were hers." }],
  },

  barks: [
    { id: 'lisle_bark_noted', when: CH2, say: "Noted." },
    { id: 'lisle_bark_luncheon', when: { ...CH2, 'time.hour': 12 }, say: "Twelve o'clock. Luncheon." },
    { id: 'lisle_bark_rope', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' }, say: "Behind the rope, please." },
  ],
};
