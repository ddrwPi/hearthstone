# Things to revisit

Decisions, shortcuts and placeholders from building the town, kept in one place so they can be reviewed later.
Each phase adds its own section. Tick or delete an item once it has been decided.

Last updated: 2026-12-16 (through Phase 9, the last district; talk system steps 1 to 6; the house, steps 1 to 9;
phone play, hosting and cloud sync; Chapter 2, steps 1 to 11 and closing the gaps; skill effects; the hero, steps
1 to 3). On 2026-12-16 the older items were checked against the code: those settled by later work are ticked,
and those that had gone out of date say "Updated 2026-12-16".

## Across the whole town

- [ ] **Placeholder writing.** Every line of text I added is a stand-in for you to rewrite: gate plates, monument
      and sign text, shop-keeper one-liners, the "shut door" lines, item descriptions, the appraiser's verdicts.
      Most of it is in `src/world/maps.js` (signs, gates), `src/world/interiors.js`, `src/data/items.js` and
      `src/ui/panels.js`. The story canon in `story/` grew out of this text and agrees with it; rewrite to that canon.
- [ ] **Unnamed keepers.** The baker, the pedlar, the appraiser and the salvage bench have no character behind
      them in the game (no name, portrait, bond or voice). `story/townsfolk.md` now names them: Nell Wicker
      (baker), Jory Tallow (pedlar) and Linnet Grey (appraiser). `story/recruitment.md` gives the Salvage Yard
      to Kellan (after Ch 6) and later Tansy.
- [ ] **Town does not match your layout map yet.** Tobin's store, the pond and the homestead are where they
      always were, not where `layout.svg` puts them. The Combat District is north-east rather than due east.
- [ ] **Shuttered buildings.** Tailor, Jeweller and Theatre have a sign and no function. Three halls open in
      Chapter 2 as one room each (`src/world/interiors.js`): the Combat Academy when Calloway opens it, the
      Auction House when Gaunt comes (the canon opens it in Ch 3), and the Enchanter's Tower once the chapter is
      over. `story/main_story.md` says when each opens (Academy and Tower Ch 2; Tailor and
      the Auction House, which becomes the Emberhollow Exchange, Ch 3; Jeweller Ch 4; Theatre each Summer 25).
      `story/recruitment.md` gives every building, built or not, a keeper the player recruits. Not built at all: Carpenter's Workshop, Artificer Workshop, Restaurant,
      Gaming House, Music Hall, Cooking School. *(Updated 2026-12-16.)*
- [ ] **Project costs are guesses.** Market 300 gold / 12 Timber / 12 Fieldstone; Combat 450 / 16 Timber /
      6 Iron Ore; Artisan 350 / 14 Fieldstone / 4 Iron Ore; Leisure 500 / 20 Timber / 10 Fieldstone; Gardens
      400 / 16 Fieldstone / 8 Mendleaf; Residential 450 / 24 Timber / 12 Fieldstone. None has been balanced
      against real play. Buying every district costs 2,450 gold plus materials; the Gate Quarter is free at Rank E.
      In Chapter 2 the story opens the Combat District (`combat_by_order`) and the Market (`market_by_gaunt`) if
      you have not paid for them, and the Coach Stop opens by flag. *(Updated 2026-12-16.)*
- [ ] **Some town ground is hidden behind trees.** About 23 "must-see" tiles in town sit under a canopy from
      hand-placed accent trees (the forest has none). The canopy fades near the player, so it is cosmetic.
- [ ] **Frame rate.** The larger town dropped the plaza from about 61 to the mid-50s fps on this machine;
      readings were noisy. In Phase 6 I capped the town at eight real lamp lights (they move to the lamps
      nearest you), which should help at night, but I could not get a trustworthy reading afterwards because
      the test pane was hidden. Measure in a visible window.
- [ ] **How I tested.** In-game checks used teleports and the movement function, with gold, items, rank and story
      flags set by hand on a separate test save. Nothing has been played start to finish with real key presses.

## Phase 1: Grand Plaza

- [ ] The performance stage, the fountain and the knight monument only have "look" text. Fountain wishes and
      stage performances from your design are not built.
- [ ] The ranking monument shows only your own name and tier. A ranked roster of other Ascendants is not built.
- [ ] The Main Gate is barred with a story line and leads nowhere. (The Gate Quarter gate was dealt with in Phase 7.)

## Phase 2: Market District

- [ ] Only the bakery and the pedlar's cart do anything. The pedlar's stock is a fixed rotation by day number,
      20% under list price.

## Phase 3: Combat District

- [ ] Five trials exist; I only played the first (won) and second (lost). Difficulty and purses of trials 3 to 5
      are untested.
- [ ] Losing a trial costs nothing (no gold, no time). Repeat clears pay a quarter of the purse.
- [ ] Training dummies never die and give no experience.

## Phase 4: Bureau interiors

- [ ] **Rank promotion moved.** It now happens only at the crystal in the basement. The Bureau's front door no
      longer opens the Assay panel; it lets you in, and only after you have registered with Mira.
- [ ] **Nobody staffs the counter.** Mira stays at her desk outside (characters only appear in the town map).
- [ ] **Elite Lounge (A) and Council Chamber (S) are furnished but empty.** Nothing to do in either yet.
- [ ] **Stairs going down are hard to read** from the camera's angle; a lamp beside each helps but does not fix it.
- [ ] **Rank doors.** If you hold the rank, the door still looks shut and you walk into it to pass.
- [ ] **Bestiary thresholds** are 1 kill for the name, 3 for stats, 8 for drops. Arbitrary.

## Phase 5: Artisan District

- [ ] **Relics reveal fixed items, not rolled stats.** Your design had name, rarity and statistics hidden per
      item. The bag stacks items by type, so each find is one of 11 set items; the surprise is which one.
      Unique rolled gear would need a bag that holds individual items.
- [ ] **Odds and fees are guesses.** Unidentified Relic: 30 gold, 50/32/15/3 % common to legendary.
      Rift-scarred Relic: 60 gold, 22/38/30/10 %. Drop rates: 4 to 8 % from ordinary foes, always from the
      Rift Warden, one per first trial clear.
- [ ] **Relic drops were not watched in play.** They use the existing drop code; I did not kill anything to see one.
- [ ] **Dawnbrand (legendary) beats the best craftable sword** (ATK 28 against 24). Decide whether luck should
      beat crafting.
- [ ] **Your father's Rusty Shortsword can be dismantled** at the Salvage Yard if unequipped. So can anything
      else: there is no confirmation step.
- [ ] **Salvage yields** are half the recipe for craftable gear, otherwise scrap by rarity. Arbitrary.
- [ ] **Camera in town now follows four tiles further west** (so the Artisan gate is in frame near the forest exit).
- [ ] Relics can be given as gifts like any other item; no character reacts to them specially.

## Phase 6: Leisure District

- [ ] **The main gate moved.** The district gate stands where the main gate was, at the foot of the south road;
      the barred main gate is now 18 tiles further south, at the far end of the district. The map grew 18 rows.
