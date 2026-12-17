// Goldie Moray, 29, runs the Animal Shelter. Loud, laughing, covered in fur. Kestrel Ford; the little sister of Tess
// Moray, one of the Kestrel Four (that name is kept back until Ch 5). The Bureau told her Tess deserted; she has never
// believed it. Helps Jory smuggle animals and people. Garrick avoids her and she thinks he's rude (story/townsfolk.md).
// Bondable from 4e; heart events wait for 4g. Love interest: 4g. The dogs wait for art. Placeholders for Drew.
export default {
  id: 'goldie',
  gossipDelay: 1,
  temper: { bright: 7, fine: 3, low: 1, busy: 4 },

  beats: [
    { id: 'goldie_why', gate: { 'npc.talks': '>=3' },
      say: "Every animal here was left behind by somebody in a hurry. I'm not in a hurry.",
      more: ["When we came west there were dogs running beside the carts for miles. Nobody had room. I had a bit of room. Then I had a lot less room.",
        "Ten years on and they're still coming. Not from Kestrel Ford now. From everywhere the gates open."],
      bark: "Not in a hurry." },
    { id: 'goldie_tess', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "I had a sister. Have. I don't know which. The Bureau says she ran. I say Tess never ran from anything in her life, including me.",
      more: ["Every year I write and ask for her file. Every year they say it's sealed. Every year I write again. I've very good handwriting now.",
        "Sorry. Big feelings, small shelter. Want to hold a puppy? Holding a puppy fixes most things."],
      bark: "She never ran." },
  ],

  react: [
    { id: 'goldie_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, cooldown: 7,
      say: "You've got an animal with you! Come here, you. Is it eating? Is it sleeping indoors? It's sleeping indoors. Say it's sleeping indoors." },
    { id: 'goldie_react_kill', when: { 'npc.knows.kill': ['saw', 'heard'] }, cooldown: 7,
      say: "The thing in the Crimson Rift, I hear. Whatever it was, it isn't now. I'm glad. I'm also going to sit down." }, // kill news is only the Warden (systems/memory.js)
  ],

  situational: [
    { id: 'goldie_hearth', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day! Every dog in the shelter through the plaza at once. It's chaos. It's the best hour of the week. Grab a lead!" },
    { id: 'goldie_market', when: { 'time.weekday': 'Sun' },
      say: "Adoption stall! Two cats, a goat with opinions and a three-legged terrier called Admiral. He's very brave. He's very loud." },
    { id: 'goldie_clinic', when: { 'time.weekday': 'Root' },
      say: "Root-day. Lio looks at my patients. She's better with a sick ferret than half the healers in the north are with people." },
    { id: 'goldie_shut', when: { 'town.open.residential': '!' },
      say: "The shelter's behind that gate and the gate's shut, so I walk them out here in shifts. Yes, I have a key. No, the animals don't." },
    { id: 'goldie_rain', when: { 'time.weather': 'rain' },
      say: "Rain! Wet dog, wet cat, wet goat. My whole life smells of wet. I love it. Don't tell anyone." },
  ],

  greet: [
    { id: 'goldie_greet_first', when: { 'npc.met': '!' }, say: "Hi! Goldie! Animal Shelter! You've got a kind face and empty hands, which is the perfect combination for holding a cat." },
    { id: 'goldie_greet_late', when: { 'time.hour': '>=20' }, say: "Late walk! The night dogs like you. Well. They like everyone. But they like you." },
    { id: 'goldie_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again! Admiral will be thrilled. He's always thrilled. It's his whole personality." },
    { id: 'goldie_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Walk and talk! Somebody's eaten a boot and it isn't the somebody I thought." },
    { id: 'goldie_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hey. Lost an old one last night. In his sleep, by the stove. Best way. Still. Hey." },
    { id: 'goldie_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Guess who got adopted! Guess! You won't! The goat!" },
  ],

  smalltalk: [
    { id: 'goldie_chat_hurry', say: "Every animal here was left behind by somebody in a hurry. I'm not in a hurry." },
    { id: 'goldie_chat_garrick', say: "The blacksmith crosses the street when he sees me. Ten years. I've never said a word to him. I think he's just rude." },
    { id: 'goldie_chat_kit', say: "Kit Whitlock asks for a dog every single week. One day I'm going to say yes, and Sunny is going to kill me." },
    { id: 'goldie_chat_jory', say: "Jory and I have an arrangement. He finds strays on the road. Some of them are dogs. I don't ask about the others." },
    { id: 'goldie_chat_names', say: "I name them all. Admiral, Biscuit, Mrs Puddle, the Duke. If you adopt, you can rename them. They won't answer to it, but you can." },
    { id: 'goldie_chat_heart', when: { 'npc.hearts': '>=3' }, say: "You know what you are? A stray that found a house. I can always tell. It's in how you look at doors." },
    { id: 'goldie_low_1', mood: 'low', say: "Some days the shelter's too full and the cupboard's too empty. Then somebody brings a sack of oats and I cry in the yard. It's fine. It's a good yard." },
  ],

  about: {
    garrick: [{ id: 'goldie_about_garrick', say: "Garrick? Big, grey, cross. Looks at me like I owe him money. I don't! I checked!" }],
    lio: [{ id: 'goldie_about_lio', say: "Lio's the only person in town I'd trust with Admiral. That's the highest praise I have." }],
    jory: [{ id: 'goldie_about_jory', say: "Jory's my partner in crime. Not real crime. Animal crime. That's not a real thing. Forget I said crime." }],
  },
  topicNames: { jory: 'Jory Tallow' },

  barks: [
    { id: 'goldie_bark_heel', say: "Heel! HEEL! Fine, don't." },
    { id: 'goldie_bark_hi', say: "Hiii!" },
    { id: 'goldie_bark_admiral', say: "Admiral, no!" },
  ],
};
