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
  tobin: { map: 'forest', at: 'hollow_cairn', face: 'left', days: ['Star'], from: 10, until: 13, what: 'sitting by the cairn', when: (s) => (s.land?.hollow?.stones || 0) >= 1 && !!s.flags?.warden_defeated && !!s.flags?.lantern_returned }, // stay in town until you've talked with him and collected Bram's lantern
  sable: { map: 'forest', at: 'hollow_edge', face: 'up', pose: 'work', from: 18, until: 20, what: 'watching the sky', leaveAfter: 2, when: (s) => !!s.flags?.ch1_done },
  // Rhea hunts the Deepwood before dawn till four, every day but Sun and Gale (step 4f). `anyway`: whether or not its hearth is lit.
  rhea: { map: 'deepwood', at: 'rhea_watch', face: 'left', pose: 'work', days: ['Moon', 'Ember', 'Root', 'Hearth', 'Star'], from: 7, until: 15, what: 'tracking, and writing it down', anyway: true, when: (s) => !!s.flags?.rhea_rift },
};

// What they say when you find them there: in place of their usual first line, once a visit.
export const VISIT_LINES = {
  garrick: ["Shh. They were biting a minute ago.", "I can stand by a hot forge all day, but ten minutes waiting for a bite drives me mad.", "I caught one this long. Had to throw it back out of respect."],
  hollis: ["I can feel my fingers again now you've got that campfire going.", "Need timber? I'll do you five pieces for forty-five gold."],
  wren: ["See this crack? I'm measuring how far it spread in yesterday's tremor.", "Yesterday's tremor was a four. Looking at these fallen branches, I might make it a five."],
  tobin: ["Thought I'd keep Bram company a while. He was never one for sitting alone.", "Maisie always said seven was lucky. A good number of stones for Bram's cairn, I reckon."],
  sable: ["I keep checking for that violet light. So far, nothing.", "I come out here for an hour or two away from the gate. Keep it to yourself."],
  rhea: ["See the tracks by that root? Hound, two days ago.", "You came out here on purpose? ...Fine. Stand downwind."],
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
  lio: ["Wait! We're supposed to go back together.", "We go back together. I'm not walking this wood alone.", "Please don't joke. Stay where I can see you."],
  anyone: ["Not yet. Let's finish this first."],
};