- [ ] **A wooded belt replaced the open grass south of the plaza** (either side of the south road, below the
      knight's circle). It is there so nobody can walk behind the tavern and theatre and vanish from view.
- [ ] **The main gate still shows at the bottom of the screen** when you stand on the Festival Grounds, and
      covers the last stretch of road in front of it.
- [ ] **Three Embers (dice) is a guess at a game.** Three dice, keep what you like, roll the rest once; high total
      wins, three of a kind beats any total, ties go to the house. Stakes 10 / 50 / 100. Playing the same way
      as the house wins about 46% of hands, so it loses money slowly. No daily limit.
- [ ] **Walking away mid-hand stands on your dice** rather than forfeiting the stake.
- [ ] **Rumours.** Eight lines, one per day in a fixed rotation, each stating something true about the game
      (tomorrow's pedlar stock, where relics drop, the next trial). Asking twice in a day repeats the line.
- [ ] **Tavern menu and prices.** Hollow Ale 16 gold (RP +18), Spiced Cider 70 gold (HP +20, ATK +3 for three
      minutes), plus bread and three cooked meals at list price. The bar never closes.
- [ ] **Regulars are scenery.** The patrons, the bard, the dealer and the barkeep are drawn into the furniture;
      none is a character. The story names the barkeep Rusk Marlow and the bard Calder Strand. Patrons appear from 5 pm and the bard from 6 pm, decided when you walk in, so they
      do not arrive or leave while you are inside.
- [ ] **No music change.** The tavern plays the town theme; the "lively at night" feel is lighting and regulars only.
- [ ] **Festival Grounds are an empty lawn** with benches and a sign. Festival days exist since talk step 5
      (`src/data/calendar.js`), with lines and routines; on Harvest Weigh Tobin stands by the grounds board. There
      are still no stalls or events on the grounds. From Chapter 2 they sink into a pit and the district is shut
      by Lisle. *(Updated 2026-12-16.)*

## Phase 7: Gate Quarter

- [ ] **Opens by rank, not by a project.** The Bureau's seal lifts at Rank E. The other districts are bought,
      though in Chapter 2 the story opens Combat and the Market if you have not, and the Coach Stop opens by
      flag; this one is earned. Rank E needs Hearth Power 150 and the first chapter finished, so the quarter is
      closed for the whole opening of the game. *(Updated 2026-12-16.)*
- [ ] **Four gates only: E, D, C, B.** There is no F gate (you cannot be in the quarter at Rank F) and no A or S gate.
- [ ] **Each gate is one fixed layout.** The same islands and the same creatures every visit; nothing is
      generated per day. Your design mentioned rare gates and anomalies; none of that exists.
- [ ] **Guardians are ordinary creatures at a high level** (a level 5 Rift Hound for E, up to a level 15 Rift
      Wisp for B), the same size and look as any other. No new monsters or boss behaviour.
- [ ] **Difficulty and rewards are untested guesses.** I cleared gates in testing by removing the creatures, not
      by fighting them. Chests: E 120 gold + 1 relic + 1 shard; D 260 + 2 relics + 2 shards; C 480 + 1
      rift-scarred relic + 1 relic + 3 shards; B 800 + 2 rift-scarred relics + 5 shards.
- [ ] **Once a day per gate.** Clearing closes the gate until morning. Leaving early or falling leaves it open
      and everything inside comes back.
- [ ] **Falling in a gate** wakes you outside the Hospital with the usual cost (a tenth of your gold, four
      hours, half health). Elsewhere you still wake at home as before.
- [ ] **Hospital is a doorway, not a room.** It heals you fully for 0.4 gold per missing point of HP and RP
      (minimum 10). No curses or status effects exist to treat.
- [ ] **The healer's sign shows a red cross on a winged heart.** The red cross is a protected emblem in the real
      world; worth redrawing if the game is ever published.
- [ ] **Not built:** Expedition Headquarters (a sign on an empty lot; the story builds it in Ch 5), Rift Observatory (the Gate Board stands in
      for it), Preparation Hall, Containment Vault. No companions, loadouts or portals appearing in town.
- [ ] **Gate wardens and the healer are scenery**, drawn as props with a line or two of placeholder text. The
      story names the healer Bastian Moss and the gate wardens' captain Sergeant Hale. Note that "Warden" in the
      story means a person anchoring a seal inside a rift (the Rift Warden was Bram Oakes); calling the gate
      guards "wardens" too may confuse players. Consider "the watch".
- [ ] **Saving inside a gate** and continuing puts you back inside with every creature returned.
- [ ] **Banners now wait their turn** (a level-up and "gate cleared" used to print over each other). This
      affects every banner in the game: two in a row take about six seconds.

## Phase 8: Gardens and Sanctuary

- [ ] **It is in the south-west, not the south-east.** Your map puts Gardens south-east and Residential
      south-west. I built Gardens south of the existing pond and apothecary, because the herbalist and the
      fishing were already there. That leaves the south-east, round your homestead, for Residential.
- [ ] **Lio's shop did not move.** The Fen Apothecary is still on the west road; the new Greenhouse is a second,
      separate seed-and-herb shop with an unnamed gardener. **Conflicts with the story**, where the Greenhouse
      is Lio's and keeps the Root seal from Ch 6. **Decided (story):** the Greenhouse is Lio's, and the gardener
      becomes Hob Marrow, her old teacher, whom you recruit from the capital (`story/recruitment.md`).
- [ ] **A new dirt path** runs from the apothecary door round the pond's west shore to the Gardens gate, and the
      grass south of the pond is now a wooded belt (so nobody walks behind the Library and Greenhouse).
- [ ] **Blessings are four flat bonuses**, one a day, free, until you sleep: Embers (ATK +4, MATK +4), Stone
      (DEF +5), Spring (max HP and RP +10%), Lantern (XP +15%). Numbers are guesses. "Sit among the stones"
      refills RP for an hour of the day, once a day. No offerings, no spiritual progression.
- [ ] **Library study** is one skill a day: two hours and 40 + 20 x level gold for 14 + 6 x level skill
      experience. At level 1 that is more than a whole level for 60 gold, which may be too generous.
- [ ] **No spellbooks or skill research.** Since the hero's step 3 most Arts come with a Calling's rank (1, 3,
      5 and 8, `src/data/callings.js`); only Hearth Ward (level 5) and Cyclone (level 7) still unlock by
      character level. The lectern's lore text ("they did not close; they were closed") is now canon: see
      `story/mysteries.md`. *(Updated 2026-12-16.)*
- [ ] **Forage nodes** in the garden regrow daily like those elsewhere: three Mendleaf, two berry bushes, two
      Moonpetal. Together with the Greenhouse this makes herbs much easier to come by.
- [ ] **The stream is fishable anywhere** with the same catch table as the pond. The wooden stage is decoration.
- [ ] **Not built:** Astronomer's Tower, Community Garden plots you plant yourself, waterfalls. The Memorial
      Garden is one stone with placeholder text and no story moments yet. The story's are Sable's dawn flowers
      (her 3-heart event) and the Duellist's Edge laid there for Cassian Rell.

## Phase 9: Residential District

- [ ] **Your home did not move.** The homestead keeps its four tiers (Ruined Homestead, Mended Cottage, Timber
      House, Hearth Manor), upgraded where it stands. Inside it was reworked by the house plan (`HOUSE_PLAN.md`):
      rooms you walk into, the hearth, keepsakes, room styles and, in Chapter 2, the cellar. Your design's tiers
      (Starter Room, Private Cottage, Ascendant Estate, Legendary Manor) with trophy rooms, a private forge and
      servants are not built. The district is next door to the homestead, fenced off from it.
      *(Updated 2026-12-16.)*
- [ ] **No Real Estate Office, Companion Lodge or furniture.** (`story/recruitment.md` designs both: Hollis runs
      the Lodge, Marigold Vance the Real Estate Office, with up to two companions in gates.) There are no companions in the game, and housing
      is still upgraded from the homestead itself. One cottage carries a "To let" sign that leads nowhere. In
      the story Soot (Bram's cat) waits on its sill, and Sable rents it in Ch 8.
- [ ] **No cast member has a home here.** Mira's house is where it was; Garrick, Lio, Tobin and Sable have no
      homes. The two cottages are shut, with placeholder signs. The Chapter 2 arrivals lodge at the Inn, which is
      in this district: Lisle, Calloway and Gaunt start and end each day at `inn_front` (`src/data/npcs.js`), and
      Percy has Room 6. *(Updated 2026-12-16.)*
- [ ] **Inn:** 60 gold for the night. You wake there at 6 am "well rested": max HP +10% and move speed +5%
      until you next sleep. Since the house's step 2 a night in any mended house gives the same bonus
      (`sleep` in `src/systems/game.js`); only the ruin gives none. So once the house is mended the Inn has
      nothing to offer but a bed in town. Decide whether a good house should beat it. *(Updated 2026-12-16.)*
- [ ] **Bathhouse:** 30 gold, one hour, HP and RP restored in full. The first bath each day adds 10 bond points
      with a random cast member you have met, described in one placeholder line. With the Hospital (HP and RP
      for a fee) and the Sanctuary (RP for free) there are now three ways to recover in town.
- [ ] **Pets are company only.** Cat, dog or rabbit, 120 gold each; one walks with you. They do nothing else:
      no finding items, no stats, no petting. They do not find their way round obstacles; if blocked for a
      moment or left far behind they simply appear beside you. They wait outside buildings but do follow you
      into the forest, the rift and gates, where nothing can hurt them.
- [ ] **Pets are a single still drawing** that hops and flips to face its direction. No walk cycle.
- [ ] **Back gardens between the two streets cannot be entered.** They are fenced because the cottages would
      hide anyone standing in them.

## Talk system, step 1: the engine (`TALK_SYSTEM.md`)

- [x] **Nobody has anything new to say yet.** *(Done in step 2.)* Step 1 only moved the old lines into `src/data/talk/`. Beats,
      reactions, greetings, "Ask about…" topics and town lines are all empty until step 2, so the new menu
      items ("What's on your mind?", "Ask about…") never appear yet.
- [ ] **Small talk now rotates instead of repeating.** Each line has a 7-day cooldown, so someone with two lines
      at their heart level says one, then the other, then whichever was said longest ago. The old code could
      say the same line several days running. Change the default in `COOLDOWN` (`src/systems/talk_schema.js`).
- [ ] **Gossip speeds are first guesses.** Tobin and Wren hear news in a day, Mira, Lio and Pell in two, Garrick,
      Hollis and Sable in three; Sable only hears big news. Of the Chapter 2 arrivals, Gaunt hears in a day,
      Lisle, Calloway and Percy in two, Thessaly in three. Big news travels a day faster, so Tobin and Wren
      hear about a rank-up the same day. Each is `gossipDelay` at the top of the person's talk file.
      *(Updated 2026-12-16.)*
- [ ] **News is "fresh" for 14 days.** After that nobody brings it up (`FRESH_DAYS` in `src/systems/memory.js`).
- [x] **What counts as news.** *(Step 2 added the rest; the new list is in the step 2 section below.)* Logged today: boss kills and rank-ups (big), builds and passing out (notable),
      level-ups (small). Ordinary kills, gathering and crafting aren't logged. Sizes are in `NEWS` in
      `memory.js`. Fishing, gifts, dice, trials, gates, appraisals and quests are recognised but the game
      doesn't announce them yet (step 2 adds one line each).
- [ ] **The spoiler word list is a start.** `REVEALS` in `talk_schema.js` has 25 names and words with the first
      chapter allowed to say them, taken from `story/mysteries.md` and the chapter outlines. Check the chapters,
      and add words as chapters are written.
- [ ] **Old saves see their flags as new.** A flag set before this update (`ch1_done`, `warden_defeated`) counts as
      set on the day you first load the new version, so beats waiting on it open then rather than all
      showing as missed.
- [x] **Two long barks.** *(Step 2 moved both into small talk, where length doesn't matter.)* Hollis's "Bureau says F-ranks…" and Pell's fountain line are 11 words; the writing rule
      says about 8. They play in the dialogue box today, so it only matters once barks float above heads (step 4).

## Talk system, step 2: Chapter 1 and the weeks after (`TALK_SYSTEM.md`)

- [x] **Birthdays only happen in year 1.** (Fixed in step 5, 2026-12-16: `opens: { yearly }`.) Dated beats use an absolute day (`opens: { day: 19 }` is the 19th
      morning of the game), so Nell's (2), Wren's (6), Agathe's (14) and Lio's (19) birthdays, the Whitlocks' cow
      (9) and Kit's hammers (10) come once. Yearly ones need a season-and-day form of `opens`, best added with the
      calendar in step 5.
- [ ] **Check the dated beats against Chapter 2.** Chapter 2 is built and opens on Spring 8, but this check has
      not been done. Pell's Seedfair line stops once `ch2_started` is set (a Chapter 2 version takes its place);
      the cow (`lio_cow`, day 9), Kit (`hollis_kit`, 10), Agathe's birthday (`tobin_agathe`, Spring 14) and Lio's
      birthday (`lio_birthday`, Spring 19) have no Chapter 2 gate, and may clash with what Chapter 2 has people
      doing those days. Wren's "wagons with no lamps" beat is a Chapter 2 hint; keep it in step with the chapter.
      *(Updated 2026-12-16.)*
- [ ] **Wren, Hollis and Pell run through their beats fast.** Their gated beats wait on how often you've talked to
      them (`npc.talks`), so talking to Hollis every day gets all six in about a week; after that it's small
      talk, situational lines and reactions. Since step 6 all three are bondable, with heart events
      (`_events.js`) and supper lines, but the old beats still gate on `npc.talks`. *(Updated 2026-12-16.)*
- [ ] **Old news can come up late.** One reaction per conversation, and beats go first, so in a busy week someone
      may bring up a dice win five days on. Wren's "I heard before you'd left the tavern" reads oddly then.
      Options: let small news expire sooner than 14 days, or let a reaction ride along after a beat.
- [ ] **"What's on your mind?" only shows while there's a follow-up.** It appears after a beat or a line that has
      `more` lines, then goes away. If it should always be there (small talk on demand), change `Bonds.menu`.
- [x] **Exchanges are written but silent.** (They play since step 4, 2026-12-16.) The 14 in `_exchanges.js` are checked by the lint script (the people
      really are at that spot at those hours) but nothing plays them until step 4.
- [x] **Hollis says "Trunks till noon" every morning,** (fixed in step 5: not on Sun-day) Sun-days included. If the Bureau is shut on Sun-day, give
      the line `'time.weekday': '!=Sun'`.
- [ ] **No rain lines for Wren, Hollis or Pell.** Villagers go indoors in the rain, so there's nobody to say them.


## The house: where it stands (`HOUSE_PLAN.md`)

All nine steps of the plan are built (2026-12-13 to 2026-12-15). Every shortcut and guess is listed in the
sections that follow, one for each step, in the order they were made. A ticked item there was settled by a
later step. This section gathers what was still open across them when the plan was done, and adds step 9's
own notes. Later work (Chapter 2, the talk system's step 6) changed some of it; those items are ticked or
marked "Updated 2026-12-16".

**Choices of mine that are yours to make**

- [ ] **How many guests:** two at the Cottage, three at the Timber House, four at the Manor.
- [ ] **One portion for each person,** so supper for four guests takes five of the same dish.
- [ ] **Standing a guest up costs nothing** but a line the next day.
- [ ] **Tobin invites himself** to the first supper, below the 3-heart rule.
- [ ] **The core choice comes in Chapter 1, before anyone can say whose it was.** `story/mysteries.md` wants
      Tobin, Thessaly or the System to say what the core is first; here only the System speaks, and it
      names nobody. Chapter 2 is built and did not move the choice; Bram's last words now change with it
      (`night_end` in `src/data/ch2.js`). The other way is still open: hold the choice until someone in a later
      chapter says what the core is. *(Updated 2026-12-16.)*
- [ ] **Laying the core in the hearth costs the Riftsteel Blade,** the best weapon the workbench makes.
- [ ] **A night at home gives what the Inn gives,** so the Inn has nothing to offer once the house is mended.
- [ ] **The core's rest bonus and supper's are both max RP +10% and they multiply** (about +21% together).
- [ ] **Four of the six dishes leave nothing for the next day when eaten alone** (they have no ATK or DEF
      bonus to carry over).
- [ ] **Bram's chair quotes "Something inside remembers you"** in one of its six sets of lines. It is the most
      direct hint in the build.
- [ ] **The chest is indoors only,** so every visit to it is a fade in and out.
- [ ] **One hearth drawing for all three mended houses,** at three sizes, in place of the tavern's hearth for
      the first two.
- [ ] **When the table is laid** (from six, while guests sit at it), and **the rift cinder's glow.** Neither
      was in the plan.
- [ ] **The oak style is dark.** The black cat, the fire irons, the pennant and the red hanging are hard to
      see in it, after two rounds of lightening.
- [ ] **Every number is a first guess:** bond points, the taste bonuses, the rest bonuses, Hearth Ward by
      house level, the two styles' costs. None has been balanced in real play.

**Words nobody but me has read**

- [ ] **About 400 lines from the house plan,** all text only: supper (292 in `src/data/talk/_supper.js`, 13
      day-after lines in the talk files), the keepsakes (34 in `src/data/keepsakes.js`), and the hearth, chair,
      hatch, cat, core and morning lines (about 55 in `src/data/hearth.js`). Whether each person sounds right is
      for you to say. Since then more were added: supper and gift lines for Percy and Thessaly (Chapter 2, second
      round), and 348 supper lines with gifts for Wren, Hollis and Pell (talk step 6). `keepsakes.js` now has 17
      keepsakes, 10 of them first-supper gifts. *(Updated 2026-12-16.)*

**Where a drawing and its words disagree** (the words were left alone)

- [ ] **The mounted koi** is a painted fish on a wooden plaque with orange patches; its line says a board cut
      to the fish's outline and painted pale.
- [ ] **The trial pennant** has four knots in its cord; its line says five.
- [ ] **The whetstone** looks like a small stone trough; its line says worn hollow down the middle.
- [ ] **The rank certificate** shows a seal and a ribbon and no rank; its line names the rank.
- [ ] **The pet basket** is by the west wall, two units from the fire; its line says "by the fire".
- [ ] **The black cat has amber eyes.** Canon gives only her colour.

**Named in the plan or the canon and not built**

- [x] Tobin's 5-heart event (Bram's chessboard), which belongs in this room. Built in the talk system's step 6
      (2026-12-16): he teaches you Bram's opening at your table, beside the board.
- [ ] The blade that whispers *mind the roof* if the core is forged. The item only says "It whispers."
- [ ] Anything at the hearth to show the Hearth Kitchen is fitted (a pot, a crane, an oven).
- [ ] The Manor's banner. Wall hangings came with the room styles, and the default style has none.
- [ ] A sitting pose for guests, the dish on the table, anyone walking in through the door.
- [ ] Windows upstairs. Partners moving in. More styles, and the two shops that would sell them. (The cellar
      and the lantern are built, in Chapter 2.) *(Updated 2026-12-16.)*

**Never tested**

- [ ] **Nothing in the house has been played with real key presses from start to finish.** Every check used
      teleports and values set by script on the `[::1]` save. In particular: the Warden was never fought to
      get the core; no keepsake was earned by doing the thing that earns it; nobody gathered the materials
      for a house or a style.
- [ ] **Since the art went in:** a supper served from start to finish (with the stools and the laid table);
      making or switching a style; the upstairs rooms and the Timber House with the drawn textures; the
      house at night with the drawn textures; the house on a phone-sized screen.

**Step 9, paperwork** (2026-12-15)

- [ ] **`GAME_DESIGN.md`:** the base section is rewritten from the build, and four lines elsewhere were
      brought into step (relationships, cooking, the code map). The rest of the file was not checked for
      things that have gone stale.
- [ ] **`TALK_SYSTEM.md`:** a new part of section 2, "Built with the house: supper". The list of news kinds
      under step 2 was left as written; the note says `supper` is missing from it.
- [ ] **`story/world.md`:** a new part of section 3, "Your homestead, inside", and a sentence each in the
      homestead row, the Residential row and the part on the System. It is all taken from the game's own
      text. Some of that text was mine to begin with and is now in the bible as canon: the hearthstones
      being older than the walls, Bram's Hearth-day stew, the brass token the Gate Chamber gives, the
      pennant of the trial ring, the Bureau's desk lamps, and "M. Ashdown, Assessor". Strike any you do not
      want kept.
- [ ] **I did not write the first-supper gifts up as a custom of the town.** The bible lists what each of the
      five left and says no more.
- [x] **The other story files were not touched,** and two are now behind the game on the Warden's Core:
      `story/mysteries.md` (it wants someone "saying what the core is before you decide", and says "the house
      gets warmer") and `story/main_story.md` (it still words the choice as a thing to make: "Make that a
      choice"). *Done since (2026-12-16): both now describe the choice as built.*
- [x] **`HOUSE_HANDOFF.md` was removed** on 2026-12-16, with the house built: it described the house before the
      plan. It is still in git (`git show HEAD:HOUSE_HANDOFF.md`). `HOUSE_PLAN.md` is the record of what was built.

## The house, step 1: the rooms (`HOUSE_PLAN.md`)

- [x] **Nothing here has new art yet.** The bed and the guest bed are plain wooden boxes and the bedroll is a
      blue cloth box (the `box` option of the `furniture` prop). Bram's chair is the Bureau lounge's red
      armchair. The ruin's "cold grate" is the tavern hearth drawn darker (the new `tint` option), so it still
      shows a fire. The art list is in `HOUSE_PLAN.md` §6. Done in step 8: all of these are drawn, and the cold grate
      has no fire in it.
- [ ] **The look-at lines are stand-ins.** Cold Grate and Guest Bed have one line each. (The chair got its
      lines in step 3.)
- [x] **The hearth does nothing yet.** Done in step 2: you cook at it and a night at home rests you.
- [x] **The Manor's "long table" is two small tables side by side.** (Supper is served at the table since step 4.)
      Done in step 8: one drawn long table.
- [ ] **The bed menu still uses the old door lines** ("A bedroll in the ruins of the old homestead…", "Home. The
      hearth crackles softly."), kept word for word in case they are voiced.
- [ ] **The Storage Chest moved indoors and the yard has an empty spot** where it stood (`slots.chest` in
      `maps.js` is unused). Every visit to the chest is now a fade in and out of the house.
- [ ] **The ruin is an interior that is not `indoor`.** That gives it daylight, night and rain for free, and it
      also gets the outdoor fog and fireflies. It stands in a 5-tile margin of field with six trees that are not
      in the town map: the view from inside does not match the yard outside (no fence, no Home Board, no town).
- [ ] **Upstairs rooms carry the house's name,** so the banner says "Timber House" again when you climb to the
      loft. The loft and the Manor's upstairs have no window, wardrobe or washstand yet. (Step 8 added a wardrobe
      and a washstand to each. There is still no window upstairs.)
- [ ] **The Manor's guest room is one bed in the same room as yours,** with no wall between them.
- [ ] **You wake beside your bed after fainting too,** and Lio's "a hunter carried you back" line now plays
      inside your house (upstairs, from the Timber House on). Nobody is drawn standing there.
- [ ] **A save made inside a room the house no longer has** (only possible by hand-setting the level) is put at
      the door of the current tier.
- [ ] **`reach.mjs` now checks the six house maps too** (it is `tools/checks/reach.mjs`). Since Chapter 2 it also
      checks the cellar, the Academy, the Auction House and the tower. It still does not check the other
      interiors (Bureau, Tavern, Library, Appraisal Office, Gate Chamber). *(Updated 2026-12-16.)*
- [ ] **Tested by teleport and hand-set values only,** on the `[::1]` save: each tier entered from the yard or
      loaded directly, bed, chest, both flights of stairs, sleeping, fainting, leaving by the door, the pet
      following in. The upgrade from one tier to the next was first played in step 2 (see below).

## The house, step 2: the hearth (`HOUSE_PLAN.md`)

- [ ] **The fire is the same drawn hearth at every tier.** The small fire, the full fire and the great hearth
      differ only in how brightly the sprite glows, how strong and far-reaching its light is, how many embers it
      throws (a new `ember` particle) and, at the Manor, a sprite drawn 20% larger (`FIRES` in `interiors.js`).
      The ruin's cold grate still shows a painted fire. (Since step 8 it is one farmhouse hearth at three sizes,
      and the cold grate is drawn cold.)
- [ ] **Fitting the Hearth Kitchen changes nothing you can see.** There is no pot, crane or bake-oven at the
      hearth, and none is in the art list (`HOUSE_PLAN.md` §6). The oven's old spot in the yard
      (`slots.kitchen` in `maps.js`) is left empty, like the chest's.
- [ ] **Once the kitchen is fitted the hearth opens the cooking panel at once,** so its look-at lines can no
      longer be read. Since step 3 the panel's heading carries a few words about the fire in their place.
- [ ] **The hearth's lines are stand-ins:** one look-at line for each tier, and "There is nothing to hang a pot
      from. The Home Board lists a Hearth Kitchen." Text only.
- [ ] **The cooking panel is titled "The Hearth"** (it was "Hearth Kitchen"). The facility on the Home Board
      keeps its name.
- [ ] **The evening light was tuned by eye in a small pane** (`HOME_NIGHT` in `time.js`, `lampGain: 0.4` on the
      house maps, the light numbers in `FIRES`). After dark the house reads dark and warm more than blue: blue
      light on brown boards goes muddy. The east end of the Manor's great room, by the stairs, is the darkest
      place in the house. The light follows the hour only, not the weather.
- [ ] **The house lamps are turned down at every hour,** so by day they are dimmer than lamps in other interiors.
- [ ] **The lamp pool learned three things** to make the fire possible: a strength, a reach and a falloff for
      each light (`lightI`, `lightR`, `lightD` on a `furniture` prop) and a `lampGain` for a whole map. Every
      other map uses the old values.
- [ ] **The home rest bonus is the Inn's, through the same `save.rested` flag.** No bonus in the ruin or after
      collapsing at 2 AM. Nothing on the HUD or the status screen shows that you are rested (true of the Inn
      too). Once the house is mended the Inn has nothing to offer but a bed in town.
- [ ] **The morning line is a System pop-up that passes by itself,** not a dialogue box, so there is nothing to
      press each morning. The Inn's "Well rested" line is still a dialogue box. To make the line readable,
      every System pop-up now stays up longer when its text is long (60 ms a character, `ui.js`).
- [x] **One of the ten morning lines cannot play yet.** The line for a new keepsake reads `save.home.day`.
      Done in step 6, where it was played. The core and supper lines play since steps 3 and 4.
- [ ] **The ten morning lines are in Chapter 1's register.** Chapter 2 has its own (`level2`, `supper2` and
      `known` in `src/data/hearth.js`); later chapters still need theirs (`story/mysteries.md`).
      *(Updated 2026-12-16.)*
- [ ] **The ruin says the same line every morning** ("Hearth status: COLD…"). Each mended tier has two lines
      that take turns by the day.
- [ ] **Hearth Ward's numbers are the plan's first guesses** (30 / 35 / 40 / 45% and 4 / 4.5 / 5 / 5.5 s). The
      Arts tab shows the current numbers; raising the house shows a toast with the new ones if you know the Art.
- [x] **`GAME_DESIGN.md` still describes the Kitchen as a yard facility** and the Inn as the only rest bonus.
      Done in step 9.
- [ ] **Tested on the `[::1]` save by teleport and hand-set values:** the hearth prompt and lines without the
      kitchen; the cooking panel with it (opened, nothing cooked); the yard without the oven; night in the
      Cottage, Timber House, Manor and the Manor's bedroom; a night's sleep at every tier, after a collapse and
      at the Inn; Hearth Ward cast at every tier. Two upgrades (to Timber House and to Hearth Manor) were made
      through the Home Board with materials given by script, not gathered. The test save is left on day 37 in
      the Cottage with the chest and kitchen built.

## The house, step 3: Bram's things (`HOUSE_PLAN.md`)

All the new text is in `src/data/hearth.js`, text only.

- [ ] **The core choice comes before anyone says whose it was.** This is the open choice in `HOUSE_PLAN.md` §8.
      The System says three things (an anchor; a person held it; they have finished holding) and no more.
- [ ] **The choice is offered only while the core is in your pack** and the house is mended: a hint from the
      System the first time you walk in with it, and a short menu at the hearth. A core left in the chest
      offers nothing.
- [ ] **"Keep it, to forge" settles nothing.** The hearth goes on asking until the blade is made; making the
      Riftsteel Blade is what sets `home.core` to `'blade'`. A save that already owns the blade is given
      `'blade'` on load.
- [ ] **Forging is unchanged.** The blade that whispers *mind the roof* (`story/mysteries.md`) is not built; the
      item only says "It whispers."
- [ ] **With the core in the hearth the Riftsteel Blade is still listed at the workbench** and can never be made.
- [ ] **The gold fire is the same sprite** with its glow, light and embers recoloured. The core is not drawn
      among the coals. The room is rebuilt behind a short fade to show the change.
- [ ] **The rest bonus with the core is max RP +10%,** a first guess, kept as `save.restedRp` beside the Inn's
      `save.rested`. Step 4's supper bonus is also max RP +10%, and the two multiply (about +21% together).
- [ ] **Bram's chair has six sets of lines** (ruin; mended; after the System's line at the rift; after the rift
      closes; core in the hearth; core in the blade). They are mine. One quotes "Something inside remembers
      you", which is the plant `story/mysteries.md` asks for and the most direct hint in the build. In the ruin
      the chair is still called "Worn Armchair" and its lines say whose it is; it is not under a fallen beam.
- [x] **The cellar hatch is a dark flat box** by the west wall of each mended tier, walked over, with two lines.
      It is not in the ruin. When it is drawn it has to lie flat, and `furniture` sprites stand upright. Done in
      step 8: drawn from above and laid flat. It is still not in the ruin.
- [x] **The cat is the Ginger Cat drawn dark,** standing, facing right, on the roof and by the fire alike. Her
      own two drawings (sitting, asleep) are in the art list. She is called "Black Cat" and never named, as her
      name is Chapter 2's. Done in step 8: she has her own two drawings. She is still never named. *(Updated 2026-12-16: Tobin names her Soot in Chapter 2.)*
- [ ] **Her days are about two in five, in no pattern,** from the day number (`sootAt`). No roof in the rain;
      with the core in the fire she also comes in on wet days. She is only ever on the ground floor.
- [ ] **On the roof she is looked at from a spot in the yard** right of the door. Her height on the ridge is
      worked out in `base.js` from numbers copied from `buildings.js`; a change to the roof shape would leave
      her floating or sunk.
- [ ] **The sill sign reads "empty" on her days.** There is still no cat drawn on the sill on the other days.
- [ ] **Your pet takes no notice of her** and walks through her.
- [ ] **Sable "loves" the Warden's Core as a gift** in `npcs.js`, but key items cannot be given, so that never
      comes up.
- [ ] **Small engine changes:** a look-at's lines and a sign's text can be worked out from the save; a prop can
      change with the save (`dyn`); the cooking panel takes a heading line.
- [ ] **Tested on the `[::1]` save with hand-set values.** The core was put in the pack by script (the Warden
      was not fought). Seen in play in the Cottage: the hint, the hearth menu, keeping, laying it in, the gold
      fire, the morning line and the RP bonus, the cat by the fire, the hatch, the chair after the rift. The
      roof cat and the empty sill were seen on a day picked by script. The chair's earlier lines and the blade
      path were checked by calling the code, not by playing Chapter 1. The hatch and cat were not looked at in
      the Timber House or the Manor (same coordinates). The test save is left on day 39 in the Cottage with
      the core in the hearth.

## The house, step 4: the supper engine (`HOUSE_PLAN.md`)

The engine is `src/systems/supper.js`; its words are in `src/data/talk/_supper.js`.

- [x] **Every line of supper is a stand-in until step 5.** Written in step 5 (see below).
- [ ] **Guests stand at the table.** There are no stools, no sitting pose and nothing on the table; the dish is
      never shown. Guests appear in their places when you come in (or at six if you are already indoors) and
      vanish behind the fade when supper ends. Nobody walks through the door. (Step 8 added a stool at each
      seat and a laid table. There is still no sitting pose and the dish itself is never shown.)
- [ ] **A dish with no lasting effect leaves nothing for tomorrow.** "The dish's effect lasts all day" was built
      as: the dish's ATK or DEF bonus holds all of the next day. Grilled Fish, Berry Jam, Mendleaf Tea and
      Honey Cake have no such bonus, so eaten alone they give only their usual HP and RP. With company the
      max RP +10% comes whatever the dish.
- [ ] **A dish is anything the hearth can cook** (the six cooking recipes), made or bought. Bread, ale and
      cider are not dishes. Everyone at the table eats the same dish.
- [ ] **Numbers are the plan's first guesses:** 60 bond points for one guest, 30 each for company; +20 loved,
      +10 liked, −10 disliked; friendship bonuses (the locket, Charm) multiply the gains. Two hours pass.
      Supper alone can start until midnight; guests wait from six to nine.
- [ ] **Asking has two ways to hear no:** a standing engagement on Hearth-day (Tobin's chess, and since talk
      step 6 Wren, Hollis and Pell too, `SUPPER.routine`), and anyone in a `busy` mood. Moods are rolled each
      morning since talk step 3 (`src/systems/life.js`), so anyone whose temper allows `busy` can decline.
      Someone who declines can be asked again at once and says the same thing. *(Updated 2026-12-16.)*
- [ ] **Talking to a guest at the gate or the table gives one line** and no menu, so no gift or other talk
      until supper is over. A quest hand-in still comes first.
- [ ] **Being stood up:** anyone asked and not served by the time you sleep says one wry line the next time you
      talk to them (within two days), then carries on as usual. It costs no bond points. Going to bed before
      six counts as standing them up.
- [ ] **Tobin's first supper** is set off by fitting the Hearth Kitchen (or by loading a save that already has
      one). He adds himself the first evening a seat is free, with a System tip, and comes back every evening
      until he is fed; he is never "stood up". He leaves you a turnip. His refusing Bram's chair is one line.
- [x] **The supper news kind is recorded and nobody reacts to it yet.** Each of the eight people with a talk
      file has a line or two since step 5.
- [x] **`hosted` events are emitted for step 6** (the first time each person comes, for their keepsake). Used
      there.
- [ ] **Guests at the gate stand still in fixed spots** round the `homestead_gate` waypoint. The gate is by the
      Home Board, inside the yard.
- [ ] **Sable can only be asked after Chapter 1** (she is not in town before) and only between four and six,
      the hours she is out.
- [ ] **The table's prompt always reads "Supper",** whatever the hour and whoever is there.
- [ ] **Tested on the `[::1]` save with hearts, dishes and the clock set by script:** asking Mira and Garrick
      through the menu; Tobin's Hearth-day refusal; Tobin arriving uninvited; both walking to the gate and
      their gate line; two guests seated in the Cottage and four in the Manor; serving for two, three and
      five; one guest's private scene and a loved dish; supper alone; the next day's DEF and RP; the morning
      line; a guest stood up and their line; guests arriving at six and leaving at nine while you are indoors.
      Not tested: the Timber House's three seats, Sable as a guest, a disliked dish, a `busy` refusal. The
      test save is left on day 44 in the Cottage.

## The house, step 5: the supper writing (`HOUSE_PLAN.md`)

292 lines in `src/data/talk/_supper.js` and 13 day-after lines in the eight talk files. Text only.

- [ ] **Nobody but me has read these lines.** They follow the voice notes and the who-knows-what table in
      `story/characters.md`, and the lint script checks them for later chapters' names, but whether each
      person sounds right is for Drew to say.
- [ ] **A private evening stops short of that person's heart events.** Three scenes hint at them without
      telling: Garrick's "used to eat with a crew" (his 5-heart event is the tavern mantel), Sable looking at
      the palm of her glove (her 5-heart event is the gloves), Mira's "My mother used to say" (the locket).
- [ ] **Three pair scenes lean on things said elsewhere.** Mira and Sable's second scene quotes Sable's
      "cause unknown" report, which she files two days after Chapter 1 ends; a supper on the first day or
      two could play it early. Lio and Tobin's second scene gives Tobin a wheeze, ahead of his winter cough
      in Arc II. Sable and Tobin's first says the turnip has been on the gatepost "nine days" whatever the day.
- [ ] **Dish lines do not know the dish.** Each person has one line for each of loved, liked, neutral and
      disliked, written to fit any of the six dishes. The narrator "brings" every dish "from the hearth",
      jam and tea included.
- [ ] **One line per slot for most things.** Two for accepting, declining and being stood up; one for
      arriving, sitting down, being the only guest and each taste. A regular guest hears them again.
- [ ] **Each private scene is fixed to a heart band** (3–4, 5–6, 7 and up), so the same guest alone plays the
      same scene every time until their hearts move on.
- [ ] **Each pair has two scenes that take turns.** With three guests the middle one is in both scenes; with
      four, two pairs talk and the other four pairings stay silent that evening.
- [ ] **Sable has no "heard" line** because she only hears big news; she speaks of supper only when she came.
- [ ] **Wren, Hollis and Pell say their line when they hear of any supper,** and cannot say who came.
- [ ] **The stand-ins stay in the file** (`any`, `pairAny`) for people who become bondable later.
- [ ] **The lint script reads the supper file:** shapes, who may speak in a scene, scene lengths, pair keys,
      every pair written, and no reveal word of a later chapter anywhere. It was tried once with a planted
      error of each of two kinds and caught both.
- [ ] **Tested on the `[::1]` save:** three guests in the Timber House (two pair scenes), one guest with a
      disliked dish and a 5-heart private scene, and the next morning's lines from two guests and from Tobin
      hearing of it. Each person's other private scenes and most pair scenes were read, not played. The test
      save is left on day 47 in the Cottage.

## The house, step 6: keepsakes (`HOUSE_PLAN.md`)

Built 2026-12-14. The list and every line are in `src/data/keepsakes.js`; `src/systems/keeps.js` gives them;
their spots are in `src/world/interiors.js` (`keepsDown`, `shelf`, `bedside`).

- [x] **Ten of the twelve are plain boxes until step 8.** Only the curio shelf has a drawing (the Appraisal
      Office's). The window over the sill is a blue box at every hour. Each keepsake names the sprite it
      expects (`art: 'keep_…'`); the reading lamp's should include its small table, and `windowsill` is a
      fixture of the room, drawn whether or not the moonpetal is on it. Done in step 8: all twelve and the
      window are drawn.
- [ ] **Nobody but me has read these lines** (34: two for each look-at, two for each of the five gifts). Since
      then five more gifts were added (Percy, Thessaly, Wren, Hollis, Pell): `keepsakes.js` now has 17
      keepsakes, 10 of them gifts. *(Updated 2026-12-16.)*
- [ ] **The mantel and the wall are each one look-at** that reads out everything there, two lines a thing. A
      full wall is eight lines in a row.
- [ ] **The mantel prompt is on the right half of the hearth;** the left half and the middle still say Cook.
      Somebody who always walks up to the middle never sees it.
- [ ] **The wall is a bay between the chest and the shelf.** To make it, the Timber House bookshelf moved
      from 8.2 to 9.0 and the Manor's two from 8.2 and 9.6 to 9.0 and 10.4.
- [ ] **The curio shelf takes a bookshelf's place** (the Timber House's only one, the Manor's second) when it
      is earned; the bookshelf is gone from then on.
- [ ] **The Manor has its display case now** (plan §2), and the rift cinder is kept in it there, not on the
      mantel. The drawn case already has things in it, so its lines call them odds and ends. The Manor's
      banner was not added: wall hangings are step 7.
- [ ] **The mounted koi is a board cut to the fish's outline,** not the fish, so the koi you caught can still
      be sold, cooked or given.
- [ ] **The koi is the only one a save cannot be given after the fact.** The save keeps no count of fish, so
      it is given on the catch itself; a koi caught before this build does not count. The other eleven are
      tests on the save, run whenever a map loads, so an older save gets what it has earned at once, with one
      toast for the lot.
- [ ] **Earning one out in the world is a toast and nothing else.** Only the gifts have a scene (ten now, five
      when this was written). *(Updated 2026-12-16.)*
- [ ] **A gift plays at the end of that guest's first supper,** after the evening's scenes: two lines each, so
      three new guests at once add six. A save that had already hosted someone gets their keepsake without
      the scene (only the test save is in that state).
- [ ] **Mira's gift says "I told myself I'd bring nothing"** to sit with her accepting line ("I'll bring
      nothing, because I'll panic about what to bring"). Lio's is the moonpetal "grown in soil from your
      garden", which is her 3-heart event's flower whether or not that scene has played.
- [ ] **One supper line changed:** Lio's "Your windowsill faces south" is now "gets the light all morning",
      because the sill is on the north wall.
- [ ] **The morning line for a new keepsake now comes before the one for supper** (`hearthMorning`), since a
      first supper gives both. A keepsake earned while the house is too small gives no morning line, then or
      when it appears.
- [ ] **The certificate reads your present rank** and always names M. Ashdown as the assessor.
- [ ] **"Five finds identified" is five kinds of find,** counted as the Appraisal Office ledger counts them.
- [ ] **The pet basket is dressing.** Your pet does not sleep in it.
- [ ] **The black cat's look-at moved nearer to her** (`dz: 0.35, r: 0.8`) so the fire irons and the basket
      do not take her prompt.
- [ ] **New in the prop code:** `lift` (a piece raised off the floor), a `box` that is a list of boxes, a
      light on a piece that has no drawing yet, and a prop kind `spot` that draws nothing and only carries a
      look-at.
- [ ] **`reach.mjs` does not see props with an `if`.** The solid ones here stand in a corner (fire irons,
      the lamp's table) or where a bookshelf already stood.
- [ ] **The lint script reads the keepsake file:** fields, that each is unearned on a new save and earned on
      a full one, one gift for each person who comes to supper, who speaks in a gift, and no reveal word of
      a later chapter. Tried with a planted wrong speaker and a planted "Soot"; it caught both.
- [ ] **Tested on the `[::1]` save:** every spot in the Cottage, Timber House (both floors) and Manor ground
      floor, each prompt found by standing at it, all look-at lines read in play, Lio's first supper with her
      gift and the moonpetal on the sill afterwards, the morning line, and the toasts for a ruin and for a
      house too small. The koi, pennant, token, shelf and basket were earned by a script setting the save and
      sending the game's own event, not by fishing, fighting, appraising or adopting. The gifts of Tobin,
      Garrick, Mira and Sable were read, not played. The Manor's bedroom lamp was not looked at. The test
      save is left on day 49 in the Cottage with eight keepsakes, the pet basket waiting for a bigger house.

## The house, step 7: room styles (`HOUSE_PLAN.md`)

Built 2026-12-14. Data in `src/data/rooms.js`; `Base.makeStyle` and `Base.setStyle` in `src/systems/base.js`.

- [x] **Everything you see is a stand-in until step 8.** The four surfaces (`floor_pale`, `floor_oak`,
      `wall_white`, `wall_oak`), both rugs and both hangings are generated in `src/art/textures.js`. A drawn
      texture of the same name replaces a surface (`tools/process_texture.py`); a drawn sprite named
      `rug_rush`, `rug_red`, `hanging_plain` or `hanging_red` replaces a rug or hanging (the `rug` and
      `hanging` prop kinds look for one first). The rug sprite is laid flat and stretched to the rug's size,
      so it wants drawing from straight above. Done in step 8: all eight are drawn.
- [ ] **Making a style puts it on at once.** The plan only says you switch at the Home Board; I thought a
      style you have just paid for should show when you next walk in. The board switches back.
- [ ] **The Workbench lists the two styles under "For the house"**, below the gear, once the house is
      mended. They are not `RECIPES` entries: they give no item, one costs gold, and each is made once. The
      Workbench now shows your gold at the foot.
- [ ] **The Home Board has two tabs,** "Homestead" (what it was) and "Rooms". In the ruin the Rooms tab
      lists the styles with a line saying the house must be mended first.
- [ ] **The Manor lost its red carpet.** Its ground floor and bedroom had carpet tiles from step 1. A style's
      rug now takes that place, so "As Bram Left It" is bare boards in the Manor too.
- [ ] **One rug and one hanging to a room.** The rug is under the table downstairs and beside your bed
      upstairs. The hanging is over your bed upstairs. Downstairs the north wall was full after step 6, so
      it hangs on the strip between the hearth and the window, behind Bram's chair, with its foot hidden by
      the chair. In the Manor that strip is 0.9 wide and the hanging 0.85.
- [ ] **Neither can be looked at,** and nobody remarks on your rooms. The plan asked for no lines here.
- [ ] **The oak style is dark,** and the black cat by the fire and the dark placeholder boxes (fire irons)
      are hard to see against it. I lightened the stand-in oak once; the drawn textures should be judged with
      the cat in the room. (Judged in step 8: the drawn oak was lightened, and she is still hard to see.)
- [ ] **Stairs, the doormat and the low front wall's top do not follow the style.** The treads stay plain
      wood and the mat stays red.
- [ ] **A style adds nothing to Hearth Power** and changes no numbers. It is looks only.
- [ ] **A style the save names but the game no longer has falls back to the default** (`styleOf`), so
      removing or renaming one later will not break a save; the save keeps the old name in `home.styles`.
- [ ] **Switching while standing in the house rebuilds the room behind a fade** (`Base.setStyle`). The board
      is in the yard, so only a test reaches this today.
- [ ] **New tile types** `home_floor` and `home_wall` (textured by `topKey` and `sideKey` in `world.js`);
      **new prop kinds** `rug` and `hanging`. Both props carry an `if`, are never solid, and so do not
      matter to `reach.mjs`.
- [ ] **The lint script reads `rooms.js`:** known fields, a name and description, textures that
      `textures.js` generates, a cost in real items for all but the default, the fallback, and no reveal
      word. It now imports `src/data/items.js`.
- [ ] **Tested on the `[::1]` save:** both styles made at the Workbench by clicking Make (materials and gold
      taken, "✓ Made" after), switching on the Rooms tab by clicking Use, all six rooms looked at in oak, the
      Cottage and Manor ground floor in whitewash, the Manor in the default, the Rooms tab in a ruin, a save
      naming an unknown style, and a switch made indoors. The materials and the Workbench were given by
      script: the test save has no Workbench. The loft and the Manor's upstairs were not looked at in
      whitewash, and the upstairs hangings were moved over the beds after the loft was looked at (the
      Manor's was seen in its new place, the loft's was not). The test save was put back as step 6 left it:
      day 49, Cottage, default style, no styles owned.

## The house, step 8: art, sheet 1 of 4, Home furniture (`HOUSE_PLAN.md`)

Drew asked on 2026-12-14 that the art look 2.5D or 3D, "not flat like an image just plopped on there".

- [ ] **Drawn pieces are folded over real depth (`src/world/relief.js`).** Until now every drawn piece was one
      upright card. A piece listed in `RELIEF` is the same picture wrapped over a front face, a top, what rises
      behind the top, and two ends, each where that part of the piece is in the room, with a soft shadow on the
      floor under it. The fold lines are two numbers per picture, read off the art by eye. The camera follows
      but never turns, so the picture shows as drawn; if the camera is ever made to turn, folded pieces will
      smear and need real models.
- [ ] **The heights are worked out for the camera's angle (about 40 degrees).** The art is close to that angle
      but not exact, so the true sizes are a little off: the great hearth's mantel works out at 1.92 units, the
      cold grate at about 1.9, the stools at 0.69. On screen they look as drawn. It only matters to shadows and
      to what hides what.
- [ ] **Folded pieces do not dissolve when you stand behind them.** Cards do (the dither that keeps you in
      view). A folded table hides your feet instead. Nothing folded is tall enough to hide you whole except
      the hearths, which stand on the wall.
- [ ] **Every drawn floor piece now has a soft shadow under it, in every room of the game,** not only the
      house: the tavern, the Bureau, the library and the pieces outdoors. `shade: false` on a piece turns it
      off. The tavern was looked at; the Bureau and the library were not.
- [ ] **The chest is folded too,** wherever it is used (the house, the gate chest). Its art is drawn from lower
      down than the new sheet, so its lid works out deeper than it is. The bookshelf, curio shelf and display
      case are still cards, with the shadow.
- [ ] **One hearth for all three mended tiers.** The plan drew a great hearth for the Manor only and kept the
      tavern's hearth (with its lion shield and candles) for the Cottage and the Timber House. The new
      farmhouse hearth is used for all three, at 0.8, 0.9 and full size, because the shield is the Bureau's
      and the mantel had to be empty for the keepsakes. The tavern keeps its own. `FIRES` in `interiors.js`.
- [ ] **The mantel is a real shelf now.** Keepsakes stand on it at `MANTEL_Y` (1.92 at full size) and
      `HEARTH_Z`; both are typed in by hand from the fold, not read from it. The three mantel keepsakes are
      spread wider than before. They were boxes until sheets 3 and 4, and are drawn now.
      *(Updated 2026-12-16.)*
- [ ] **The sheet was cut to fit (`tools/prep_home_furniture.py`).** The stools were cut off the supper table
      and are pieces of their own; the long table's plain middle was stretched 2.1 times so it seats four; the
      great hearth was widened by a quarter. The cut leaves each stool's inner edge without its outline.
- [ ] **A stool stands at every guest's seat,** a little in front of the guest, so a guest shows from the
      waist up. The stools are not solid: you walk through them. You have no stool; you stand at the table.
- [ ] **Tables and seats moved** so each table sits on whole tiles and blocks what it covers: the Cottage
      table from 6.0 to 6.5, the Manor's two round tables became one long table at 7.5, 5.5 (three tiles
      blocked), and every seat moved with them. The rugs were recentred. Bram's chair moved a little, to
      4.9, 1.75. The hearth's own spot moved back to z 1.3 so its face is where the card stood.
- [ ] **The cellar hatch is drawn from straight above and laid on the floor** (a `rug` prop with `sunk`),
      with a dark gap round it. It no longer goes through the `furniture` kind.
- [ ] **The long table has a candlestick drawn on it,** unlit. It is part of the picture.
- [ ] **The ruin's chair is the same chair with a grey tint;** the ruin's cold grate has no tint. The plan's
      "fallen beam" over the chair is on sheet 2.
- [x] **Not drawn yet:** the bedside table and lamp, the windowsill, the keepsakes, the rugs and hangings, the
      four wall and floor textures, rubble, wardrobe, washstand, guest bed, basket, and the black cat's own
      art. They are the remaining three sheets and four textures. All drawn since.
- [ ] **The old `armchair`, `table` and `hearth` art is still used** by the tavern and the Bureau, unchanged.
- [ ] **Tested on the `[::1]` save:** all six rooms looked at with the new pieces; walking behind the Cottage
      table and the Manor table (feet hidden, no dither); two guests seated in the Cottage; the interaction
      spots listed for the Cottage (hearth, chair, hatch, chest, mantel, bed, table). Not tested: sleeping,
      cooking at the hearth, or a whole supper played through with the new seats; the loft; three and four
      guests; the hearth with the core in it (gold fire); night. Lint, reach (9 maps) and build pass. The
      test save was put back as it was (Cottage, default style).

## The house, step 8: art, sheet 2 of 4, Home dressing (`HOUSE_PLAN.md`)

- [ ] **The plan never said where the washstand and wardrobe go.** I put one of each in the loft and one of
      each in the Manor's upstairs, along the north wall, and took out the bookshelves I had put there as
      filler in step 1. Neither can be looked at; no lines were written.
- [ ] **The wardrobe is drawn squat,** more a cupboard: it works out about 1.7 units high, a little over your
      head.
- [ ] **The fallen beam is drawn propped on a post with stones at its foot,** not lying corner to corner as
      asked. It stands behind Bram's chair in the ruin as a plain card (it leans in the plane of the wall),
      2.2 units wide, with no floor shadow, and you walk through it. One heap of rubble is at its foot and
      one by the west wall, where the two rocks were; they block the same tiles the rocks did.
- [ ] **The rubble, the beam and both cats are cards,** not folded: a heap and an animal have no flat top to
      fold over. The washstand, wardrobe, guest bed and pet basket are folded.
- [ ] **The black cat has her own art:** sitting on the ridge, asleep on the hearthstone. Her amber eyes are
      my guess; canon gives her colour only. Asleep, she moved from beside the west wall to the left front
      of the hearth (2.2, 1.95), head toward the chair, as her line says. The files are named
      `blackcat_sit` and `blackcat_sleep`, so her name is not in the file names. It is in the game's text from
      Chapter 2, when Tobin names her Soot (`src/data/hearth.js`, the `soot_named` flag). *(Updated 2026-12-16.)*
- [ ] **The cat on the roof had a floor shadow floating at the ridge** after sheet 1's change (a shadow under
      every card). It is turned off for her. Nothing else stands above the ground that way, as far as I know.
- [ ] **The guest bed is the blue one.** `bed()` in `interiors.js` takes the art as its last argument.
- [ ] **The pet basket keeps its spot by the west wall** (1.5, 3.45), about two units from the fire. The plan
      says "by the fire".
- [ ] **Tested on the `[::1]` save:** the ruin, the loft, the Manor's upstairs, the Timber House with the
      basket and the cat asleep (core laid in the hearth and rain set by script), and the cat on the ridge
      seen from the yard (day moved on by script to one she comes on). Not tested: looking at the cat or the
      basket, the Cottage and Manor ground floors again. Lint, reach (9 maps) and build pass. The test save
      was put back as it was.

## The house, step 8: art, sheet 3 of 4, Keepsakes 1 (`HOUSE_PLAN.md`)
- [ ] **Eight keepsakes are drawn** (`art-src/home_keepsakes1.png`): the turnip jar, the potted moonpetal, the
      fire irons, the reading lamp on its table, the whetstone, the rift cinder, the rank certificate and the
      mounted koi. The trial pennant, the gate token, the window and its sill were boxes until sheet 4, and are
      drawn now. *(Updated 2026-12-16.)*
- [ ] **They are drawn bigger than the things would be,** so they can be made out at 48 pixels to a unit: the
      jar is 16 by 20 pixels, the cinder 18 by 12. The cinder is "no bigger than your thumb" in its line and
      about a third of a unit wide on the mantel. The sizes in `tools/process_flora.py` are my guesses.
- [ ] **Three ways of giving them depth** (`furniture` in `src/world/props.js`): a thing on the mantel or the
      sill is a card with a soft shadow under it (`rest`); a thing on the wall hangs upright a finger off the
      plaster with a dark copy of itself behind it as a shadow (`wall`); the lamp's table is folded like the
      other furniture (`keep_lamp` in `src/world/relief.js`).
- [ ] **The wall shadow is fixed, down and to the right,** set by hand. It does not follow the fire or the
      time of day.
- [ ] **A thing on the wall is seen as the wall is,** from above, so it shows about a quarter shorter than it
      was drawn. Cards elsewhere lean back and lose about an eighth.
- [ ] **The koi is a painted fish on a wooden plaque** with orange patches. Its line says a board cut to the
      fish's outline and painted pale, and the Moon Koi item is near white. The line was not changed.
- [ ] **The whetstone came out like a small stone trough,** hollowed more than "worn hollow down the middle".
- [ ] **The certificate shows a red seal and ribbon and no rank,** so one picture does for every rank. Its
      line names the rank and an ink dot; neither can be seen at this size.
- [ ] **The cinder glows and breathes** (`EMBER` in `src/world/interiors.js`), on the mantel and in the
      Manor's case. The plan did not ask for it; its line says it is still warm.
- [ ] **The lamp is drawn lit, so its shade looks lit by day too.** Its light was moved a little toward the
      shade. Its table is low, under half a unit.
- [ ] **The moonpetal stands three hundredths further out on the sill** than its box did, so the leaning card
      does not cut into the window. It leans left as drawn, which is toward the hearth.
- [ ] **The fire irons are dark iron against the dark panelling** of Bram's own walls and are easy to miss.
- [ ] **Looked at in the Cottage and the Manor, by day and at night:** all eight in their places, the cinder
      in the Manor's case, and in the Cottage the five look-at spots still listed (Mantel, Fire Irons, Potted
      Moonpetal, Keepsakes on the Wall, Reading Lamp). The koi, the Manor and the hour were set by script.
      Lint, the reach check and the build pass.
