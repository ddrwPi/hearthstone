// Out in the land (WORLD_PLAN.md §6, layer 4, and §7; step 4d). Who goes out of town, when, and what they say.
// Every line, hour, day and price here is a placeholder for Drew.
import { HEART_FILES } from './talk/hearts/index.js'; // step 4g: walking-out lines for the women who had none

// ---- Visitors: once an area's hearth is lit, people go there on their day (systems/outings.js). `at` is a
// waypoint on that map, `face` the way they look while there, `pose: 'work'` their working pose. `until` the hour
// they head home. `when(save)` any further condition.
export const VISITS = {
  garrick: { map: 'forest', at: 'ford_bank', face: 'left', days: ['Hearth'], from: 8, until: 12, what: 'fishing, badly' }, // before the wood is lit he fishes the town pond (his routine)
  hollis: { map: 'forest', at: 'camp_fire', face: 'down', pose: 'work', days: ['Ember'], from: 9, until: 15, what: 'hauling timber', sells: { item: 'wood', n: 5, gold: 30 } },
  wren: { map: 'forest', at: 'wood_road', face: 'left', pose: 'work', afterTremor: true, from: 10, until: 15, what: 'measuring the tremor for the Book of Tremors' },
  tobin: { map: 'forest', at: 'hollow_cairn', face: 'left', days: ['Star'], from: 10, until: 13, what: 'sitting by the cairn', when: (s) => (s.land?.hollow?.stones || 0) >= 1 && !!s.flags?.warden_defeated && !!s.flags?.bram_known }, // he keeps Bram company: only once the town knows whose cairn it is (Ch 2)
  sable: { map: 'forest', at: 'hollow_edge', face: 'up', pose: 'work', from: 18, until: 20, what: 'watching the sky', leaveAfter: 2, when: (s) => !!s.flags?.ch1_done },
  // Rhea hunts the Deepwood before dawn till four, every day but Sun and Gale (step 4f). `anyway`: whether or not its hearth is lit.
  rhea: { map: 'deepwood', at: 'rhea_watch', face: 'left', pose: 'work', days: ['Moon', 'Ember', 'Root', 'Hearth', 'Star'], from: 7, until: 15, what: 'tracking, and writing it down', anyway: true, when: (s) => !!s.flags?.rhea_rift },
};

