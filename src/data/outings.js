// Out in the land (WORLD_PLAN.md §6, layer 4, and §7; step 4d). Who goes out of town, when, and what they say.
// Every line, hour, day and price here is a placeholder for Drew.
import { HEART_FILES } from './talk/hearts/index.js'; // step 4g: walking-out lines for the women who had none

// ---- Visitors: once an area's hearth is lit, people go there on their day (systems/outings.js). `at` is a
// waypoint on that map, `face` the way they look while there, `pose: 'work'` their working pose. `until` the hour
// they head home. `when(save)` any further condition.
export const VISITS = {
  garrick: { map: 'forest', at: 'ford_bank', face: 'left', days: ['Hearth'], from: 8, until: 12, what: 'fishing, badly' }, // before the wood is lit he fishes the town pond (his routine)
  hollis: { map: 'forest', at: 'camp_fire', face: 'down', pose: 'work', days: ['Ember'], from: 9, until: 15, what: 'hauling timber', sells: { item: 'wood', n: 5, gold: 45 } },
  wren: { map: 'forest', at: 'wood_road', face: 'left', pose: 'work', afterTremor: true, from: 10, until: 15, what: 'measuring the tremor for the Book of Tremors' },
  tobin: { map: 'forest', at: 'hollow_cairn', face: 'left', days: ['Star'], from: 10, until: 13, what: 'sitting by the cairn', when: (s) => (s.land?.hollow?.stones || 0) >= 1 && !!s.flags?.warden_defeated && !!s.flags?.bram_known }, // he keeps Bram company: only once the town knows whose cairn it is (Ch 2)
  sable: { map: 'forest', at: 'hollow_edge', face: 'up', pose: 'work', from: 18, until: 20, what: 'watching the sky', leaveAfter: 2, when: (s) => !!s.flags?.ch1_done },
  // Rhea hunts the Deepwood before dawn till four, every day but Sun and Gale (step 4f). `anyway`: whether or not its hearth is lit.
  rhea: { map: 'deepwood', at: 'rhea_watch', face: 'left', pose: 'work', days: ['Moon', 'Ember', 'Root', 'Hearth', 'Star'], from: 7, until: 15, what: 'tracking, and writing it down', anyway: true, when: (s) => !!s.flags?.rhea_rift },
};

// What they say when you find them there: in place of their usual first line, once a visit.
export const VISIT_LINES = {
  garrick: ["Don't say a word. They were biting a minute ago.", "I can stand by a hot forge all day, but ten minutes waiting for a bite drives me mad.", "I caught one this long. Had to throw it back out of respect."],
  hollis: ["It's good to be back at the burners' camp now the hearth's lit. I can feel my fingers again.", "Timber for the town. Want a load? Five for forty-five, and I'll not haggle."],
  wren: ["Shh! I'm trying to measure the tremors. Well, make an educated guess.", "Book of Tremors, page nine. That one was a four. Maybe a five."],
  tobin: ["Thought I'd keep him company a while. He was never one for sitting alone.", "Seven stones. Maisie always said seven was a good number."],
  sable: ["Sky's clear. Rift's quiet. I come here to check both.", "You followed me. Don't make it a habit."],
  rhea: ["A hound came through here two days ago. See those tracks?", "You came out here on purpose? ...Fine. Stand downwind."],
};
// Sable, talked to more than `leaveAfter` times in one evening there, goes.
export const SABLE_LEAVES = "Enough. I came here for the quiet.";

// ---- Company on the road: one friend at 3 hearts or more walks out with you, asked in person (WORLD_PLAN.md §7).
// Children never come, nor anyone the story needs elsewhere. `days`: the weekdays they can (all if absent).
// `from`/`until`: they can be asked from, and head home at. They come into the land and the house, not into a
// gate or a rift (they wait outside it).
export const COMPANY = {
  garrick: { days: ['Sun', 'Moon', 'Root', 'Gale', 'Star'], from: 9, until: 18 },
  lio: { days: ['Sun', 'Moon', 'Ember', 'Gale', 'Hearth', 'Star'], from: 9, until: 17 },
  tobin: { from: 10, until: 17 },
  hollis: { from: 8, until: 19 },
  mira: { days: ['Sun'], from: 9, until: 18 },
  percy: { days: ['Hearth', 'Star'], from: 10, until: 18 },
  sable: { from: 12, until: 20 },
  jessamy: { from: 14, until: 21 }, // off the arch at two; the round at nine (step 4f)
  rhea: { from: 7, until: 20 },
  // Step 4g: the women on the romance road who had no hours for walking out (placeholders for Drew)
  linnet: { from: 17, until: 21 }, // after the office shuts
  goldie: { from: 12, until: 19 }, // once the morning walks are done
  odessa: { from: 15, until: 20 }, // after lessons
  nell: { from: 14, until: 19 }, // the ovens are done by two
  maddy: { from: 14, until: 18 }, // between dinner and supper
  calloway: { days: ['Sun', 'Moon', 'Root', 'Gale', 'Hearth', 'Star'], from: 17, until: 22 }, // after drills; never Ember-day
};
export const COMPANY_MIN_HEARTS = 3;