- [ ] **Not tested:** the Timber House, reading any keepsake's lines, earning one fresh (the toast), a guest
      leaving one at a first supper.

## The house, step 8: art, sheet 4 of 4, Keepsakes 2 and styles (`HOUSE_PLAN.md`)
- [ ] **The last eight are drawn** (`art-src/home_keepsakes2.png`): the trial pennant, the gate token, the rush
      mat, the red wool rug, the plain and the red hanging, the table laid for supper, and the window with its
      sill. Every sprite in the plan is now drawn. The four textures are still stand-ins (`wall_white`,
      `wall_oak`, `floor_pale`, `floor_oak`). (Drawn since: the next section.)
- [ ] **The pennant's cord has four knots.** Its line says five, one for each trial. The line was not changed;
      at 26 by 38 pixels nobody can count them.
- [ ] **The token is 16 by 27 pixels,** a brass disc on a thong from an iron peg. The archway stamped on it
      cannot be made out. It hangs five hundredths higher than its box did.
- [ ] **The rugs are drawn from straight above and lie flat,** because a rug is flat. What depth they have is a
      dark line along the near and right-hand edges (a dark copy of the rug, set a little down and right, in
      `rug` in `src/world/props.js`), fixed as the wall shadows are.
- [ ] **The rugs are laid in the shape they were drawn,** about seven wide to four deep, so each room's rug is
      a little shallower than its stand-in was (Cottage 3.6 by 2.1, Timber House 4.2 by 2.4, loft 2.7 by 1.55,
      Manor 5.5 by 3.15, Manor bedroom 3.6 by 2.1). One picture is stretched to all five sizes, so the weave
      is coarser in the Manor than in the loft.