// What they say when you find them there: in place of their usual first line, once a visit.
export const VISIT_LINES = {
  garrick: ["Don't. Say. Anything. They were biting a minute ago.", "Fishing's like forging. Patience, heat, and lying about it afterward.", "Caught one this long. Threw it back. Out of respect."],
  hollis: ["Burners' camp's a good place now the hearth's lit. Warm hands, honest work.", "Timber for the town. Want a load? Five for thirty, and I'll not haggle."],
  wren: ["Shh! I'm measuring! Well. Guessing. Carefully.", "Book of Tremors, page nine. That one was a four. Maybe a five."],
  tobin: ["Thought I'd keep him company a while. He was never one for sitting alone.", "Seven stones. Good number. Maisie would've said so."],
  sable: ["Sky's clear. Rift's quiet. I come here to check both.", "You followed me. Don't make it a habit."],
  rhea: ["Tracks. Hound, two days old. Writing it down.", "You came out here on purpose? ...Fine. Stand downwind."],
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

// What a friend says: asked and willing, asked and not free, sent home, going home at their hour, and as you go.
// Place lines are keyed by map (said on arriving) and by Bram's-map mark (said when you pass near it), once an
// outing each. `fight` after you finish a fight near them.
export const COMPANY_LINES = {
  garrick: {
    yes: ["Forge can cool for a day. Lead on.", "Aye. My knees could use the walk."], no: "Not today. Iron waits for no one, and neither do my orders.",
    done: "Good walk. Same again sometime.", home: "Light's going. I'll head back before Tobin sends a search party.",
    town: "Town looks smaller from the road, doesn't it.", forest: "Smell that? Charcoal. Someone's been burning proper.", deepwood: "Old trees. Older than the forge. Older than my grudges.",
    camp: "The burners made good charcoal here, once. Might again.", ruin: "Merrow house. Good timbers, gone soft.", ford: "Cold water. Good for quenching. And feet.", hollow: "Something old went down here. You can feel it in your teeth.", hollowBram: "...Rest easy, old man.", knoll: "You can see the forge smoke from here. That's mine, that is.",
    fight: ["Not bad. Elbow higher next time.", "Ha! Still got it. Well. You've got it."],
  },
  lio: {
    yes: ["Oh, yes! I need moonpetal anyway. And air.", "A walk? I'll bring the bag. You'll need the bag."], no: "I can't today. Someone's coming in with a rash I promised to look at.",
    done: "Thank you. I'd forgotten what the wood smells like.", home: "I should get back to the shop. Mind your cuts.",
    town: "Back among chimneys.", forest: "So much growing here. Half of it useful, half of it will make you very sorry.", deepwood: "The air's thick here. Like old medicine.",
    camp: "Ash is good for the soil. The burners knew that.", ruin: "Someone grew herbs by that wall. You can still see the beds.", ford: "Watercress! No, don't eat it raw.", hollow: "It's healing. Slowly. Like anything.", knoll: "Oh, look how far you can see.",
    fight: ["Hold still, let me look. ...Fine. You're fine.", "That's going to bruise. Good. Bruises mean blood's moving."],
  },
  tobin: {
    yes: ["A walk? At my age? ...Go on, then.", "Let me fetch my hat. The good one."], no: "Shop won't mind itself, more's the pity.",
    done: "That'll do these old legs. Thank you, dear.", home: "I'll be getting back. Shop won't mind itself.",
    town: "Home. Always looks better coming back to it.", forest: "Maisie and I walked here, courting. Long time ago.", deepwood: "Never came this deep. Never had cause to.",
    camp: "We bought charcoal off the burners for the stove, once.", ruin: "The Merrows. Kept bees. Lovely honey.", ford: "Mind the stones, they're slippier than they look.", hollow: "Bram walked out this way, the night he went. I come and look, sometimes.", hollowBram: "Hello, Bram. Brought you a visitor.", knoll: "Now that's a view worth the walk.",
    fight: ["Goodness! Well. You do that very well.", "My heart can't take much of that."],
  },
  hollis: {
    yes: ["Shield's on. Let's go.", "Aye. Two's safer than one out there."], no: "Not today. Promised a hand with a roof.",
    done: "Good company. Call on me again.", home: "I'll head in. Garrick'll have kept me a seat.",
    town: "Back in the walls.", forest: "Keep the shield side to the trees. Old habit.", deepwood: "Quiet. Too quiet, I'd have said once.",
    camp: "Good timber here. Burners knew their business.", ruin: "Could patch that roof in a week, given the wood.", ford: "Ford's shallow. Still, step where I step.", hollow: "Quiet here now. Wasn't, before you.", hollowBram: "...A proper cairn, that. Or it will be.", knoll: "Good lookout. You'd see trouble coming.",
    fight: ["Clean. I'll take that.", "Stay behind me next time. Or don't, you seem fine."],
  },
  mira: {
    yes: ["My day off. I suppose a walk counts as rest.", "Fine. But I'm taking notes."], no: "The Bureau doesn't close because the weather's nice.",
    done: "That was... pleasant. Don't tell anyone.", home: "I have reports. I always have reports.",
    town: "Back to the paperwork. Joy.", forest: "This was all thin land on my maps. Look at it now.", deepwood: "Nobody has surveyed this properly. I'm going to.",
    camp: "A lit hearth. That changes the classification.", ruin: "Unregistered dwelling. Abandoned, but unregistered.", ford: "Wet feet. Wonderful.", hollow: "The readings here are still wrong. Less wrong than last week.", hollowBram: "I never met him. I have read every page of his file now. It isn't enough.", knoll: "I can see the Bureau roof. It needs mending.",
    fight: ["Competent. I'll note it.", "That was not in the risk assessment."],
  },
  percy: {
    yes: ["An expedition! Splendid. I'll lead. No, you lead.", "At once! Is there a form?"], no: "I'm on duty, I'm afraid. Very important duty. Mostly forms.",
    done: "Thank you! I shall write it up.", home: "I must report in. I'm sure someone's wondering where I am.",
    town: "Civilisation! And paving.", forest: "Is that a wolf? That's a bush. Carry on.", deepwood: "Rather dark. Rather. Dark.",
    camp: "A camp! We should make camp. Should we make camp?", ruin: "Historic! I should sketch it.", ford: "My boots. My good boots.", hollow: "...Was this where it happened?", knoll: "One can see the whole county! Well. Some of it.",
    fight: ["Well fought! I was about to help.", "Bravo! I'll put it in the report."],
  },
  sable: {
    yes: ["Fine. Keep up.", "...Lead, then."], no: "No.",
    done: "Hm.", home: "Watch starts soon. I'm going.",
    town: "Crowds.", forest: "The wood's calmer than it was.", deepwood: "Old names in these trees. Don't read them aloud.",
    camp: "Warm. Don't get used to it.", ruin: "People lived here. Then they didn't.", ford: "Cross quickly.", hollow: "I watched this place for a long time.", knoll: "Good sight-lines.",
    fight: ["Sloppy. Effective.", "You're getting better."],
  },
  // The team (step 4f): they come into gates and rifts too. `resting`: after a fall; `tired`: no shared meal.
  jessamy: {
    yes: ["Off duty is off duty. I'll come. Halberd's regulation, before you ask.", "Logged: accompanying an Ascendant. Lead on."], no: "On duty. The arch doesn't hold itself.",
    resting: "I'm on light duties. Doctor's orders. Bastian's orders. Day after tomorrow.", tired: "I didn't eat. I'm not fit. I'd only be in your way.",
    done: "Dismissed? Good. Thank you. That was... fine. It was fine.", home: "Nine o'clock. I have a round. Don't ask.",
    town: "Everything in order. Mostly.", forest: "Wood road. I know it to the last lamp.", deepwood: "Past the second stone. Wardens turned back here once. I didn't.",
    camp: "Burners kept a tidy camp. I approve.", ruin: "No one left to file a report.", ford: "Ford's within the old watch's round. Was.", hollow: "...Stand easy.", knoll: "Good line of sight. You could hold this.",
    fight: ["Held. Next.", "That's in the report. Favourably."],
  },
  rhea: {
    yes: ["Half each. Count it.", "Fine. Keep up."], no: "Not now. Count's off. Ask me later.",
    resting: "Mending. I took too much. You'll say I told you so. Don't.", tired: "I'm thin today. Like I've been wrung out. Tomorrow.",
    done: "Good hunting. Count it.", home: "Inn. Book. Bed. In that order.",
    town: "Too many people who know my name.", forest: "Soft wood. Nothing in it pays.", deepwood: "My wood. Mornings, anyway.",
    camp: "Warm. I'd sleep here if I slept.", ruin: "Someone's whole family. Gone off the page.", ford: "South's that way. Don't look at me like that.", hollow: "That tear was big. You closed it.", knoll: "You can't see Gullhaven from here. I checked.",
    fight: ["Mine. ...Ours. Fine.", "Count that one. I didn't."],
  },
};

// Step 4g: walking-out lines for the women who had none are kept in their heart files (talk/hearts/).
for (const h of HEART_FILES) if (h.company && !COMPANY_LINES[h.id]) COMPANY_LINES[h.id] = h.company;