// What a friend says: asked and willing, asked and not free, sent home, going home at their hour, and as you go.
// Place lines are keyed by map (said on arriving) and by Bram's-map mark (said when you pass near it), once an
// outing each. `fight` after you finish a fight near them.
export const COMPANY_LINES = {
  garrick: {
    yes: ["The forge can cool for a bit. Lead on.", "Aye. My knees could use the walk."], no: "Can't today. I've got orders to finish.",
    done: "Good walk. Same again sometime.", home: "Time I got back. Tobin's probably looking for me.",
    town: "Town looks smaller from the road, doesn't it?", forest: "Smell that charcoal? Someone out here knows how to fire a kiln.", deepwood: "I could fit my whole forge inside that trunk.",
    camp: "They used to make good charcoal here. Maybe they will again.", ruin: "That's the Merrows' old place. Shame the timbers have gone soft.", ford: "This water's cold enough to quench a blade. Feels good on my feet, too.", hollow: "That place makes my teeth ache. Even from here.", hollowBram: "...Rest easy, old man.", knoll: "See that smoke over the rooftops? That's my forge.",
    fight: ["Not bad. Elbow higher next time.", "Aye, that's how you follow through!"],
  },
  lio: {
    yes: ["Oh, yes! Let me grab my herb bag.", "A walk? I'll bring the bag. You'll need the bag."], no: "I can't today. Someone's coming in with a rash I promised to look at.",
    done: "Thanks for the company! I'd best get back.", home: "I should get back to the shop. Mind your cuts.",
    town: "I can see the chimneys again!", forest: "Half the plants in this wood are useful. Pick the wrong half and you'll regret it.", deepwood: "Do you smell that? Like the inside of my medicine chest.",
    camp: "Ash is good for the soil. The burners knew that.", ruin: "Someone grew herbs by that wall. You can still see the beds.", ford: "Watercress! That'd be lovely in soup.", hollow: "The trees grow crooked here. Even the little ones.", knoll: "Oh, look how far you can see.",
    fight: ["Hold still. I want to check you for cuts.", "That was close! How are you feeling?"],
  },
  tobin: {
    yes: ["A walk? At my age? ...Go on, then.", "Let me fetch my hat. The good one."], no: "Shop won't mind itself, more's the pity.",
    done: "That'll do these old legs. Thank you, dear.", home: "I'll be getting back. Shop won't mind itself.",
    town: "Funny how much nicer home looks on the way back.", forest: "Maisie and I used to walk here when we were courting.", deepwood: "Maisie and I used to turn back well before this.",
    camp: "We bought charcoal off the burners for the stove, once.", ruin: "The Merrows kept bees here. Best honey I ever tasted.", ford: "Mind those stones. They're more slippery than they look.", hollow: "I used to come looking for Bram in these woods. Never found so much as a footprint.", hollowBram: "Hello, Bram. Brought you a visitor.", knoll: "Now that's a view worth the walk.",
    fight: ["Goodness! Where did you learn to fight like that?", "Give a man some warning next time!"],
  },
  hollis: {
    yes: ["Shield's on. Let's go.", "Aye. Two's safer than one out there."], no: "Not today. I promised I'd help mend a roof.",
    done: "I enjoyed the company. Let's do this again.", home: "I'll head in. Garrick'll have kept me a seat.",
    town: "Back in the walls.", forest: "Keep the shield side to the trees. Old habit.", deepwood: "Quiet, isn't it? Keep an eye on the trees.",
    camp: "Good timber here. Burners knew their business.", ruin: "Could patch that roof in a week, given the wood.", ford: "Ford's shallow. Still, step where I step.", hollow: "Stay close. I don't like the look of this place.", hollowBram: "I wish I'd known Bram better.", knoll: "Good lookout. You'd see trouble coming.",
    fight: ["Good hit!", "I was going to tell you to stay behind me. Looks like you had it covered."],
  },
  mira: {
    yes: ["I can leave the forms for a bit. Where to?", "Fine. But I'm taking notes."], no: "I'd love to, but I've got work to finish.",
    done: "Thanks for getting me away from my desk.", home: "I have reports. I always have reports.",
    town: "Back to the paperwork. Joy.", forest: "I spend so much time looking at maps of this wood. The trees are taller than I imagined.", deepwood: "Nobody has surveyed this properly. I'm going to.",
    camp: "I should mark this camp on the Bureau map.", ruin: "Even an abandoned house is supposed to be on the register.", ford: "Wet feet. Wonderful.", hollow: "My instruments always give strange readings here.", hollowBram: "Ten years he spent here, and all we had on file was 'absent'.", knoll: "I can see the Bureau roof. It needs mending.",
    fight: ["You made that look easy!", "That was not in the risk assessment."],
  },
  percy: {
    yes: ["An expedition! Splendid. I'll lead. No, you lead.", "At once! I'll bring my notebook."], no: "I'm on duty, I'm afraid. Very important duty. Mostly forms.",
    done: "Thank you! I shall write it up.", home: "I must report in. I'm sure someone's wondering where I am.",
    town: "Civilisation! And paving.", forest: "Is that a wolf? That's a bush. Carry on.", deepwood: "Has it always been this dark in here?",
    camp: "A campsite! Is it too early to stop for the night?", ruin: "I ought to sketch this place for my report.", ford: "My boots. My good boots.", hollow: "Is this where you closed the Crimson Rift?", knoll: "You can see the whole county from here! Well, most of it.",
    fight: ["Well fought! I was about to help.", "Bravo! I'll put it in the report."],
  },
  sable: {
    yes: ["Fine. Keep up.", "...Lead, then."], no: "No.",
    done: "Hm.", home: "I'm due back at the gate.",
    town: "Crowds.", forest: "I can hear birds in the wood again.", deepwood: "Old names in these trees. Don't read them aloud.",
    camp: "You can still smell the charcoal.", ruin: "I wonder what drove them out.", ford: "Cross quickly.", hollow: "I watched this place for a long time.", knoll: "Good sight-lines.",
    fight: ["That was sloppy, but it worked.", "You're getting better."],
  },
  // The team (step 4f): they come into gates and rifts too. `resting`: after a fall; `tired`: no shared meal.
  jessamy: {
    yes: ["I'm off duty. Let me get my halberd.", "I'll log it as an escort. Lead on."], no: "I'm on duty. I can't leave the arch unguarded.",
    resting: "Bastian's put me on light duties. No fighting until I'm fit again.", tired: "I missed supper and I'm in no shape to fight. I'd only get in your way.",
    done: "Off you go, then. I enjoyed that.", home: "I need to get back for my nine o'clock rounds.",
    town: "Everything in order. Mostly.", forest: "I know every lamp along this road.", deepwood: "The other wardens turned back at the second stone. I kept going.",
    camp: "Burners kept a tidy camp. I approve.", ruin: "You can still make out where the front steps were.", ford: "The old watch used to patrol this ford.", hollow: "Keep your distance from the edge.", knoll: "Good line of sight. You could hold this.",
    fight: ["We held the line. Who's next?", "I'll put in a good word for you in my report."],
  },
  rhea: {
    yes: ["We split the bounty evenly. You can count it.", "Fine. Keep up."], no: "I'm still working out what the Bureau owes me. Ask me later.",
    resting: "Still sore from that fight. I need more rest.", tired: "I'm worn out. Ask me again tomorrow.",
    done: "Right. I'll see you back at the inn.", home: "I'm heading back to the inn. I'll finish the accounts before bed.",
    town: "Too many people who know my name.", forest: "The bounties out here barely cover my meals.", deepwood: "I usually have these woods to myself in the mornings.",
    camp: "Looks dry enough to sleep here.", ruin: "See the old hives? The Merrows kept bees here.", ford: "South's that way. I check the river when I lose my bearings.", hollow: "Hard to believe there was a rift here.", knoll: "You can't see Gullhaven from here. I checked.",
    fight: ["Half each, as agreed.", "Did you get that one? I'm keeping count."],
  },
};

// Step 4g: walking-out lines for the women who had none are kept in their heart files (talk/hearts/).
for (const h of HEART_FILES) if (h.company && !COMPANY_LINES[h.id]) COMPANY_LINES[h.id] = h.company;