- [ ] **The hangings hang a little off the wall with a shadow behind them,** as the wall keepsakes do. They are
      0.875 wide and 1.4 tall, the size they were drawn; the stand-ins were 0.85 by 1.58.
- [ ] **"Table laid for supper" is the things on the table, not a table:** a runner, three bowls, three cups,
      spoons and a loaf, lying flat on the top of whichever table the house has (`lie` and `on` in `furniture`,
      `flatProp` in `src/world/relief.js`). The long table has two of them, one each side of its candlestick.
- [ ] **When it is laid is my choice:** from when your guests sit down (six) until supper is served or they
      leave at nine (`laid` in `src/world/interiors.js`, the same test as `Supper.due()`). It stays through the
      talk at the table and is gone when the room comes back. Supper alone never lays it. The plan only named
      the sprite.
- [ ] **The bowls are empty and the same whatever is served,** and their number is fixed: three in the Cottage
      (right for you and two guests), three in the Timber House (one short of a full table), six in the Manor
      (one over).
- [ ] **`show` is new** (`buildProps` in `src/world/world.js`): a prop that is always built and only seen while
      its test on the save passes, checked every frame. The laid table needs it because guests sit down
      without the room being rebuilt.
- [ ] **The window is folded like furniture, on the wall** (`shelf` in `furniture`, `windowsill` in `RELIEF`):
      its sill is a real shelf 0.16 deep with the wall under it in shadow, and the moonpetal stands on it.
      The moonpetal moved back four hundredths to stand on the sill rather than at its edge.
