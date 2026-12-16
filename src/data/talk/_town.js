// Shared lines any townsperson can use: festival days, the day after big news, weather (TALK_SYSTEM.md §6).
// Each line names who may say it (`who: ['tobin', 'wren']` or `who: 'any'`) and its `group`: 'situational',
// 'smalltalk' (the default), 'greet' or 'barks'. A person's own lines of the same group compete with these.
//
// Festivals (data/calendar.js, story/world.md §7). `time.festival` is the one held today: Harvest Weigh (Tobin's,
// alone, until Ch 5), Lanternfall (a few families at the water, until Ch 6) and Quiet Day. `time.festivalDay` is
// any festival's date, held or not: on a lapsed one, the people who remember it say so, with `time.festival: '!'`
// so the lines stop once it's restored (The Board, story/side_stories.md). Kindling, Highfire and Hearthnight are
// main-story climaxes: their lines are only old customs people miss, and fall silent once that chapter starts.
const LAPSED = ['seedfair', 'kindling', 'highfire', 'players_night', 'frost_market', 'hearthnight'];

export default [
  // ---- Harvest Weigh, Autumn 8: Tobin holds it alone, every year
  { id: 'town_weigh_tobin_1', who: ['tobin'], group: 'situational', when: { 'time.festival': 'harvest_weigh', 'flag.ch5_started': '!' },
    say: "Harvest Weigh! Biggest turnip in Emberhollow. I grew it, I weighed it, I judged it. It won. Fair contest." },
  { id: 'town_weigh_tobin_2', who: ['tobin'], group: 'situational', when: { 'time.festival': 'harvest_weigh', 'flag.ch5_started': '!' },
    say: "Used to be a prize for the loudest argument, too. I argue with the scales now. They don't argue back. They're broken." },
  { id: 'town_weigh_garrick', who: ['garrick'], group: 'situational', when: { 'time.festival': 'harvest_weigh', 'flag.ch5_started': '!' },
    say: "Tobin's weighing his turnip again. On his own. I'll go and stand there a minute. Somebody should." },
  { id: 'town_weigh_wren', who: ['wren'], group: 'situational', when: { 'time.festival': 'harvest_weigh', 'flag.ch5_started': '!' },
    say: "Tobin's Harvest Weigh is at noon! It's Tobin and one turnip. I'm going. Somebody has to be the crowd." },
  { id: 'town_weigh_hollis', who: ['hollis'], group: 'situational', when: { 'time.festival': 'harvest_weigh', 'flag.ch5_started': '!' },
    say: "Carried Tobin's scales out for the Weigh. They've not worked in years. He weighs by eye now. His eye says his turnip wins." },
  { id: 'town_weigh_bark', who: ['tobin'], group: 'barks', when: { 'time.festival': 'harvest_weigh', 'flag.ch5_started': '!' },
    say: "Biggest turnip in town. Weighed it myself." },

  // ---- Lanternfall, Autumn 26: lanterns on the water, the names of the dead, kept by a few
  { id: 'town_lanternfall_tobin', who: ['tobin'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "Lanternfall tonight. I'll put a lantern on the water for my Maisie and say her name out loud. Somebody ought to say names." },
  { id: 'town_lanternfall_mira', who: ['mira'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "A few families take lanterns to the water tonight and read their names. I'll read my mother's. There isn't a form for it. I checked." },
  { id: 'town_lanternfall_hollis', who: ['hollis'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "Lanternfall. I've a few names from home I read at the water. Not many folk left who knew them, so I read them loud." },
  { id: 'town_lanternfall_lio', who: ['lio'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "I'm putting a lantern on the water tonight for my grandmother. She'd have said it was a waste of good oil. Then she'd have lit two." },
  { id: 'town_lanternfall_pell', who: ['pell'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "Grandpa's going down to the water tonight to read names. He knows more of them than anybody. Some are only first names. He reads those twice." },
  { id: 'town_lanternfall_garrick', who: ['garrick'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "Lanternfall. Hollis goes down to the water. I don't. I keep one lit at the forge. Same thing." },
  { id: 'town_lanternfall_sable', who: ['sable'], group: 'situational', when: { 'time.festival': 'lanternfall', 'flag.ch6_started': '!' },
    say: "They read names at the water tonight. The Spire doesn't. The Spire counts." },

  // ---- Quiet Day, Winter 30: the year's last day; nobody works
  { id: 'town_quiet_tobin', who: ['tobin'], group: 'situational', when: { 'time.festival': 'quiet_day' },
    say: "Shop's shut. Quiet Day. Last day of the year, and nobody works. I'm on my porch, working hard at not working." },
  { id: 'town_quiet_garrick', who: ['garrick'], group: 'situational', when: { 'time.festival': 'quiet_day' },
    say: "Forge is cold. Quiet Day. Don't bring me anything." },
  { id: 'town_quiet_hollis', who: ['hollis'], group: 'situational', when: { 'time.festival': 'quiet_day' },
    say: "Quiet Day. Nobody carries anything. I've been carrying nothing since six. Harder than it looks." },
  { id: 'town_quiet_mira', who: ['mira'], group: 'situational', when: { 'time.festival': 'quiet_day' },
    say: "The Bureau's shut for Quiet Day. I came in to make sure it was shut. It is. I'll just sit here a while." },
  { id: 'town_quiet_percy', who: ['percy'], group: 'situational', when: { 'time.festival': 'quiet_day', 'story.chapter': '>=2' },
    say: "I asked the High Assessor for today's orders. She said “Quiet Day” and shut the door. I've been doing nothing for hours. I think I'm rather good at it." },
  { id: 'town_quiet_bark', who: 'any', group: 'barks', when: { 'time.festival': 'quiet_day' },
    say: "Quiet Day. Sit down somewhere." },

  // ---- Lapsed festivals, remembered on their dates
  { id: 'town_seedfair_tobin', who: ['tobin'], group: 'situational', when: { 'time.festivalDay': 'seedfair', 'time.festival': '!' },
    say: "Seedfair, this was. I'd give seed away all morning and get paid back in carrots all autumn. Best trade I ever made." },
  { id: 'town_kindling_tobin', who: ['tobin'], group: 'situational', when: { 'time.festivalDay': 'kindling', 'time.festival': '!', 'flag.ch3_started': '!' },
    say: "Kindling, today. Every fire in town let go out, then lit again off one flame. My grandmother carried it door to door. I held her coat." },
  { id: 'town_kindling_garrick', who: ['garrick'], group: 'situational', when: { 'time.festivalDay': 'kindling', 'time.festival': '!', 'flag.ch3_started': '!' },
    say: "Kindling, Tobin says. Whole town lit its fires off one. I saw the last of them. Half the street had packed up by then." },
  { id: 'town_highfire_tobin', who: ['tobin'], group: 'situational', when: { 'time.festivalDay': 'highfire', 'time.festival': '!', 'flag.ch4_started': '!' },
    say: "Highfire, this was. Bonfires on every hill and the summer names read out. Now the Council has its Assay in the capital, and the hills stay dark." },
  { id: 'town_highfire_garrick', who: ['garrick'], group: 'situational', when: { 'time.festivalDay': 'highfire', 'time.festival': '!', 'flag.ch4_started': '!' },
    say: "Highfire. Hills were all lit, once. Don't miss it. ...Miss it." },
  { id: 'town_highfire_mira', who: ['mira'], group: 'situational', when: { 'time.festivalDay': 'highfire', 'time.festival': '!', 'flag.ch4_started': '!' },
    say: "The capital holds the Great Assay today. Hundreds of people measured in one afternoon. I've always thought it ought to take longer." },
  { id: 'town_players_pell', who: ['pell'], group: 'situational', when: { 'time.festivalDay': 'players_night', 'time.festival': '!' },
    say: "Players' Night. The Lantern Players came every summer, Grandpa says, and everybody cried at the same bit every year and pretended it was a surprise." },
  { id: 'town_players_wren', who: ['wren'], group: 'situational', when: { 'time.festivalDay': 'players_night', 'time.festival': '!' },
    say: "The theatre used to open tonight. Players' Night. I was too small to see over the benches. I remember the clapping." },
  { id: 'town_frost_tobin', who: ['tobin'], group: 'situational', when: { 'time.festivalDay': 'frost_market', 'time.festival': '!' },
    say: "Frost Market, this was. Stalls from the fountain to the gate, hot cider, everybody's breath in the air. I sold out by noon. Now I don't sell out at all." },
  { id: 'town_frost_hollis', who: ['hollis'], group: 'situational', when: { 'time.festivalDay': 'frost_market', 'time.festival': '!' },
    say: "Frost Market day. No market. The Soakers still do the plunge, though. Me, Tobin, Marten and Sully, and a pool full of ice." },
  { id: 'town_hearthnight_tobin', who: ['tobin'], group: 'situational', when: { 'time.festivalDay': 'hearthnight', 'time.festival': '!', 'flag.ch7_started': '!' },
    say: "Long Night tonight. My grandmother kept her fire in till dawn, every year, and so do I. Couldn't tell you why. Feels wrong not to." },
  { id: 'town_hearthnight_lio', who: ['lio'], group: 'situational', when: { 'time.festivalDay': 'hearthnight', 'time.festival': '!', 'flag.ch7_started': '!' },
    say: "Tobin says on the Long Night you keep a light in till morning. I do that every night. I've been festive for years." },
  { id: 'town_board_pell_1', who: ['pell'], group: 'situational', when: { 'time.festivalDay': LAPSED, 'time.festival': '!', 'flag.grounds_sank': '!' },
    say: "Somebody's written today's fair back on the board. Very neat writing. Whoever it is." },
  { id: 'town_board_pell_2', who: ['pell'], group: 'situational', when: { 'time.festivalDay': LAPSED, 'time.festival': '!', 'quest.q2_cold': 'done' },
    say: "Today's fair is on my paper board. Nobody's crossed it out. Nobody's come to it, either. Then again, it's early." },
];
