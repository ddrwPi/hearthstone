// Supper at the house (HOUSE_PLAN.md §4): what people say when asked, at the gate, at the table and the day after.
// The engine is src/systems/supper.js; tools/talk_lint.mjs checks this file. Text only: nothing here is voiced.
//
// All of it can play in Chapter 1 (Sable's from the day the chapter ends), so the rules of TALK_SYSTEM.md §13
// hold: people say only what they know at the start (story/characters.md), no Chapter 2 names, and a private
// evening never tells what that person's heart events at 5 and 7 are saved for. One guest is a private evening
// and they notice; with Tobin it is family (he is kin only). The day after, the town's lines about supper are
// in each person's own talk file (`*_react_supper_*`).
//
// Shapes. A person's entry may give any of these; what it leaves out comes from `any`:
//   accept, busy, arrive, seated, alone, stood : lists of lines; one is picked by the day
//   taste: { love, like, neutral, dislike }     : lists of lines, said when the dish is set down (any dish)
//   private: [scene, scene, scene]              : one guest only; by hearts 3-4, 5-6, 7 and up
// A scene is a list of [speaker, text]. In the shared scenes of `any` and `pairAny` the speaker 'guest' is the
// one guest, and 'a' and 'b' are the two people of a pair. 'narrator' and 'player' are themselves.
export const SUPPER = {
  // ---------------------------------------------------------------- Mira
  // Apologetic run-on sentences, Bureau phrases as jokes, sudden flat honesty.
  mira: {
    accept: [
      "Supper? At your house? I'd have to check my... no. No, I wouldn't. Yes. Six. I'll bring nothing, because I'll panic about what to bring.",
      "Is this a formal invitation? There's a form for those. I'm joking. There really is one, though. Yes. Six o'clock.",
    ],
    busy: [
      "Oh, I can't tonight, I'm so sorry, the district returns are due and they're all wrong and half of that is me. Ask me again? Please do ask again.",
      "Not tonight. I'm sorry. It's a desk night. Ask me tomorrow and I'll say yes before you've finished the sentence.",
    ],
    arrive: ["I'm early. I know I'm early. I walked round the plaza twice so as not to be, and it didn't work."],
    seated: ["I've sat down. Is that all right? I didn't take the armchair. It looked spoken for."],
    alone: ["Oh. It's just me. I assumed there'd be... that's fine. That's fine! I've gone red. Please disregard the red."],
    taste: {
      love: ["You made this? I'm required to declare gifts over a certain value. I'm not declaring this. I'm eating it."],
      like: ["This is lovely. I mean it. I'd tell you if it wasn't. I'd apologise first, but I'd tell you."],
      neutral: ["Thank you. It's good to eat something that didn't come out of my desk drawer."],
      dislike: ["It's... very. It's very. I'm going to finish it, and you're going to let me, and we'll say no more."],
    },
    private: [
      [['mira', "I eat lunch by the fountain every day, did you know? Twelve to one. Alone. It isn't sad. I've decided it isn't."],
        ['mira', "This is different, though. Somebody set a place. I keep looking at the plate as if it might be for someone else."],
        ['narrator', 'She straightens her fork so it lies square to the edge of the table, and catches herself doing it.'],
        ['mira', "Sorry. Habit. Everything on my desk is square to something."],
        ['mira', "Ask me again. Not out of politeness. I can tell the difference. It's most of my job."]],
      [['mira', "Can I say something that isn't Bureau business? None of this is Bureau business. That's what I like about it."],
        ['mira', "At the desk I know what everybody is. Rank, district, date of assessment. I could recite yours in my sleep."],
        ['mira', "Here I don't know what you are. I've looked. There isn't a column for it."],
        ['narrator', 'The fire shifts. She watches it for a while with her chin in her hand.'],
        ['mira', "My mother used to say a house tells you who lives in it before they open their mouth. This one's saying nice things. I'm choosing to believe it."],
        ['mira', "I'm staying for the washing-up. That isn't an offer. It's a ruling."]],
      [['mira', "I haven't apologised once this evening. Have you noticed? I've been counting. It's a personal record."],
        ['mira', "I think it's the room. Nobody has ever been ranked in this room. You can feel it."],
        ['narrator', 'She reaches across and moves your cup an inch nearer to you, for no reason, and leaves her hand on the table.'],
        ['mira', "If the Bureau asked where I was tonight, I'd tell them. In full. I'd attach a statement."],
        ['mira', "“The assessor was exactly where she wanted to be.” Let them file that."],
        ['mira', "...Don't say anything. I'll only apologise, and then I'll have to start the count again."]],
    ],
    stood: [
      "I was at your gate at six. I'd like it noted that I was on time. I'd like it noted somewhere other than a form.",
      "I waited until nine. I counted your fence posts twice and got two different answers. I'm not upset. I'm informing you.",
    ],
  },

  // ---------------------------------------------------------------- Garrick
  // Short sentences, smithing metaphors, deflection.
  garrick: {
    accept: [
      "Supper. ...Fine. Six. Don't make a thing of it.",
      "You cooking? Then I'll come. Tobin's soup has had ten years' head start. Let's see what you've got.",
    ],
    busy: [
      "Can't. Got a blade in the fire that won't wait. Steel doesn't keep supper hours.",
      "Not tonight. Hands are full and my temper's short. Ask when one of those changes.",
    ],
    arrive: ["Banked the forge early. Don't read anything into it."],
    seated: ["Table's level. Whoever built this house owned a plumb line. More than I can say for the Bureau."],
    alone: ["Just me. Hm. Thought it'd be a crowd. I don't do well in a crowd. This is better. Don't tell anyone I said that."],
    taste: {
      love: ["...Who told you? Nobody told you. Hm. This is right. This is exactly right."],
      like: ["Good. Honest food. I'll have what's left, if nobody's claiming it."],
      neutral: ["It's food. I've eaten worse off an anvil."],
      dislike: ["Not for me. I'll eat it. A man who leaves food hasn't been hungry enough."],
    },
    private: [
      [['garrick', "Don't eat at tables much. I eat standing, at the forge. Food tastes of coal. You stop noticing."],
        ['narrator', 'He turns his cup a quarter turn on the table, looks at it, and turns it back.'],
        ['garrick', "This is all right. Quiet. Nobody wanting a thing mended."],
        ['garrick', "You hold a spoon better than you hold a sword. That's not praise. That's where the bar is."],
        ['garrick', "Ask again, if you like. I'll likely say yes. I'll complain first."]],
      [['garrick', "Used to eat with a crew. Same seats every night. You get so you know who'll reach for the salt."],
        ['garrick', "Haven't sat down to supper since. Didn't think I'd missed it."],
        ['narrator', 'He looks at the empty places round the table as though counting them, and then at you.'],
        ['garrick', "One's enough. One's plenty. A full table's a lot of people to lose."],
        ['garrick', "...Forget I said that. Pass the salt. I can reach it. Pass it anyway."]],
      [['garrick', "You know what a weld is? Two pieces, heated till neither's sure where it ends. Then you hit it."],
        ['garrick', "Done right, it's stronger than the bar either side. Done wrong, it lets go when you need it."],
        ['garrick', "I keep looking at this. You, this house, an old smith at your table. Looking for the flaw in it."],
        ['narrator', "He doesn't finish. He eats slowly, the way a man eats who has decided to stay."],
        ['garrick', "Can't find one. Makes me nervous. I'll keep looking. Might take years."]],
    ],
    stood: [
      "Stood at your gate till nine. Banked the forge for nothing. Don't do it twice.",
      "Came at six. You didn't. I've had worse evenings. Not many where I'd washed first.",
    ],
  },

  // ---------------------------------------------------------------- Lio
  // Fast, self-interrupting, full of plant tangents. Home before dark, always; supper ends after it.
  lio: {
    accept: [
      "Supper? Yes! Yes. Wait, what time? Six? It's still light at six. Yes! You're cooking, so I'll bring nothing. I'll bring flowers. Flowers aren't food. Mostly.",
      "Oh! I'd love to. I never get asked anywhere. I think people assume I'm busy, and I am, but not at six.",
    ],
    busy: [
      "I can't, I'm so sorry, I've three poultices on and one of them is at the stage where it either works or catches fire. Another night?",
      "Not tonight! It's my foraging night and I have to be back before dark, which means leaving before dark, which means now, nearly. Ask me again!",
    ],
    arrive: ["I'm here! I left a lamp lit at home for coming back. Two lamps. It's fine. It's a very short walk."],
    seated: ["Your windowsill gets the light all morning. You could grow anything on that. I'm not hinting. I'm hinting a bit."],
    alone: ["Oh, it's... is it just us? I thought it'd be everyone. I talk less when it's everyone. I mean more. I mean... I'll stop."],
    taste: {
      love: ["Oh! Oh, this is... how did you know? Did I say? I must have said. I say everything."],
      like: ["This is really good. There's something green in it. I'm not going to ask what. Yes I am. What is it?"],
      neutral: ["Thank you! It's nice. It's nice to be cooked for. Usually I just have tea, and then more tea."],
      dislike: ["Mm! It's... mm. It's very filling. I'm full. I was full before I sat down, actually, isn't that strange."],
    },
    private: [
      [['lio', "It smells different in here. Not the cooking. The whole house smells the way the soil in your yard does."],
        ['lio', "Warm. I don't mean the fire. I don't know what I mean. I took a pot of that soil home once, to see. Is that strange?"],
        ['narrator', 'She has pulled her feet up under her on the chair without noticing.'],
        ['lio', "It's getting dark out. I usually know exactly when. Tonight I didn't notice until just now."],
        ['lio', "That never happens. Can I come again? So I can see if it happens again. For science."]],
      [['lio', "My grandmother cooked for whoever came to the door. Whole village, some nights. She'd say a pot's never the wrong size, you've just not got enough people yet."],
        ['lio', "I don't cook like that. I make tea. Tea's what you make when you don't know how many are coming."],
        ['narrator', 'She looks into the fire, and for once does not fill the quiet.'],
        ['lio', "It's nice, being the one who came to the door."],
        ['lio', "I'm going to need you to walk me to your gate after. Not all the way home! Just the gate. The lamps do the rest."]],
      [['lio', "Do you know, I haven't looked at the window once. I always look. I keep count of how dark it's got."],
        ['lio', "It's fully dark now, isn't it. Don't tell me. I can tell by your lamps."],
        ['narrator', 'She draws breath as if to explain something about flowers that open at night, and lets it go.'],
        ['lio', "I'm not scared in here. I thought it was the fire, but there are fires everywhere. It isn't the fire."],
        ['lio', "It's that you'd notice. If something out in the dark decided to tell me something. You'd notice before I did."],
        ['lio', "That's a strange thing to say at supper. I'm leaving it said."]],
    ],
    stood: [
      "I came at six! I waited by your gate until it got properly dark, and then I went home quite fast. It's fine! It's fine. It was dark, though.",
      "You weren't in. I left the flowers on your gatepost. Something will have eaten them by now. A rabbit, probably. I hope it was a rabbit.",
    ],
  },

  // ---------------------------------------------------------------- Tobin
  // Folksy sayings, grumbling, sudden tenderness. Kin only: his private evenings are family.
  tobin: {
    accept: [
      "Supper at Bram's? Hah. Ten years I've walked past that door. Aye, I'll come. Six. I'll bring a turnip.",
      "I'll come if there's a chair with a back to it. And I'm bringing a turnip, so don't argue.",
    ],
    busy: [
      "Not tonight, young'un. The knees have voted and I lost. Ask me tomorrow.",
      "Can't. Stocktaking. Which is me counting turnips and losing my place. Another night.",
    ],
    arrive: ["Smoke out of that chimney and a light in the window. I stood here a minute just looking. Don't mind me."],
    seated: ["I'll sit here. Not there. That one's Bram's, and he'd know."],
    alone: ["Just the two of us, eh? Good. I can't hear a thing in a crowd, and I nod at all the wrong bits."],
    taste: {
      love: ["Now that's cooking. That's proper cooking. My Maisie would have asked you how, and then made it better."],
      like: ["That'll do nicely. That'll do very nicely. Is there more? I'm asking for the plate's sake."],
      neutral: ["It's on a plate and I didn't have to cook it. Wants a turnip. Most things do."],
      dislike: ["Well. I've eaten it. At my age you eat what's put down and say thank you. Thank you."],
    },
    private: [
      [['tobin', "Bram sat there. Every evening, boots off, feet to the fire. I sat here. We'd not say ten words."],
        ['tobin', "You don't need ten words with some people. That's how you know them."],
        ['narrator', 'He nods at the armchair, the way a man nods to somebody across a room.'],
        ['tobin', "It's good to see a plate on this table again. I'll not pretend it isn't."],
        ['tobin', "You'll ask me again. I'm old, I need the feeding. That's my story and I'm keeping to it."]],
      [['tobin', "My two don't write much. Davey's on the coast, Rose is in the capital. Busy. I was busy at their age. I don't hold it against 'em."],
        ['tobin', "But a man gets used to setting one plate. You stop seeing it. Then somebody sets two, and you see it all at once."],
        ['narrator', 'He clears his throat and makes a business of folding his napkin, which is his own handkerchief.'],
        ['tobin', "You keep a good fire. Bram would say it wants more ash under it. He'd be wrong. He was wrong for forty years."],
        ['tobin', "Same night next week, then. I'll bring the turnip. You bring the rest."]],
      [['tobin', "I'll tell you something I've not said out loud. I used to dread this lane. Dark house at the end of it. I'd look the other way."],
        ['tobin', "Now I come round the corner and there's a light. First time I saw it I thought, well. Somebody's home."],
        ['narrator', "The old man looks at the fire for a long moment, and then at you. His eyes are wet and he doesn't trouble to hide it."],
        ['tobin', "You're not him. I'm not daft. But you're somebody, in his house, and you set a place for an old man."],
        ['tobin', "That's family, where I come from. You don't get asked. Eat up. It's getting cold."]],
    ],
    stood: [
      "I was at your gate at six with a turnip. By nine it was just me and the turnip. We had a good talk. It thinks you're thoughtless.",
      "Waited till nine. At my age that's the middle of the night. You'll make it up to me in stew.",
    ],
  },

  // ---------------------------------------------------------------- Sable
  // Clipped and dry, insults for affection. She leaves the west gate to come, and she does not say thank you.
  sable: {
    accept: [
      "Supper. With you. In a house. ...Six. The gate can watch itself for two hours. It has before. Nothing came.",
      "Fine. I've eaten standing up for ten years. I'd like to see what the fuss is about.",
    ],
    busy: [
      "No. Dispatches. If I don't answer them tonight they send more.",
      "Not tonight. Something's wrong with the wind and I mean to stand in it until I know what.",
    ],
    arrive: ["I walked here. Nobody saw. If anybody saw, I was inspecting your fence."],
    seated: ["I've taken the seat that faces the door. Don't read into it. I always do."],
    alone: ["No one else. Good. I had three things ready to say to other people and I wasn't looking forward to any of them."],
    taste: {
      love: ["...What is this? Don't tell me. If I know what it is, I'll have to stop wanting it."],
      like: ["Acceptable. That's high, from me. Ask anyone. Don't ask anyone."],
      neutral: ["It's food. It isn't rations. That's the only comparison I have."],
      dislike: ["No. I'll finish it. I finish things. But no."],
    },
    private: [
      [['sable', "You have a door that shuts. A fire. A second cup. I've been keeping count since I sat down."],
        ['sable', "The lodging the Bureau gives me has one of each. One bed, one lamp, one cup. They don't expect company. Neither did I."],
        ['narrator', 'She drinks. The tea is hot. She notices, and says nothing about it, which from her is a great deal.'],
        ['sable', "Don't mistake this for friendship. I'm here because the food is better than the gate's."],
        ['sable', "...The gate doesn't have food. That was a joke. I'm told I should signal them."]],
      [['sable', "I can't remember the last time I sat at a table that wasn't a briefing."],
        ['sable', "That isn't a figure of speech. I've tried. There's a table, somewhere, further back. I can't get to it."],
        ['narrator', 'She turns her hand over on the table and looks at the palm of her glove, as if checking it against something.'],
        ['sable', "This one I'll keep. This table. I've decided."],
        ['sable', "Say nothing. You're good at that. It's the only thing you're good at. It's enough."]],
      [['sable', "I counted the paces here from the gate. I count everything. It's how I know where I am."],
        ['sable', "Tonight I lost count. Somewhere past your fence. I was looking at the window."],
        ['narrator', 'She says it flatly, as a report, and then does not look at you for a moment.'],
        ['sable', "I don't lose count. I want that understood. It doesn't happen."],
        ['sable', "It was the light. A lit window with somebody in it. I'd forgotten that was a thing a person could walk toward."],
        ['sable', "Stop looking pleased. You're in the way of my supper."]],
    ],
    stood: [
      "I left the gate for you. Two hours. Nothing came through it, which is the only reason we're speaking.",
      "Six o'clock. Your gate. No you. I've stood watch on worse places for less reason. Not by much.",
    ],
  },

  // ---------------------------------------------------------------- Anyone else
  // For people who become bondable later (Wren, Hollis, Pell) until they have lines of their own.
  any: {
    accept: ["Supper? At yours? ...Yes. I'll be at your gate at six."],
    busy: ["Not tonight. Ask me another day and I'll come."],
    arrive: ["There you are. Lead on. I could smell your chimney from the corner."],
    seated: ["Whenever you're ready. I'm in no hurry."],
    alone: ["Only me, then? ...I see."],
    taste: {
      love: ["Oh. You made this? This is my favourite thing."],
      like: ["This is good. Really good."],
      neutral: ["Thank you. It's good to be fed."],
      dislike: ["...I'll eat it. Don't watch me do it."],
    },
    private: [
      [['guest', "It's a good room, this. Quieter than I expected."], ['guest', "Ask me again some time."]],
      [['guest', "I don't sit still often. It's easier here than most places."], ['guest', "Don't tell anyone I said so."]],
      [['guest', "I was going to say something clever. I've forgotten it. It's the fire."], ['guest', "Same time next week?"]],
    ],
    stood: ["I stood at your gate until nine last night. It's a nice gate. I know it very well now."],
  },

  // Standing engagements (story/characters.md, "His week"): a weekday on which this person always says no.
  routine: {
    tobin: { Hearth: [
      "Hearth-day's chess. Marten would never forgive me, and he'd be right. Ask me tomorrow.",
      "It's Hearth-day. Forty years of Hearth-days at that board, and I'll not start missing them now. Tomorrow.",
    ] },
  },

  // ---------------------------------------------------------------- Company
  // Two scenes for each pair, keyed by both ids in alphabetical order. Some pairs are easy and some are not.
  pairs: {
    'garrick+lio': [
      [['lio', "How's the hand? The burn. Let me see. You're holding the spoon with it, so it's... no, don't hide it under the table!"],
        ['garrick', "It's a hand. It works."],
        ['lio', "It's peeling. That's good! Peeling's good. Does it itch? Don't scratch it."],
        ['garrick', "I'm eating."],
        ['lio', "You can do both. I'll look while you eat."]],
      [['garrick', "You brought flowers. To a supper."],
        ['lio', "They're for the table! A table should have something alive on it."],
        ['garrick', "The cook's alive."],
        ['lio', "...Was that a joke? That was a joke! He made a joke!"],
        ['garrick', "Don't tell people."]],
    ],
    'garrick+mira': [
      [['mira', "Mr Vane, I've been meaning to say, the drawer's still holding, and I never properly..."],
        ['garrick', "Don't thank me."],
        ['mira', "I was going to apologise, actually. For the state of the drawer. Before."],
        ['garrick', "...That's worse."],
        ['mira', "I know. I heard it as I said it."]],
      [['garrick', "Am I still on your books? Bureau struck me off ten years back."],
        ['mira', "The Registry struck you. The district roll didn't. You live here. That's all a district roll asks."],
        ['garrick', "Hm."],
        ['mira', "Under “occupation” it says “smith”. Nobody has told me to cross that out, and I haven't asked."],
        ['garrick', "...Give her the dish first. She's earned first go."]],
    ],
    'garrick+sable': [
      [['sable', "Smith."],
        ['garrick', "A-rank."],
        ['sable', "You look at my sword every time I pass your forge."],
        ['garrick', "Balance is off. A finger's width, toward the guard."],
        ['sable', "...I know. Nobody else has noticed."],
        ['garrick', "Bring it by. I won't charge the Council. I'll charge you."]],
      [['garrick', "You sleep?"],
        ['sable', "That isn't a supper question."],
        ['garrick', "It's a smith's question. Tired steel cracks."],
        ['sable', "I'm not steel."],
        ['garrick', "No. That's what worries me. Eat something."]],
    ],
    'garrick+tobin': [
      [['tobin', "He's sitting down. Look at that. Ten years I've known this man and never seen him bend in the middle."],
        ['garrick', "I sit."],
        ['tobin', "On an anvil."],
        ['garrick', "It's a seat."],
        ['tobin', "Eat. You're thin. I'm saying it in front of a witness so you can't pretend I didn't."]],
      [['garrick', "This isn't your soup."],
        ['tobin', "No. Somebody else cooked. How's it feel?"],
        ['garrick', "...Strange."],
        ['tobin', "That's being looked after by two people at once. You'll get used to it."],
        ['garrick', "Doubt it."]],
    ],
    'lio+mira': [
      [['lio', "Mira! You came! I didn't know you ate. Away from the fountain, I mean. You eat, obviously you eat."],
        ['mira', "I eat. There's no regulation against it. I checked."],
        ['lio', "How's the head?"],
        ['mira', "It's fine. It's only bad when the post comes."],
        ['lio', "The post always comes. I brought tea in case."],
        ['mira', "...Of course you did. Thank you. I'll take it."]],
      [['mira', "Can I ask you something unofficial? Your file says E-rank, healer type. Does that feel right, to you?"],
        ['lio', "I don't know. What does a rank feel like? I thought it was just a letter."],
        ['mira', "It is just a letter."],
        ['lio', "Then it's fine! Probably. Why, is something wrong with it?"],
        ['mira', "No. Nothing. Eat your supper. I shouldn't bring the desk to the table."]],
    ],
    'lio+sable': [
      [['lio', "You're on the gate! You never come into the shop. Not once. I've been leaving you tea."],
        ['sable', "I know. It's cold by the time I find it."],
        ['lio', "Oh no. Oh, I hate that. I'll bring it later. When do you find it?"],
        ['sable', "...You aren't going to stop, are you."],
        ['lio', "No!"],
        ['sable', "Ten past four. Bring it then."]],
      [['sable', "You keep watching the window."],
        ['lio', "I'm not! I am. It's getting dark. I like to know how dark."],
        ['sable', "I walk the west road back after this. It passes your door."],
        ['lio', "Is that... are you offering?"],
        ['sable', "I'm stating a route."]],
    ],
    'lio+tobin': [
      [['tobin', "There she is. The girl who says “fine” about my turnips."],
        ['lio', "Who told you that? I never... they're very... I said they were fine!"],
        ['tobin', "That's what I said you said."],
        ['lio', "Fine is good! Fine is a good word!"],
        ['tobin', "It's what you say about weather. Eat your supper. I forgive you. You're young."]],
      [['lio', "Tobin, are you sleeping? Your eyes look tired. Is it that chest again?"],
        ['tobin', "There's nothing wrong with my chest."],
        ['lio', "You were wheezing last week."],
        ['tobin', "That was last week's wheeze. I gave it back."],
        ['lio', "I'm bringing you something for it anyway. It tastes terrible. That's how you know it works."]],
    ],
    'mira+sable': [
      [['mira', "Sable. I didn't know you'd be here. I'd have brought the forms you haven't signed. That's a joke. I did bring one."],
        ['sable', "I don't sign at supper."],
        ['mira', "No. Of course. It's only your lodging allowance. They've been underpaying it since you arrived."],
        ['sable', "I hadn't noticed."],
        ['mira', "I had. I've written to them twice. I was quite rude the second time."]],
      [['sable', "You read my report. The short one."],
        ['mira', "You wrote “cause unknown”. You were standing right there."],
        ['sable', "It was unknown."],
        ['mira', "It was kind."],
        ['sable', "It was four lines."],
        ['mira', "I know. I've never been so glad of a short report."]],
    ],
    'mira+tobin': [
      [['tobin', "Mira, love. You've ink on your chin. Had it all day, I'd say."],
        ['mira', "Since... nobody said! I've done three assessments with this chin!"],
        ['tobin', "I'm saying."],
        ['mira', "I'm so sorry."],
        ['tobin', "What for? It's your chin. Somebody ought to apologise to you for a change. Sorry about the ink, girl."]],
      [['mira', "Tobin, I've looked at your accounts again. Eleven households owe you money."],
        ['tobin', "Do they?"],
        ['mira', "You know they do. You wrote “forgot” next to nine of them."],
        ['tobin', "Memory's not what it was."],
        ['mira', "You remembered my birthday, and what I had for lunch on it."],
        ['tobin', "That's different. That matters."]],
    ],
    'sable+tobin': [
      [['tobin', "You never ate that turnip."],
        ['sable', "It's on the gatepost. Where you left it."],
        ['tobin', "It'll have gone soft."],
        ['sable', "It's been there nine days. I check it."],
        ['tobin', "Hah! She checks it. I'll bring a fresh one. You can check that."]],
      [['sable', "You look at me the way people look at weather."],
        ['tobin', "I look at everybody that way. Tells you most of what you need."],
        ['sable', "And?"],
        ['tobin', "Wind from the east. Cold, but it's not stopping long. Eat your supper, girl."],
        ['sable', "...Nobody calls me that."],
        ['tobin', "Somebody does now."]],
    ],
  },
  pairAny: [
    [['a', "I didn't know you'd be here."], ['b', "Nor I you."], ['a', "Well. Pass that along, then."], ['b', "Gladly."]],
    [['b', "You're quiet tonight."], ['a', "I'm eating."], ['b', "So you are."], ['a', "It's good. That's why."]],
  ],

  // ---------------------------------------------------------------- Tobin's first supper
  // The evening after the Hearth Kitchen is fitted he is at the gate, uninvited, and this supper teaches the rest.
  tobinFirst: {
    arrive: ["Saw irons going into Bram's hearth. That hearth's not cooked a supper in ten years, and I thought, somebody ought to be there when it does. So I'm here. I brought a turnip."],
    seated: ["I'll sit here. Not there. That one's taken."],
    scene: [
      ['tobin', "Bram did a stew at this fire every Hearth-day. Terrible stew. I ate it for forty years and never once told him."],
      ['tobin', "A hearth's for feeding people. One plate's a meal. Two's a supper."],
      ['tobin', "So ask folk. Them as know you well enough to say yes. Ask before six, mind, so they can wash, and they'll be at your gate."],
      ['tobin', "Ask one, and it's a quiet evening, and they'll know you meant it to be. Ask a few and it's a party. Folk can tell the difference. Don't think they can't."],
      ['tobin', "One plate each, and the same dish all round. Nobody likes to watch their neighbour eat better."],
      ['narrator', 'He sets a turnip on the table between you, with ceremony.'],
      ['tobin', "That's for the pot. Next time. I'll want to see what you do with it."],
    ],
  },

  // ---------------------------------------------------------------- The narrator's part
  narr: {
    set: (dish, n) => n === 1 ? `You set a plate of ${dish} on the table and sit down to it.` : `You bring the ${dish} from the hearth and set it down, a portion each.`,
    alone: ["You eat by the fire. Bram's chair keeps you company, in its way."],
    close: (guests) => guests === 0 ? ['The fire burns down. Nobody hurries you.']
      : guests === 1 ? ['The fire burns down. Neither of you has looked at the hour.']
        : ['The fire burns down. It is later than anyone meant it to be, and nobody wants to say so first.'],
    left: 'Your guests have gone home.',
  },
};