- [ ] **The window's glass is the same dim blue-grey by day and at night** and shows nothing outside. Only the
      ground-floor rooms have a window, as before.
- [ ] **The pennant, the token and the red hanging are dark red and brass on dark panelling** in the oak style
      and in Bram's own, and read less well there than on whitewash.
- [ ] **The red rug's fringe has a few stray red pixels** at its right-hand end, from the drawing.
- [ ] **Looked at, all set by script** (styles owned and chosen, house tier, the pennant, token and koi, the
      supper plan and the hour): the Cottage in whitewash by day; the Cottage in oak at ten past six with two
      guests and the table laid; the Manor in oak with four guests and both halves of the long table laid; the
      Manor bedroom and the loft in whitewash; the Timber House in oak by day with the table bare. At two
      minutes past nine the laid things were hidden (checked by script, not by eye). Lint, the reach check and
      the build pass.
- [ ] **Not tested:** serving a supper from the laid table through to the end; guests sitting down at six while
      you stand in the room; making or switching a style at the Workbench and the Home Board; reading the
      pennant's or the token's lines; what shows if one of these pictures is missing.

## The house, step 8: art, the four textures (`HOUSE_PLAN.md`)

Drawn 2026-12-15. With these, step 8 is done: 32 sprites and 4 textures.

- [ ] **The four surfaces are drawn** (`art-src/tex_floor_pale.png`, `tex_floor_oak.png`, `tex_wall_white.png`,
      `tex_wall_oak.png`, through `tools/process_texture.py`, whose docstring has the four commands). The
      generated ones in `src/art/textures.js` stay as fallbacks.
- [ ] **Both floors have the same boards in the same places.** I asked for the layout of the first floor
      texture, and the second came back as a recolour of it. Bram's own floor is a different drawing.
- [ ] **The oak was lightened after I saw it in the room:** the floor by 30 percent and the panelling by 12
      (`--val`). As drawn, the black cat by the fire and the fire irons could hardly be seen.
- [ ] **In oak the black cat is still hard to see** on the hearthstone, and the fire irons, the pennant and the
      red hanging are dark on dark. On whitewash all of them read clearly. I stopped lightening so it would
      still be dark oak.
- [ ] **The pale floor was darkened by a tenth** so it is not brighter than the wall above it. The whitewash
      is very bright, close to white.
- [ ] **The whitewashed wall's beam and skirting are thin,** a few pixels each. The oak has a rail at the top,
      a tall tier and a short tier of panels, four across in three units, and a skirting board.