// Someone the story has walking with you (Wren out of the wood, Lio after moonpetals) can't be sent home.
// Told "That's all for today", they say one of these and stay.
export const STORY_STAYS = {
  wren: ["All for today? We're in the middle of a wood! Keep walking.", "You can't leave me here. All I've got is a stick.", "Not till the west gate. After that you can be done with me."],
  lio: ["Don't you dare. Not out here.", "We go back together. I'm not walking this wood alone.", "Please don't joke. Stay where I can see you."],
  anyone: ["Not yet. Let's finish this first."],
};

// What a friend says: asked and willing, asked and not free, sent home, going home at their hour, and as you go.
// Place lines are keyed by map (said on arriving) and by Bram's-map mark (said when you pass near it), once an
// outing each. `fight` after you finish a fight near them.
export const COMPANY_LINES = {
  garrick: {
    yes: ["The forge can cool for a day. Lead on.", "Aye. My knees could use the walk."], no: "Not today. Iron waits for no one, and neither do my orders.",
    done: "Good walk. Same again sometime.", home: "Light's going. I'll head back before Tobin sends a search party.",
    town: "Town looks smaller from the road, doesn't it?", forest: "Smell that charcoal? Someone out here knows how to fire a kiln.", deepwood: "These trees are older than my forge. Might even be older than some of my grudges.",
    camp: "They used to make good charcoal here. Maybe they will again.", ruin: "That's the Merrows' old place. Shame the timbers have gone soft.", ford: "This water's cold enough to quench a blade. Feels good on my feet, too.", hollow: "Something old went down here. You can feel it in your teeth.", hollowBram: "...Rest easy, old man.", knoll: "See that smoke over the rooftops? That's my forge.",
    fight: ["Not bad. Elbow higher next time.", "Ha! I taught you that one, didn't I?"],
  },
  lio: {
    yes: ["Oh, yes! I could use some fresh air, and I'm nearly out of moonpetals.", "A walk? I'll bring the bag. You'll need the bag."], no: "I can't today. Someone's coming in with a rash I promised to look at.",
    done: "Thank you. I'd forgotten what the wood smells like.", home: "I should get back to the shop. Mind your cuts.",
    town: "I can see the chimneys again!", forest: "Half the plants in this wood are useful. Pick the wrong half and you'll regret it.", deepwood: "The air's thick here. Like old medicine.",
    camp: "Ash is good for the soil. The burners knew that.", ruin: "Someone grew herbs by that wall. You can still see the beds.", ford: "Watercress! No, don't eat it raw.", hollow: "It's healing. These things take time.", knoll: "Oh, look how far you can see.",
    fight: ["Hold still and let me look. Oh, good. You're all right.", "That's going to leave a bruise. I'll get the salve."],
  },
  tobin: {
    yes: ["A walk? At my age? ...Go on, then.", "Let me fetch my hat. The good one."], no: "Shop won't mind itself, more's the pity.",
    done: "That'll do these old legs. Thank you, dear.", home: "I'll be getting back. Shop won't mind itself.",
    town: "Funny how much nicer home looks on the way back.", forest: "Maisie and I used to walk here when we were courting.", deepwood: "I've never had a reason to come this deep into the wood before.",
    camp: "We bought charcoal off the burners for the stove, once.", ruin: "The Merrows kept bees here. Best honey I ever tasted.", ford: "Mind those stones. They're more slippery than they look.", hollow: "Bram came this way the night he left. Sometimes I still come out here to look for him.", hollowBram: "Hello, Bram. Brought you a visitor.", knoll: "Now that's a view worth the walk.",
    fight: ["Goodness! Where did you learn to fight like that?", "My heart can't take much of that."],
  },
  hollis: {
    yes: ["Shield's on. Let's go.", "Aye. Two's safer than one out there."], no: "Not today. I promised I'd help mend a roof.",
    done: "I enjoyed the company. Let's do this again.", home: "I'll head in. Garrick'll have kept me a seat.",
    town: "Back in the walls.", forest: "Keep the shield side to the trees. Old habit.", deepwood: "There was a time when this much quiet made me nervous.",
    camp: "Good timber here. Burners knew their business.", ruin: "Could patch that roof in a week, given the wood.", ford: "Ford's shallow. Still, step where I step.", hollow: "It's been quiet here since you came through.", hollowBram: "That's shaping up to be a fine cairn.", knoll: "Good lookout. You'd see trouble coming.",
    fight: ["Clean. I'll take that.", "I was going to tell you to stay behind me. Looks like you had it covered."],
  },
  mira: {
    yes: ["It's my day off. I suppose a walk counts as rest.", "Fine. But I'm taking notes."], no: "The Bureau doesn't close because the weather's nice.",
    done: "That was... pleasant. Don't tell anyone.", home: "I have reports. I always have reports.",
    town: "Back to the paperwork. Joy.", forest: "This was all thin land on my maps. Look at it now.", deepwood: "Nobody has surveyed this properly. I'm going to.",
    camp: "A lit hearth. That changes the classification.", ruin: "Even an abandoned house is supposed to be on the register.", ford: "Wet feet. Wonderful.", hollow: "The readings here are still off, but they're closer to normal than last week.", hollowBram: "I never met him. I have read every page of his file now. It isn't enough.", knoll: "I can see the Bureau roof. It needs mending.",
    fight: ["Competent. I'll note it.", "That was not in the risk assessment."],
  },
  percy: {
    yes: ["An expedition! Splendid. I'll lead. No, you lead.", "At once! Is there a form?"], no: "I'm on duty, I'm afraid. Very important duty. Mostly forms.",
    done: "Thank you! I shall write it up.", home: "I must report in. I'm sure someone's wondering where I am.",
    town: "Civilisation! And paving.", forest: "Is that a wolf? That's a bush. Carry on.", deepwood: "Has it always been this dark in here?",
    camp: "A campsite! Is it too early to stop for the night?", ruin: "Historic! I should sketch it.", ford: "My boots. My good boots.", hollow: "...Was this where it happened?", knoll: "You can see the whole county from here! Well, most of it.",
    fight: ["Well fought! I was about to help.", "Bravo! I'll put it in the report."],
  },
  sable: {
    yes: ["Fine. Keep up.", "...Lead, then."], no: "No.",
    done: "Hm.", home: "Watch starts soon. I'm going.",
    town: "Crowds.", forest: "The wood's calmer than it was.", deepwood: "Old names in these trees. Don't read them aloud.",
    camp: "Warm. Don't get used to it.", ruin: "I wonder what drove them out.", ford: "Cross quickly.", hollow: "I watched this place for a long time.", knoll: "Good sight-lines.",
    fight: ["That was sloppy, but it worked.", "You're getting better."],
  },
  // The team (step 4f): they come into gates and rifts too. `resting`: after a fall; `tired`: no shared meal.
  jessamy: {
    yes: ["I'm off duty, so I can come along. And yes, the halberd comes too.", "Logged: accompanying an Ascendant. Lead on."], no: "I'm on duty. I can't leave the arch unguarded.",
    resting: "Bastian's put me on light duties until the day after tomorrow.", tired: "I missed supper and I'm in no shape to fight. I'd only get in your way.",
    done: "Dismissed already? Thank you. I enjoyed that more than I expected.", home: "I need to get back for my nine o'clock rounds.",
    town: "Everything in order. Mostly.", forest: "I know every lamp along this road.", deepwood: "The other wardens turned back at the second stone. I kept going.",
    camp: "Burners kept a tidy camp. I approve.", ruin: "No one left to file a report.", ford: "The old watch used to patrol this ford.", hollow: "...Stand easy.", knoll: "Good line of sight. You could hold this.",
    fight: ["We held the line. Who's next?", "I'll put in a good word for you in my report."],
  },
  rhea: {
    yes: ["We split the bounty evenly. You can count it.", "Fine. Keep up."], no: "My numbers don't add up. Ask me again later.",
    resting: "I'm still recovering from that fight. Spare me the lecture.", tired: "I'm worn out. Ask me again tomorrow.",
    done: "Good hunting. Let's count what we earned.", home: "I'm heading back to the inn. I'll finish the accounts before bed.",
    town: "Too many people who know my name.", forest: "The bounties out here barely cover my meals.", deepwood: "I usually have these woods to myself in the mornings.",
    camp: "Warm. I'd sleep here if I slept.", ruin: "A whole family lived here once. I can't find a single name in the records.", ford: "South's that way. Don't look at me like that.", hollow: "That tear was big. You closed it.", knoll: "You can't see Gullhaven from here. I checked.",
    fight: ["Mine. ...Ours. Fine.", "Count that one. I didn't."],
  },
};

// Step 4g: walking-out lines for the women who had none are kept in their heart files (talk/hearts/).
for (const h of HEART_FILES) if (h.company && !COMPANY_LINES[h.id]) COMPANY_LINES[h.id] = h.company;
