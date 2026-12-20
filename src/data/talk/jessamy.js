// Jessamy Thorpe, 26, D-rank, gate warden; halberd. The left-hand post of the Gate Quarter arch, boots polished, bylaws
// memorised. Secretly very funny, and furious when caught at it. Her father ran the old town watch; she keeps its
// thrown-out Watch Roll under her bed and walks his night round, unpaid (story/love_interests.md). On the team from
// 3 hearts (data/team.js). Heart events and the romance road are in talk/hearts/jessamy.js (4g). Every line is a placeholder for Drew.
export default {
  id: 'jessamy',
  gossipDelay: 1,
  temper: { bright: 2, fine: 6, low: 2, busy: 4 },

  beats: [
    { id: 'jessamy_watch', gate: { 'npc.talks': '>=3' },
      say: "My father ran the town watch before the Bureau sent its wardens. He had twelve men, a lamp for each of them and a bell.",
      more: ["When the Bureau took over, they dismissed the old watchmen. Very politely, of course. They even had a form for it.",
        "I'm the only one of them still in uniform. It's the wrong uniform. I wear it correctly anyway."],
      bark: "Twelve men and a bell." },
    { id: 'jessamy_round', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "After my shift I walk the old round. Out along the wood road to the last lamp, and back. Nobody pays me for it.",
      more: ["I do it because someone ought to check that road, even after the last shift ends.",
        "If you see a lantern on the wood road at night, it's me. Don't wave. I'll have to log it."],
      bark: "Nobody asked me to." },
    { id: 'jessamy_birthday', opens: { yearly: 'Autumn 19' }, closes: { days: 1 }, feel: 'bright',
      say: "It's my birthday. I know because it's on my file. I filed it myself. Don't sing.",
      more: ["My father gave me a pair of bootlaces every year. Regulation black. I've a drawer of them. I'd like one more pair. That isn't a hint. It's an inventory.",
        "Hale's written me a poem. It rhymes “Thorpe” with “warp”. I'm framing it. As evidence."],
      missed: "It was my birthday while you were out. Nobody sang. I'd asked them not to. I was a bit disappointed that everyone listened.",
      bark: "Don't sing." },
    // ---- Chapter 2: the Commander at drill (her order and the shut tavern are situational lines below)
    { id: 'jessamy_ch2_drill', gate: { 'story.chapter': '>=2', 'quest.q2_lessons': ['active', 'done'] },
      say: "The Commander watched Ember-day drill. She asked my rank. I said D. She said, “For now?”",
      more: ["Nobody has ever said “for now” to me. Crystals don't move. Everybody knows crystals don't move.",
        "Yours did, mind. ...I've been standing differently since. I don't know what that means yet."],
      bark: "“For now?”" },
  ],

  react: [
    { id: 'jessamy_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 7,
      say: "Your crystal moved. I filed the paperwork twice, in case I got it wrong. I didn't get it wrong." },
    { id: 'jessamy_react_kill', when: { 'npc.knows.kill': ['saw', 'heard'] }, cooldown: 7,
      say: "I heard what came out of the Crimson Rift, and what you did about it. Log it at the Bureau. If it isn't logged it didn't happen, and then it happens again." },
    { id: 'jessamy_react_bram', when: { 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "Bram Oakes. My father stopped at his porch every night on the round. Two words each way. “All well?” “All well.” I'd have liked to ask him once more." },
    { id: 'jessamy_react_collapse', when: { 'npc.knows.collapse': ['saw', 'heard'] }, cooldown: 7,
      say: "You were found asleep in a lane at two in the morning. There's no bylaw against it. I've drafted one. Your name's in the preamble." },
    { id: 'jessamy_react_supper_came', when: { 'npc.knows.supper': 'saw' }, cooldown: 6,
      say: "Thank you for supper. I gave it an excellent review in my own book. The Bureau doesn't deserve to read it." },
    { id: 'jessamy_react_vow', when: { 'npc.knows.vow': ['saw', 'heard'], 'npc.vow': '!' }, once: true,
      say: "I hear there's been a Hearthbond. I've logged it under good news. I had to rule a new column. It's narrow. It'll do." },
  ],

  situational: [
    { id: 'jessamy_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "A D-rank from House Lyle came in on the wagon. We're the same rank, but I've got years of experience on him. He saluted me. I let him." },
    { id: 'jessamy_ch2_order', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "Orders from the High Assessor: clear the Leisure District and keep it clear. I'm carrying them out to the letter. The letter says nothing about where I keep the keys." },
    { id: 'jessamy_ch2_cold', when: { 'flag.cold_began': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "I found three cold hearths on my round last night. I asked at every house and they all swore they'd kept their fires going. I had to open a new section in the log." },
    { id: 'jessamy_post', when: { 'time.hour': '<14' },
      say: "Rank and name. Yes, I know your name. Say it anyway. It's procedure." },
    { id: 'jessamy_drill', when: { 'time.weekday': 'Ember' },
      say: "Ember-day. Drill. I'm the best in the yard and I will never be promoted, because crystals don't move. I go anyway." },
    { id: 'jessamy_lantern', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day. I clean my father's lantern. It doesn't need cleaning. That isn't why I do it." },
    { id: 'jessamy_rain', when: { 'time.weather': 'rain' },
      say: "Rain is not an excuse. Regulation nine. I wrote regulation nine. Unofficially." },
    { id: 'jessamy_night_round', when: { 'time.hour': '>=21', 'npc.hearts': '>=2' },
      say: "Round's at nine. If you're coming, keep left of the lamps and don't talk to me about anything that rhymes." },
    { id: 'jessamy_gale', when: { 'time.weekday': 'Gale' },
      say: "Gale-day. Hale reads us the week's orders, then a poem. Only one of those is on the duty roster." },
    { id: 'jessamy_ch2_tavern', when: { 'story.chapter': '>=2', 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 4,
      say: "I put the seal on the tavern door myself. Rusk held it open for me while I did it. That was worse than if he'd shouted." },
  ],

  greet: [
    { id: 'jessamy_greet_first', when: { 'npc.met': '!' }, say: "I'm Warden Thorpe. I cover the left-hand post. You're in the old house, aren't you? Your file's thin. That's a good thing." },
    { id: 'jessamy_greet_late', when: { 'time.hour': '>=20' }, say: "You're out late. There's no bylaw against it. I checked. Twice." },
    { id: 'jessamy_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again? Duly noted. And no, I'm not smiling. This is my face at rest." },
    { id: 'jessamy_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "I've got three permits to check, two complaints to settle and a goat to catch. Walk with me." },
    { id: 'jessamy_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "I didn't sleep well after last night's round. Nothing happened, but I kept thinking something would." },
    { id: 'jessamy_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Hale's written another poem. I've been asked to proofread it. I've been asked not to laugh. One of those will happen." },
    { id: 'jessamy_greet_courting', when: { 'npc.courting': true }, weight: 0.8, cooldown: 2, say: "Warden Thorpe, left-hand post. ...Off the record: hello. I've been looking forward to that part." },
  ],

  smalltalk: [
    { id: 'jessamy_chat_face', say: "I am not smiling. This is my face at rest. It rests like this near you. Report it if you like." },
    { id: 'jessamy_chat_hale', say: "Sergeant Hale is the best officer I've served under and the worst poet I've ever read. Both of those are on the record." },
    { id: 'jessamy_chat_mira', say: "Mira Ashdown is far too lenient. I would follow her into a burning building. Those are separate observations." },
    { id: 'jessamy_chat_agathe', say: "Mother Agathe makes me breakfast every morning. If you're wondering why I can't look her in the eye, that's a private matter." },
    { id: 'jessamy_chat_rules', say: "People think I like rules. I like the ones that make sense. Half my job is figuring out which ones those are." },
    { id: 'jessamy_chat_heart', when: { 'npc.hearts': '>=3' }, say: "If you're going past the arch, I'm off duty at two. That isn't an offer. It's a timetable." },
    { id: 'jessamy_low_1', mood: 'low', when: { 'npc.hearts': '>=5' }, say: "My father followed orders too. That's the thing I can't get round. He followed orders, and a man went down the wood road and didn't come back." },
    { id: 'jessamy_heart0_1', when: { 'npc.hearts': [0, 1] }, say: "Your file's still thin. If you want to fill it, give me a good deed to put on the record." },
    { id: 'jessamy_heart4_1', when: { 'npc.hearts': [4, 5, 6] }, say: "I've stopped writing you up for loitering at my post. I write it down somewhere else now. A different book. Nicer paper." },
    { id: 'jessamy_heart8_1', when: { 'npc.hearts': '>=8' }, say: "I used to think the rules held the town up. It's people. The rules are only what somebody bothered to write down about them." },
    // Courting (you said something more at her turn), and after the vow (step 4g)
    { id: 'jessamy_courting_1', when: { 'npc.courting': true }, say: "I told Hale we're walking out together. He's already written a poem. If he tries to read it at drill, he'll have to get past me first." },
    { id: 'jessamy_courting_2', when: { 'npc.courting': true }, say: "I timed it. When I'm on duty at the arch, I think about you once every eleven minutes. I've decided to stop timing it." },
    { id: 'jessamy_partner_1', when: { 'npc.vow': 'love' }, say: "Hale asked if I'd still proofread his poems now I'm spoken for. I said I'd proofread them harder. He looked frightened. Good." },
    { id: 'jessamy_partner_2', when: { 'npc.vow': 'love' }, say: "The whole town knows. Agathe cried into the eggs. Hale cried into a poem. I didn't cry. I was on duty. I cried later." },
    { id: 'jessamy_kin_1', when: { 'npc.vow': 'kin' }, say: "You're on my next-of-kin form. If anything happens to me, they'll come to you. I'm sorry about the paperwork. I'll have done most of it." },
    { id: 'jessamy_home_1', when: { 'npc.livesWithYou': true }, say: "I go into my father's house on Hearth-days and dust. Then I come home. Home's yours. Ours. I'm getting used to the word." },
    { id: 'jessamy_home_2', when: { 'npc.livesWithYou': true }, say: "The town has opinions about my moving in. Mostly about my boots in your hall. Nine pairs, in a line. It's the neatest thing in the house." },
  ],

  about: {
    hale: [{ id: 'jessamy_about_hale', say: "Hale? Good man. Terrible rhymes. He rhymed 'Odessa' with 'professor'. In ink." }],
    mira: [{ id: 'jessamy_about_mira', say: "Mira bends a rule a day and thinks I don't see. I see. I write it down. I never hand it in." }],
    marten: [{ id: 'jessamy_about_marten', say: "Marten remembers my father as a boy. He says he was always the one who went back for the slow ones. That's the man I knew." }],
    agathe: [{ id: 'jessamy_about_agathe', say: "Agathe puts an egg on my plate every morning and won't let me pay. I leave coins under the cup. She gives them back in eggs." },
      { id: 'jessamy_about_agathe_2', when: { 'npc.hearts': '>=6' }, say: "She airs out Room 7 every morning. I walk past it on my way to breakfast and promise myself I'll tell her today. I never do." }],
    rhea: [{ id: 'jessamy_about_rhea', when: { 'flag.rhea_rift': true }, say: "Voss signs out at the arch before dawn and never signs back in. I've stopped chasing her. I sign her in myself, at four. She's never once been late." }],
    percy: [{ id: 'jessamy_about_percy', when: { 'story.chapter': '>=2', 'flag.coach_arrived': true }, say: "Lyle salutes everyone. He salutes me twice. I told him the regulations only call for one. He says the second one's personal." }],
    lisle: [{ id: 'jessamy_about_lisle', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "The High Assessor reads the appendices. I've never had a superior who reads the appendices. That's what makes her orders so hard to argue with." }],
  },
  topicNames: { marten: 'Marten Crane', agathe: 'Mother Agathe' },

  barks: [
    { id: 'jessamy_bark_halt', say: "Halt. ...Carry on." },
    { id: 'jessamy_bark_name', say: "Rank and name." },
    { id: 'jessamy_bark_noted', say: "Noted." },
  ],
};