- [ ] **The walls tile left to right only.** One texture is one wall height (3 units), as Bram's wall is.
- [ ] **Stairs, the doormat and the top of the low front wall still do not follow the style** (step 7's note).
- [ ] **Looked at, all set by script** (styles, tier, weather, day): the Cottage and the Manor ground floor in
      both styles by day, and the Cottage in oak on a rainy day with the black cat by the fire. I checked by
      script that the game had loaded the drawn textures and not the generated ones. Lint, the reach check
      and the build pass.
- [ ] **Not tested:** the upstairs rooms and the Timber House with the drawn textures; night; making or
      switching a style in play; a phone-sized screen.
- [ ] **The Browser pane was hidden while I tested,** so the pictures are smaller than the earlier ones
      (800 by 600).
- [ ] **The test save was not as I left it:** it was 53 game minutes on from sheet 4's end when I started.
      Something else had used the `[::1]` save in between. I put it back to how I found it this time.

## Chapter 2, step 1: the chapter opens (`CHAPTER2_PLAN.md`)

Built 2026-12-15. The story clock is `src/systems/chapters.js`; the chapter's data and scenes are in
`src/data/story.js` (`CHAPTERS`, `ch2_open`, `ch2_letter`, `ch2_hatch`, `q2_word`).

- [ ] **Any save past Chapter 1 now enters Chapter 2 the next time it sleeps on day 8 or later, and that
      cannot be undone on that save.** The whole chapter is built since steps 2 to 9: the hatch opens in a
      Timber House and the coach comes on Gale-day (`src/data/story.js`). A deployed build would do this to
      every player's save. *(Updated 2026-12-16.)*
- [ ] **A chapter only opens as a day begins** (sleeping, or collapsing at 2 AM). A save already past day 8
      opens on its next morning, not on loading.
- [ ] **The opening is the same wherever you wake:** at home, at the Inn or after a collapse. The note is
      "under the door" in all three.
- [ ] **Three scenes are mine, text only** (about 25 lines). Things in them that the canon does not say: the
      letter came by rider from the regional office; Mira filed "cause under review"; Lisle audits the
      resettlement too and will want to see your house; Mira signed the house over with a note saying
      "habitable"; the house's frame went out of true "the wet year, the year after he went"; Bram went down
      to the cellar of an evening and came up quiet. Mira names Corvina Lisle on the first morning.
- [ ] **Mira says "Rank E" whatever rank you hold** (`ch2_letter` in `src/data/story.js`). The canon keeps you at
      E until Chapter 3 ends. Since the second round, ranks wait for their chapter once Chapter 2 has begun
      (`Game.rankWaits`), so a re-assessment to D or above by Hearth Power is only possible between the end of
      Chapter 1 and the start of Chapter 2, and a rank won then is kept. The re-assay scene in step 5 now
      reads your real rank (`ch2_audit`). *(Updated 2026-12-16.)*
- [ ] **The System's morning line changes for good from that morning** (eight new lines by house level and
      one for supper, `level2` and `supper2` in `src/data/hearth.js`). They say the temperature outside is
      falling from the first day, though the town only visibly cools when the cold spots quest opens. The
      lines for the core and for a new keepsake are unchanged. *(Updated 2026-12-16.)*
- [x] **Pell's Seedfair line no longer plays for a player who is on time.** It was written to step aside once
      Chapter 2 starts (`pell_seedfair` in `src/data/talk/pell.js`), on the understanding that the chapter
      brings the Seedfair back. The plan leaves the Seedfair out, so Spring 10 passes with nothing said.
      *Done since (2026-12-16): `pell_ch2_seedfair` in `pell.js` and `town_seedfair_tobin` in `_town.js` speak
      on Spring 10 in Chapter 2.*
- [x] **Nobody has Chapter 2 lines yet.** The talk system now reads the story as chapter 2, and everyone
      talks as they did in Chapter 1 until step 10. *Done since (2026-12-16): written in step 10, with new talk
      files for Percy, Thessaly, Calloway, Lisle and Gaunt.*
- [ ] **New in the quest code** (`src/systems/quests.js`): a quest marked `seq` gives its objectives one at a
      time, and the journal and the corner of the screen show only those reached; an objective `home` for
      the house's level; `reach` for standing in a map (`map:<id>`) or in any named trigger; a scene that is
      worked out from the save; and `opens`, which starts a quest some days after its chapter opened or on a
      weekday. A `flag` objective is now done at once if the flag is already set.
- [x] **Only `seq` and the worked-out scene are used by a real quest.** The house level, standing in a map
      and starting on a weekday were tried with a throwaway quest put in by script, and work. *Done since
      (2026-12-16): steps 2 to 9 use all three (`home` and `map:cellar` in "What Bram Kept", the Gale-day
      `opens` of the coach, in `src/data/story.js`).*
- [x] **Old saves are given a bond with anyone new** (`bondDefaults` in `src/systems/bonds.js`). Nobody new
      exists yet; it was tried by deleting Sable's bond and loading. *Done since (2026-12-16): it now gives
      bonds to Percy and Thessaly (Chapter 2) and to Wren, Hollis and Pell (talk step 6).*
- [ ] **What is owed is kept in the save** (`save.chapters`), because the game saves while the screen is still
      dark on a new morning. A save loaded with a chapter not yet shown plays the opening a second after it
      loads. Tried by reloading.
- [ ] **The reward for the first quest is 60 XP,** a guess.
- [ ] **Tested on the `[::1]` save** (day 50, Chapter 1 done, Cottage): sleeping into the chapter, the three
      opening lines, the banner and the quest; Tobin spoken to first (ordinary talk, no scene); Mira's scene
      with the first answer chosen; Tobin's scene; the quest completing. The conversations were stepped
      through by script, not key presses. Lint, the reach check and the build pass. The test save was put
      back as it was.
- [ ] **Not tested:** waking into it at the Inn or after a collapse; a save still in the ruin (Tobin's other
      wording was read, not played); Mira's second answer. A player who is on time was played in the second
      round. *(Updated 2026-12-16.)*

## Phone play: touch controls and the phone layout (2026-12-14)

Everything is in `src/ui/touch.js` and the block under `html.touch` at the end of `src/ui/ui.css`. It turns on
only for a touchscreen device, or with `?touch=1` in the address (`?touch=0` forces it off).

- [ ] **Never run on a real iPhone.** All testing was in the browser pane at 874 × 402, 874 × 340 and
      402 × 874 with made-up touch events and mouse clicks. Not seen on a device: the safe-area spacing round
      the Dynamic Island and home bar, the feel of the stick under a thumb, Safari's own gestures (edge swipe
      to go back, long-press menus), sound starting after the first tap, and frame rate with depth of field
      and bloom on.
- [ ] **The big button changes by itself.** It is Attack, and becomes Talk / Enter / Gather when you face
      something and no enemy is within 7 units. Walk past a sign while tapping it in town and you read the
      sign. With an enemy near, it stays Attack and you tap the name bubble over the thing instead.
- [ ] **Running is the stick pushed past 66 px** from where the thumb landed (a walk is up to 50). The
      numbers at the top of `touch.js` are guesses until tried on the phone.
- [ ] **Holding Attack repeats it** after a quarter of a second. Desktop has no such repeat.
- [ ] **The phone view starts closer** (zoom 0.82, `PHONE_ZOOM` in `engine.js`); two fingers on the right half
      pinch from 0.6 to 1.35.
- [ ] **Upright is supported but second best.** The camera stands 1.4 times further back and is allowed past
      its side limits so you stay on screen; near the sides of a map you will see further past the edge than
      the maps were dressed for. Only the town was looked at this way.
- [ ] **Holding a button is the shift-click** (buy 5, sell or ship a whole stack). Every row button in every
      panel has this hold, so holding Roll or Accept fires it at 0.45 s without waiting for the finger to lift.
- [ ] **Choosing a gift or an item takes two taps on a phone** (the first shows what it is). The chest and
      the bag grids still show an item's name only as a mouse tooltip, so a phone cannot read it there.
- [ ] **A phone saves whenever the page is hidden** (switching apps, locking), as well as at the usual
      points. Desktop does not.
- [ ] **A phone has its own save.** Saves live in the browser on each device, and the Home Screen copy keeps
      a separate one from Safari. Cloud sync carries one save across all of them (see the last section).
- [ ] **Text sizes drop to 9 to 13 px in the phone HUD,** and the quest is two unboxed lines. The menu says
      "Slot K / Slot L" and "Set Quick (Q)" on a phone too.
- [ ] **`npm run phone`** builds and serves `dist/` to the local network on port 5200. The Home Screen icon
      is the Wanderer's portrait.
- [ ] **Six symbols now carry U+FE0E** (hearts, the two Turn arrows, the three weather signs) so iOS draws
      them as text, not colour emoji. Not checked on iOS; other symbols in the UI were judged safe by eye.
- [ ] **Not looked at on a phone size:** building, rooms, shipping, chest, bounty board, shelter, sanctuary,
      study, gate board, appraise, salvage, bestiary, the Workbench, a boss bar, a supper, the F8 talk debugger.
      They share the panel styles that were checked (shop, gift picker, dice). The Assay panel was looked at in
      Chapter 2's second round. *(Updated 2026-12-16.)*

## Hosting and cloud sync (2026-12-14)
The Wi-Fi "shelf" built earlier the same day is gone; this replaced it.
- [ ] **The game is public at https://hearthmark.techpal.store.** Anyone with the address can play it and
      make a sync profile. The GitHub repo (`ddrwPi/hearthstone`) is public too, with the art sources and
      the story bible in it.
- [ ] **Sync is by code, not by account.** System > Turn on sync gives a 12-character code; any device that
      has the code reads and writes that one save. There is no password and no way to see who holds a code;
      if a code leaks, turn sync off and on again for a new one (the old profile stays on the server).
- [ ] **One save per code, last agreed revision wins.** A device uploads only on top of the revision it last
      saw. When both sides moved on, nothing is uploaded until the player picks one (title screen, or
      System in a running game); the loser is kept as the one spare on that device, and the server keeps
      one previous revision per code (`*.prev.json`, no button for it).
- [ ] **Taking the cloud's save in a running game reloads to the title.** A newer cloud save found while
      playing is only announced by a toast; play goes on, unsynced, until it is settled in System.
- [ ] **Erase Save on a synced device also stops syncing there** (or the save would come straight back).
      New Game on a synced device overwrites the cloud's save at its first save.
- [ ] **The Mac's dev game talks to the live server** (`/api` is proxied there by `vite.config.js`), so a
      save from newer source can reach the hosted build, which loads it without any version check.
      `npm run deploy` (after a push) rebuilds the hosted game from GitHub.
- [ ] **Limits are guesses:** 500 profiles, 1 MB a save, 6 new profiles an hour per address, 30 wrong codes
      per 10 minutes per address. Profiles are never cleaned up, and the saves volume
      (`hearthmark_hearthmark-saves`) is not backed up.
- [ ] **Not run on the real phone.** Checked in the pane at phone size against the live site, and between
      the dev game and the live site. The title's conflict screen has five buttons and a four-line note.
- [ ] **`npm run phone` still works** (same Wi-Fi, by IP address) but is no longer needed for phone play.

## Chapter 2, steps 2 to 9: the cellar to the tower (`CHAPTER2_PLAN.md`)

Built 2026-12-15. The chapter's run-time side is `src/systems/story2.js`; its scenes and texts are
`src/data/ch2.js`; the quests are in `src/data/story.js`; staged scenes are `src/systems/stage.js`.

- [ ] **The whole chapter is in and can be finished.** Any save past Chapter 1 that sleeps into the chapter now
      gets all six quests on their days, and a deployed build would give them to every player.
- [ ] **Every quest after the first opens on the story clock, not on the calendar** (`opens` in
      `src/data/story.js`): the coach on the first Gale-day a day or more into the chapter; the Academy five days
      in and the day after the coach; Gaunt six days in and two after; the cold seven days in and three after;
      the tower ten days in and three after the cold. A late player sees the same spacing, in whatever season.
- [ ] **Districts the chapter needs are opened by the story if you have not paid for them:** the Council opens
      the Combat District when the Academy opens (`combat_by_order`), and Gaunt pays for the Market works when he
      comes (`market_by_gaunt`). The money is not refunded to anyone who paid. The wake scenes say so only when
      it happened.
- [ ] **The Leisure District is shut by Lisle's order from the pit until `ch3_done`** (the `shut` test in
      `src/world/maps.js`), whatever you paid. The tavern, the theatre and the grounds are out of reach for the
      rest of Chapter 2. Chapter 3 does not exist, so it stays shut.
- [ ] **A new district kind, `coach`, opens by flag** (`ch2_started`) rather than by payment. It widens the
      walkable town east of Tobin's to the coach yard. The yard sits north of the Adventurer's Inn, because the
      Inn's roof hid anything nearer it from the camera.
- [ ] **Staged scenes** (`src/systems/stage.js`) move people about while a scene plays, can load a map, take a
      flashback grade, fade and look somewhere else. Marks are in the map's own coordinates. Three scenes use
      it: Bram's night, the coach, the pit.
- [ ] **Bram's night is played in a copy of the Cottage's floor plan dressed as he had it** (`past_cottage`),
      whatever your house is now. It is never walkable; a save made there loads in the cellar.
- [ ] **The cellar is dark until the lantern is lifted** (`lightAs: 'cellar'` in `src/systems/time.js`), then lit
      by a candle left in the niche. The lantern lights in your hand and the night plays at once; there is no
      second look at it.
- [ ] **Bram's last words change with the Warden's Core:** in the hearth, at the forge, or still carried
      (`night_end` in `src/data/ch2.js`).
- [ ] **Telling Tobin has three openings to choose from; they end the same.** He keeps the lantern for a day,
      sits on his bench by the shop door (shop shut that day), and Garrick (noon), Lio (3 PM) and Mira (6 PM) come
      by. Next morning he gives it back and names the cat Soot. The town hears through the news system (`bram`,
      size 3, in `src/systems/memory.js`).
- [ ] **Once Bram is known the house talks differently:** his chair, the fire, the System's morning line
      (`known`), the Warden's Core at the hearth, the stone in the keepsakes, and Soot's lines and her sill. The
      lantern hangs on a peg inside the door while you carry it; the chessboard stands by his chair once taken.
- [ ] **The lantern is a key item with no use yet.** Thessaly's scene needs it in your pack; she sends you away
      without it.
- [ ] **The cold, day by day:** fires out (the Grand Tavern's hearth from the first cold night), windows going
      dark in a fixed order by building, cold spots in the plaza (three on the first day, ten by the fifth),
      the fountain giving nothing on the second day, and the System's overnight count of fires burning. The
      forge's new fire never goes out. All of it stops at `ch3_done`, which nothing sets yet.
- [ ] **Rune Power does not come back while you stand in a cold spot.** Nothing else about them hurts.
- [ ] **Gaunt only buys:** treasure, anything with a rarity, and chaos shards, at 60% of price (shops pay 50%),
      8 AM to 6 PM. What you sell him is recorded in `save.gaunt` for Chapter 3; nothing reads it yet.
- [ ] **New people: Lisle, Calloway and Gaunt are villagers** (no hearts, no gifts), **Percy and Thessaly are
      bondable.** Percy appears from the coach, Thessaly from the ward breaking. All five, Bram and the coachman
      have drawn sheets and portraits since step 11. *(Updated 2026-12-16.)*
- [ ] **Three halls can now be entered:** the Academy (from the day it opens), the Auction House (from Gaunt) and
      the Enchanter's Tower (only once the chapter is over). Each is one room with a few things to read.
- [ ] **Placeholder boxes stood in for drawn props:** the coach, the brazier, the cellar's ladder, hearth foot,
      lantern, shelves, post, trunk and chess box, the lantern peg, the chess table, the covered lots, the cold
      grate. All are drawn now (step 11's two prop sheets; `brazier` and `coldgrate` sprites), and the cold
      spots are frost since the second round (`frostTex`). Only the pit is still a gradient with tipped paving
      round it (`pit` in `src/world/props.js`). *(Updated 2026-12-16.)*
- [ ] **Things the canon does not say, mine:** the coach yard and its east road; Lisle's second desk; Percy at
      the Bureau desk beside hers; Calloway's banner; Gaunt's lines in the coach and the pit; the order nailed to a
      post; the Academy's roll of the trials and Brisa's letters; Gaunt's block plate ("The Gilded Compact"); the
      covered lot "reserved for a friend"; Thessaly's teapot note and chalk circle; the cellar's post of names.
- [ ] **Rewards are guesses:** 150 XP and the lantern; 120 XP; 150 XP and 200 gold; 80 XP; 120 XP; 300 XP and
      20 Hearth Power for the last.
- [ ] **The frost line follows the season** ("In summer. In the sun."), since a late player meets the cold
      after spring; in winter it says the frost is in a ring and does not melt.
- [ ] **Tested on the `[::1]` save** (day 50, Chapter 1 done, Cottage), by script, through every quest: the
      chapter opening; the hatch shut, the house raised to Timber by script, the hatch open; the cellar dark,
      the lantern, the night (with the core still carried), the chessboard, the ladder; Tobin told (first
      opening), his porch day with Garrick at noon, the lantern back and Soot named; the coach and the audit;
      Calloway, a trial cleared by a faked event, Garrick's no; Gaunt's offer and a sale; a cold spot; the
      fountain; the pit; the shut Leisure gate; Thessaly without and with the lantern; the tower and the Academy.
      The test save was put back as it was.
- [ ] **Not tested:** a real trial fought in the ring (checked by reading only); the core at the forge for
      Bram's last words (read, not played); Lio's and Mira's porch hours; Percy's weekday rounds; dark windows at
      night; the second and third ways of telling Tobin. The second round played the core in the hearth, the
      tavern hearth out, a player who is on time, and three panels on the phone layout. *(Updated 2026-12-16.)*

## Chapter 2, step 10: the chapter's talk (`CHAPTER2_PLAN.md`)

Written 2026-12-15 (by a helper, checked by lint and the build, not played): 403 new lines across 13 people,
in `src/data/talk/`. New files for Percy, Thessaly, Calloway, Lisle and Gaunt.

- [ ] **Not one of these lines has been seen in the game.** Lint and the build pass; the forbidden-word check
      passes.
- [ ] **Most lines wait for a quest, not a flag:** the Academy, Gaunt, the cold and Thessaly are gated on their
      quests being active or done, and the Bram news on `lantern_returned` (the flags in `story2.js` were not
      visible to the lint when the lines were written; they are now).
- [ ] **Two old lines are now gated, words unchanged:** `tobin_about_bram` stops once the lantern comes back
      (`tobin_about_bram_2` takes over), and `pell_board` stops once the grounds sink.
- [ ] **New things said that the canon does not:** Pell admits to rewriting the fairs and starts a paper board on
      the fountain; Wren links last winter's wagons to the grounds; Mira gives Lisle the Leisure District's names;
      Lisle holds her letter to the Council a week after Thessaly; Thessaly buys all of Lio's mendleaf tea and
      says the crystals were "cut from something older"; Gaunt sends birthday wine and cakes round the town and
      "knows of" Percy's mother; Percy has Room 6 at the inn; Tobin remembers a woman shouting at Bram on his
      porch.
- [ ] **Hollis's old Hearth-day line says the tavern is open;** a more particular line wins while the Leisure
      District is shut.

## Chapter 2, step 11: art (`CHAPTER2_PLAN.md`)

Made 2026-12-15 in the usual ChatGPT chat, after Drew asked why step 11 was not being worked on.

- [ ] **Six people drawn, sheet and portrait each:** Lisle, Percy, Calloway, Gaunt, Thessaly, Bram. Pose grids are
      in `art-src/ch2/`, portraits (full size) in `art-src/ch2/portraits/`; game files in `public/sprites/` and
      `public/portraits/`. Bram carries his lantern in every frame, also before he fetches it in the night.
- [x] **The coachman is drawn now too** (2026-12-15, second round): `art-src/ch2/coachman_grid.png`, portrait in
      `art-src/ch2/portraits/coachman.png`.
- [ ] **Two prop sheets:** `art-src/cellar_props.png` (ladder, hearth foot, lantern, shelves, post of names,
      trunk, chess box, lantern peg) and `art-src/halls_props.png` (coach, covered lot, chess table, candle).
      The trunk, chess box, shelves, post, coach and chess table are folded for depth (`relief.js`); the ladder,
      hearth foot, peg post, lantern, candle and covered lot stand as cards.
- [ ] **The ladder and the hearth foot moved off the cellar's north wall** (to z 1.75 and 1.6): tall cards lean
      back and their tops went into the wall.
- [ ] **No cellar textures were made.** The cellar uses the drawn cobble and stone wall already in the game.
- [ ] **In Bram's past house the chess game now stands on the chess table by his chair,** not lying on the supper
      table (the drawn chess box is a crate).
- [ ] **Checked in the game:** the cellar dark and lit, the five living people in the plaza, Gaunt's portrait in a
      conversation, the coach in its yard. Not looked at: the chess table in the house, the candle in the niche.
      Bram's night with the drawn sheet, the lantern peg and the covered lots were played in the second round.
      *(Updated 2026-12-16.)*

## Chapter 2, closing the gaps (2026-12-15, second round)

Drew asked for whatever was still missing in Chapter 2 to be found and finished.

- [ ] **Ranks now wait for their chapter once Chapter 2 has begun** (`Game.rankWaits` in `systems/game.js`), as
      `story/main_story.md` "Rank and the story" asks: D after Chapter 3, C after 4, B after 5, A after 6, S after
      7. Before `ch2_started` it is Hearth Power alone, as before. A player who climbed past E in Chapter 1 keeps
      that rank. The Assay panel says why the crystal will not read you ("the High Assessor's fault stands
      against your record" for D). Since Chapter 3 is not built, nobody can rank up after Chapter 2 starts.
- [ ] **Lisle's audit reads your real rank,** not always E (`ch2_audit` is a function of the save now). Her
      reasoning still works at any rank below S.
- [ ] **Percy and Thessaly come to supper:** their own lines, three private evenings each, and a pair scene with
      each of the other guests and with each other (11 pairs, written by a helper; the lint reads supper text
      as Chapter 1, so the pair scenes say "Mistress Wynd", "lad", "the cat" instead of names). Their private
      evenings keep clear of what their heart events and later chapters hold (Percy's rank; Thessaly's lens,
      her list, the Keepers' names).
- [ ] **Two new first-supper keepsakes on the mantel:** Percy's pocket Ascendant Code and Thessaly's knitted tea
      cosy (`keepsakes.js`, drawn in `art-src/home_keepsakes3.png`). The gift lines say "he" and "she" for the
      same lint reason.
- [ ] **Coming back from Bram's night no longer shows "THE CELLAR" a second time** (`loadMap(..., {quiet})`,
      a `quiet` stage step).
- [ ] **A reviewer read every Chapter 2 talk line against the scenes and the canon,** and the fixes were made by
      a helper. The largest: Garrick and Hollis had memories of Bram, but they came to the valley the autumn after
      he vanished; several "missed" lines said you were away for the coach or the sinking, which cannot happen;
      Gaunt's birthday joke was told six times; Thessaly said too much about Mira's mother and hinted at her lens.
      Kept on purpose: Gaunt "knows of" Percy's mother, the one thread between them.
- [ ] **The cold spots are drawn as frost now,** not flat white discs: a soft speckled patch that takes the scene's
      light (`frostTex` in `props.js`). At night they were glowing like lamps; now they nearly vanish in the dark
      and read as pale frost by day. Could be a touch stronger.
- [ ] **Played on the test save this round:**
  - Chapter 2 opening on day 8 for a player who finished Chapter 1 on time.
  - Bram's night to the end with his drawn sheet, the hearth variant of his last words, and the quiet return.
  - The lantern on its post by the door, Percy's and Thessaly's keepsakes on the mantel.
  - The Auction House's covered lots, the frost by day and night, and the tavern hearth gone out.
  - The Assay panel waiting for Chapter 3.
  - At phone size (874x402, touch): the auction panel, a conversation with a portrait, the Assay panel.
- [ ] **Checked by reading, not played:**
  - The blade and carried variants of Bram's last words (the same data as the hearth one, keyed on `home.core`).
  - A real trial in the ring. The ring sends the same `trial_clear` event the lesson step waits for, with any trial accepted.
  - Every place in the new schedules exists on the town map.
- [ ] **Not played:**
  - The 2nd and 3rd ways of telling Tobin.
  - Lio's and Mira's porch hours.
  - The supper scenes for Percy and Thessaly at a real table.
  - The reviewed talk lines in conversation.
- [ ] **Testing note:** while the browser pane is hidden its frames stall. Another session's edits (`vfx.js`,
      `skillfx.js`) also kept reloading the page. Tests were driven with a hand-run frame loop.

## Skill effects (2026-12-15)

The sword combo, the four Arts, hits and every shot in flight were redrawn. The toolkit is `src/world/vfx.js`
(one shader for every effect mesh, the stretched sparks, the pool of effect lights); what each skill looks like
is in `src/entities/skillfx.js`, one function per skill, with its colours in `PAL` at the top.

- [ ] **Not seen on the phone.** Checked in the desktop pane only. Every effect is two texture reads a pixel and
      a handful of meshes, and casting all four Arts added no measurable time per frame on the Mac, but the
      iPhone was not tried. If it stutters there, the first things to cut are the afterimages on Rift Slash and
      the dodge (`fxGhost`), then the second layer of the cyclone's funnel.
- [ ] **Not seen in real time by me.** I tuned from frozen frames (the game stopped at chosen moments), not from
      watching it move, so the timing of each effect (how long a cut hangs, how fast it is eaten away) is a
      judgement from stills. The numbers are the `fxRun` durations and the `ramp(...)` lines in each function.
- [ ] **Brightness was tuned at midday** in the town and the forest. Effects add light, so they read stronger at
      night and in the dark rooms of Chapter 2. `gain` and `hot` on each layer are the two dials (`hot` is how
      far past white the core goes, which is what the bloom picks up).
- [ ] **Two lights follow the effects** in every map (`Lights` in `vfx.js`), on top of the lamp pool. They are
      always in the scene, dark until used, so nothing is rebuilt mid-fight; the cost is two more lights on every
      lit surface. Set the pool to 0 in `Vfx` to see the game without them.
- [ ] **Enemy shots changed too.** `spawnProjectile` is shared, so the Thornling's and the Wisp's shots are now
      the same comet in their own colour (ramp made by `palFrom`), and burst when they land. The Warden's ground
      telegraphs, enemy deaths, level-up and healing still use the old round particles.
- [ ] **A hit enemy still flashes pure white** (the old `flash()` on the sprite) under the new hit flare; the two
      together are bright for a tenth of a second. Kept because it is what makes a hit read; easy to soften.
- [ ] **The dodge leaves faint afterimages** now. Not asked for; one line in the `dodge` case of
      `src/entities/player.js`.
- [ ] **The sword arc follows where you face exactly**, not the nearest of four directions as before, so it lines
      up with the enemy the swing snapped to.
- [ ] **No new sounds.** The Arts still share the old `magic`, `swing` and `heal` sounds.
- [ ] **`slashSprite` and `glowSprite` were deleted** from `src/art/sprites.js` (nothing else used them).

## Talk system, step 3: the morning mood (`TALK_SYSTEM.md`, 2026-12-16)

- [ ] **Moods are rolled each morning** (`src/systems/life.js`) from each person's `temper`. Weather, a gift
      loved yesterday, the Chapter 2 cold and chance nudge the roll. Over 400 days: Lio and Wren are bright about half
      the time, Lisle never, Gaunt never low.
- [ ] **Sable is busy about one day in four, Lisle and Calloway a little more.** For Sable that means a refused
      supper a quarter of the time. Lower her `busy` weight if that feels stingy.
- [x] **No beat has a `feel` yet.** The engine supports a beat leaning someone low or bright for two days after
      it is told, but no beat was tagged. Candidates: anniversaries, Bram's news for Tobin, Calloway's letters.
      *Done since (2026-12-16): step 5 tagged eight low and six bright beats.*
- [x] **No festivals yet,** so "everyone is bright on a festival" waits for the calendar (step 5). *Done since
      (2026-12-16): step 5 added `src/data/calendar.js`, and `life.js` makes everyone bright on a held festival.*
- [ ] **Gift reactions are still the four shared lines** (`GIFT_LINES` in `bonds.js`). A gift changes the mood
      (loved: bright at once and a lift tomorrow; disliked: a bright day turns fine), but what they say on the
      spot doesn't depend on mood or person.
- [ ] **98 new lines** (helper-written): two greetings each for bright, low and busy, where the temper allows
      the mood, at weight 0.5 so the away, late and "you again" greetings still come first; two rain
      greetings for each of the seven bondables who stay out in the rain; one off-day small-talk line each. The helper made these calls:
  - Calloway's low line mentions Brisa only after her Brisa beat can have played.
  - Wren's mentions "my brother" (Corrie) without naming him.
  - Sable's avoids anything that hints at her health.
- [ ] **Played on the test save:**
  - Greetings change with mood, and the away and "you again" greetings still win.
  - A busy Garrick turns down supper.
  - A loved gift brightens Lio, a disliked one dims a bright Sable.
  - Rain greetings play.
  - Hollis's low line plays.
  - A new morning rolls fresh moods, and rolling twice gives the same result.

  Not watched in a real conversation on screen.

## Talk system, step 4: out loud (`TALK_SYSTEM.md`, 2026-12-16)

- [ ] **Barks and exchanges play** (`src/systems/voices.js`). Range, timing and cooldowns are as the spec gives
      them: barks at 2.5 tiles, once per 90 real seconds per person, one at a time; exchanges within 6 tiles, one
      per pair a day, 5-day cooldown each.
- [ ] **One exchange per pair per day means one per evening at the fountain.** Garrick, Tobin and Pell are all
      pairs of each other, so once one of their exchanges plays, the fountain is quiet for the night. That is what
      the spec says; loosen it (e.g. two a day, a few hours apart) if evenings feel empty.
- [ ] **People who share a spot now stand around it** (`NPC.slotAt`), not on one point. This changes where people
      stand everywhere two or more meet. The supper gate keeps its own offsets.
- [ ] **31 exchanges.** 17 new ones (helper-written) are all Chapter 2. They are at the fountain at noon (Mira,
      Lisle, Pell, Percy), Percy's Hearth-day inspection round, the Academy yard on Ember-day, the inn in the
      evening, and Gaunt with Tobin on the east plaza.
  - No new Chapter 1 ones: the four places where Chapter 1 schedules meet were already used.
  - Thessaly, Sable and Calloway-with-Garrick never share a spot, so they have none. Weekday routines (step 5)
    are what will bring more people together.
  - Since then the weekly routines brought 12 more, 43 in all, most of them weekday ones open from Chapter 1
    (the pond, the south plaza, Tobin's porch). Sable has one, with Lio at the west gate on Moon-day
    (`x_gate_goat`). Thessaly and Calloway-with-Garrick still have none. *(Updated 2026-12-16.)*
- [ ] **The lint's meeting check now reads `week` schedules,** the hours people are out, rain, and the flag a newcomer
      appears with. A Chapter 2 exchange whose `when` doesn't require that flag is an error.
- [ ] **`x_fountain_gap` retells Mira's "I wrote 'here'" to Percy.** That is the same moment as her
      `mira_about_bram` answer. It's deliberate, but if the overheard version spoils the conversational one,
      change it.
- [ ] **Played on the test save:**
  - The Garrick/Tobin/Pell exchange at the fountain at 20:00, end to end, after which the fountain stays quiet for
    the day.
  - Lisle and Mira's egg exchange at noon with the coach arrived.
  - Tobin's bark outside the store.
  - Talking to Mira mid-exchange stops it and opens the conversation.
  - Bubbles at phone size.

## The hero, steps 1–3: moving well, Kindle, Callings (`HERO_PLAN.md`, 2026-12-16)

Numbers are first guesses; none of it has been played by hand yet, only driven by script on the test save.

- [ ] **Movement feel.** 0.1 s to full speed, 0.08 s to stop, reversals 1.7× quicker; lean 0.03 walking and 0.09
      sprinting (a shear of the sprite, feet fixed); 1.2 px of bob walking, 2 px running; a settle on hard stops.
      All in the constants at the top of `src/entities/player.js`. The lean resamples the pixel art slightly; if it
      shimmers on your screen, lower it.
- [ ] **Steps follow distance.** A walk frame per 0.55 units, so the cadence matches the drawing at walking speed.
      Footstep sounds now come four a second walking, a little more often than before.
- [ ] **The turn and roll poses are stand-ins.** A reversal shows the side (or front) standing frame for 0.08 s; the
      roll is still the walk frame, squashed and stretched. Real roll, run, hurt and cast frames are step 6.
- [ ] **Kindle numbers.** +3.5 a blow, +6 a finisher, +2.5 an Art hit, +8 a kill, +15 a close dodge, +1.5 on the
      training dummy; −35 when hit; drains 8 a second once you have gone 5 s without fighting and nothing is
      within 9 units. Kindle is not saved: it starts empty each load. `src/systems/kindle.js`.
- [ ] **Slow motion.** A close dodge: 0.45 s at 30%. The last foe falling: 0.55 s at 30% and a small camera lean.
      Beacon and Riposte have shorter ones. There is a switch for all of it in System → Graphics.
- [ ] **"Last foe" needs a real fight:** two kills in it, or half a Kindle. Never mid-Trial, never for the Warden
      (his fall is its own scene). The flick waits for your swing to end and only plays if you stand still.
- [ ] **K+L.** While Kindled, a lone K or L waits a tenth of a second for the other before it fires. On a phone a
      separate glowing circle appears above the Art buttons instead (the plan said the Art buttons themselves).
- [ ] **My choices while building, not in the plan as agreed:**
  - The signature works from rank 1; rank 10 is its full form (bigger, heals 15%, keeps 30 Kindle).
  - Ember's two lessons are the house: a Mended Cottage for rank 4, a Timber House for rank 8.
  - New fork choices can be made anywhere; changing one needs the hearth.
  - Cyclone stays an Art of no Calling (it comes with level 7) until Gale exists, so nobody loses it.
  - Old saves start at Ember rank = level, capped at 5. A level-5 save gets Watch-fire at once.
  - Ember's passives, the two new Arts (Watch-fire, Ember Riposte), their forks and Beacon's numbers are mine.
- [ ] **The hearth asks first now** (Cook or Warm up / Sit with your Calling / Never mind): one more press to cook.
- [ ] **The aura** is a copy of his silhouette 10% larger and behind him, in the Calling's colour; motes stay at his
      edges and behind him so his face is never covered. Looked at frozen at 0.5 zoom; not judged at a distance.
- [ ] **Burn numbers** are small and orange (`.dmg.burn`). Fire never staggers or stops a sword blow landing.
- [ ] **Not built from §4:** people noticing a new Calling, and epithets. Both are step 4 with the looks.
- [ ] **Dev handle:** `HM.Kindle` and `HM.Callings` in the console (dev builds only).
- [ ] **Not tried on the real phone.** The Beacon circle and the thinner Kindle line were checked at 874 × 402 only.

## Talk system, step 5: the week (`TALK_SYSTEM.md`, 2026-12-16)

- [ ] **Everyone's week follows the story bible** (`week` in `npcs.js`; helper-written). Some examples:
  - Sun-day market with Tobin, Garrick and Wren;
  - the Root-day Soakers;
  - Hearth-day chess on Tobin's porch, Garrick fishing and Mira reading;
  - Star-day stories on the porch;
  - Moon-day lanterns with Wren and Pell.

  Anything inside a district waits for that district to open and falls back to the everyday spot. Ten waypoints were added, among them the bakery, Jory's cart, the bathhouse, the tavern, the library, the altar, the memorial, the tower and the grounds board.
- [ ] **People still walk in straight lines** and hop past anything that stops them for 1.5 s. The new routines send people farther (the tavern, the library, the altar), so the hop is seen more often. Real pathing would fix it.
- [ ] **What the routines leave out:**
  - Sable's flowers at the memorial and Lio's walk before dawn (nobody is out before 6).
  - Thessaly's tower roof (she stands at the tower door).
  - Mira's daily "fountain after supper", which is only on Hearth-day because her `mira_evening` line needs her on the east plaza.
  - People not in the game yet (Jory, Agathe, Marten, Sully, Calder, Goldie, Linnet).
- [ ] **The lint can't check exchanges inside a routine that has a condition.** It tests only a person's fallback
      routine, so no exchange was written for the tavern, bathhouse, Library, Jory's cart or a festival day. Teach
      `spotAt` in the lint to try each `{ when, at }` alternative, then write those.
- [ ] **Festivals:**
  - Harvest Weigh, Lanternfall and Quiet Day are held every year. The rest wait for the Board side story (`save.festivals`).
  - 33 festival lines, which also cover lapsed festivals people remember on their dates. The Kindling, Highfire and Hearthnight lines go quiet once their chapter starts.
  - Everyone is bright on a held festival.
- [ ] **Birthdays and the Seedfair come round every year** (`opens: { yearly }`). Nell's, Wren's, Agathe's and Lio's
      were reworded where they only worked in year one.
- [ ] **Big beats now pace out.** The town's reactions to the rift closing (Wren, Garrick, Tobin, Hollis) and to the
      grounds sinking (Tobin, Garrick, Pell) are tagged `size: 3`, so they are told one a day over several days
      instead of all on the same day. That changes how Chapter 1's ending feels; untag them if the rush of news was
      better.
- [ ] **Sad and glad beats now lean moods** (`feel`): eight low (Garrick on Bram, the grounds, the cold fountain,
      Mira's fault) and six bright (birthdays, the rift closed).
- [ ] **`SUPPER.routine` is still a hand copy.** Since step 6 it holds four Hearth-day refusals (Tobin's chess,
      Wren, Hollis and Pell), typed in by hand rather than read from their `week` routines.
      *(Updated 2026-12-16.)*
- [ ] **Played on the test save:**
  - Who stands where at 9, 12, 15 and 20 on all seven weekdays.
  - The Moon-day lantern exchange.
  - Harvest Weigh: held, Tobin bright with his festival line.
  - Kindling's date: lapsed, and Garrick remembers it.
  - Lio's birthday in year two.
  - Pacing and yearly windows tested by script outside the game.

## Talk system, step 6: heart events and bondables (`TALK_SYSTEM.md`, 2026-12-16)

- [ ] **23 heart event slots are locked.** They wait for the chapter that tells them; a bond stops there and the
      Bonds tab says "the next waits for the story to move on". Each locked entry in `src/data/talk/_events.js`
      names its chapter:
  - Garrick 5 (after Ch 5 starts) and 7 → Chapter 5;
  - Lio 7 → Chapter 6; Sable 5 and 7 → Chapter 6;
  - Wren 5 after (Corrie's letter) → Chapter 4; Wren 7 → Chapter 5;
  - Percy 5 after (the bought rank) → Chapter 4;
  - Thessaly 3, 5 and 7 → Chapter 4. Her list (3) was put at Chapter 4, told as penance for the lens without
    saying what happened to the people on it (a Chapter 6 reveal). Locking it at Chapter 6 instead would hold her
    5 and 7 back until then too. A guess; change it when Chapter 4 is written.
- [ ] **Every 10-heart slot is locked as `hearthbond`.** What a Hearthbond does in the game (a marker, a perk,
      moving in) isn't decided, and it overlaps the romance plan in `story/love_interests.md`. Mira, Lio and Sable's
      read as romance in canon; Tobin, Wren, Pell and Thessaly's are kin.
- [ ] **Some written events wait on Chapter 2.** Tobin 5 needs the cellar chessboard and the lantern back; Pell 5
      needs the grounds to have sunk (they own up to the board first). A Chapter 1 player at 5 hearts with them
      waits. No earlier variant was written, so the chessboard payoff isn't lost.
- [ ] **Garrick 5 is told at the forge,** not the tavern mantel of canon: the tavern is shut until after Chapter 3.
      He speaks of the letters on the mantel. If the tavern opens earlier, the scene could move there.
- [ ] **Sable 3 has a second version** for when the Gardens (and the Memorial Stone) aren't open: you meet her
      climbing back over the Gardens wall. Without it, the slot would block anyone who hasn't paid to open the Gardens.
- [ ] **Percy's 5 (the nightmare) uses `story.arc: 1`** to mean "before Chapter 4", because its `when` already tests
      `story.chapter >= 2`.
- [ ] **New text, not reviewed live:** 232 heart event lines and 348 supper lines (Wren, Hollis, Pell, and 24 pairs)
      were written by helpers and checked by the lint and a read-through of a few. Only Mira 5, Garrick 5 and Wren 3
      were played in the game.
- [ ] **Wren, Hollis and Pell start at 0 hearts** on an old save; the talks they had as villagers counted for nothing.
      They count as met if you'd talked to them. Hearts could be backdated from `talk.n` if that feels unfair.
- [ ] **Gift reactions for the three are the generic ones** (`GIFT_LINES`), as for everyone else. Their talk files
      have no gift lines of their own.
- [ ] **Supper with the three wasn't played at a real table.** `Supper.ask` was tested (accept, Hearth-day refusals);
      the arrive/seated/pairs path is the same code the others use.
- [ ] **`tools/build_vo_index.mjs` was already broken** by Chapter 2's scenes written as functions; it now skips them
      (they're unvoiced) and its output is byte-for-byte what it was.

## Documents brought up to date (2026-12-16)

Drew asked for the game bible and the other documents to be brought up to date and outdated material removed.

- [ ] **What changed.** `GAME_DESIGN.md` was rewritten where it had fallen behind: drawn art instead of "all
      procedural", hosting and sync, Callings and Kindle, the talk system as built, the districts, trials, gates
      and town services, the code map, and a "Plans and where things stand" list in place of the old roadmap.
      `TALK_SYSTEM.md` §2 is now a map of the code as it is (the pre-step-1 table is in git history). The story
      files were corrected where they described the game (README's decisions, `characters.md`, `townsfolk.md`,
      `world.md`'s cellar and supper keepsakes, `main_story.md`, `history.md`'s Bram, `mysteries.md`'s planted
      seeds, `side_stories.md`, `expansion.md`). Status lines in `WORLD_PLAN.md`, `WORLD_HANDOFF.md`,
      `WORLD_BUILD_PROMPT.md`, `HOUSE_PLAN.md`, `CHAPTER2_PLAN.md` and `VOICE_CAST.md` were updated. Older items
      in this file were checked against the code (see the note at the top).
- [ ] **`HOUSE_HANDOFF.md` was deleted.** It described the house before it was planned. `git show
      HEAD:HOUSE_HANDOFF.md` brings it back.
- [ ] **Two canon names clash with the built Kindle meter:** the Flame IV Art "Kindle" in `story/main_story.md`
      and Thessaly's lesson "Kindle" in `story/side_stories.md`. Both are marked "to be renamed"; the new names
      are yours to pick.
- [ ] **New canon written into the story files from the build:** the cellar paragraph in `story/world.md` and
      Bram's night in `story/history.md` now follow Chapter 2 as built (`CHAPTER2_PLAN.md` §11 lists those
      choices as mine). The five newer first-supper keepsakes were added to `world.md`'s table.
- [ ] **Not rechecked:** `story/love_interests.md` (another session's draft) and the body of `HERO_PLAN.md`,
      which was current. Whether the Hearth-day refusals in `_supper.js` match Wren's, Hollis's and Pell's `week`
      routines was not checked.
