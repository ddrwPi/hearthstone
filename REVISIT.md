# Things to revisit

Decisions, shortcuts and placeholders from building the town, kept in one place so they can be reviewed later.
Each phase adds its own section. Delete an item once it has been decided or fixed.

Last updated: 2026-12-23 (last section). Before that, 2026-12-22, 2026-12-20 and 2026-12-19. On 2026-12-18 every item was checked against the code again, after the world plan's steps 0 to
4g, the audit, the town's re-lay, the movement work and the townsfolk fix: items settled by later work were deleted
and the rest corrected to match the build. On 2026-12-19 the same was done for what the hook plan changed (rank by
petition, contracts, forged blades, falls, Chapter 1 and when Chapter 2 opens), and Chapter 2 was reviewed against
those changes (last section). Sections run in the order they were written.

## Across the whole town

- [ ] **Placeholder writing.** Every line of text I added is a stand-in for you to rewrite: gate plates, monument
      and sign text, shop-keeper one-liners, the "shut door" lines, item descriptions, the appraiser's verdicts.
      Most of it is in `src/world/maps.js` (signs, gates), `src/world/interiors.js`, `src/data/items.js` and
      `src/ui/panels.js`. The story canon in `story/` grew out of this text and agrees with it; rewrite to that canon.
- [ ] **Unnamed keepers.** Since world plan step 4e the baker, the pedlar and the appraiser are people in the game
      (Nell Wicker, Jory Tallow and Linnet Grey, with portraits; Nell and Linnet with bonds), but their shop panels
      still say "The baker", "The pedlar" (`SHOPS` in `src/data/items.js`) and "The appraiser" (`src/ui/panels.js`),
      and the tavern's says "The barkeep" for Rusk. The salvage bench has no keeper; `story/recruitment.md` gives
      the Salvage Yard to Kellan (after Ch 6) and later Tansy.
- [ ] **Town does not match your layout map yet.** Tobin's store, the pond and the homestead are where they
      always were, not where `layout.svg` puts them. The Combat District is north-east rather than due east.
- [ ] **Shuttered buildings.** Tailor, Jeweller and Theatre have a sign and no function. Three halls open in
      Chapter 2 as one room each (`src/world/interiors.js`): the Combat Academy when Calloway opens it, the
      Auction House when Gaunt comes (the canon opens it in Ch 3), and the Enchanter's Tower once the chapter is
      over. `story/main_story.md` says when each opens (Academy and Tower Ch 2; Tailor and
      the Auction House, which becomes the Emberhollow Exchange, Ch 3; Jeweller Ch 4; Theatre each Summer 25).
      `story/recruitment.md` gives every building, built or not, a keeper the player recruits. Not built at all: Carpenter's Workshop, Artificer Workshop, Restaurant,
      Gaming House, Music Hall, Cooking School.
- [ ] **Project costs are guesses.** Market 300 gold / 12 Timber / 12 Fieldstone; Combat 450 / 16 Timber /
      6 Iron Ore; Artisan 350 / 14 Fieldstone / 4 Iron Ore; Leisure 500 / 20 Timber / 10 Fieldstone; Gardens
      400 / 16 Fieldstone / 8 Mendleaf; Residential 450 / 24 Timber / 12 Fieldstone. None has been balanced
      against real play. Buying every district costs 2,450 gold plus materials; the Gate Quarter is free at Rank E.
      In Chapter 2 the story opens the Combat District (`combat_by_order`), the Market (`market_by_gaunt`) and the
      Leisure District (`leisure_by_coach`) if you have not paid for them, and the Wagon Stop opens by flag.
- [ ] **Frame rate.** Measured and improved on 2026-12-23 (last section): the plaza holds 60 on this Mac with
      room to spare. Not measured on the phone.
- [ ] **How I tested.** In-game checks used teleports and the movement function, with gold, items, rank and story
      flags set by hand on a separate test save. Nothing has been played start to finish with real key presses.

## Phase 1: Grand Plaza

- [ ] The performance stage and the knight monument only have "look" text; the fountain also restores HP and RP
      once a day. Fountain wishes and stage performances from your design are not built.
- [ ] The Main Gate is barred with a story line and leads nowhere. (The Gate Quarter gate was dealt with in Phase 7.)

## Phase 2: Market District

- [ ] Only the bakery, the pedlar's cart and, from Chapter 2, Gaunt's Auction House (he buys there and sells
      nothing) do anything; the Tailor is shut. The pedlar's stock is a fixed rotation by day number, 20% under
      list price.

## Phase 3: Combat District

- [ ] Five trials exist; I only played the first (won) and second (lost). Difficulty and purses of trials 3 to 5
      are untested.
- [ ] Losing a trial costs nothing (no gold, no time). Repeat clears pay a quarter of the purse.
- [ ] Training dummies never die and give no character experience. A hit on one still trains the weapon skill and
      gives a quarter of a hit's Calling experience.

## Phase 4: Bureau interiors

- [ ] **Rank promotion moved.** Rank E comes with finishing Chapter 1, from Mira; every rank after it is taken
      only at the crystal in the basement. The Bureau's front door no longer opens the Assay panel; it lets you
      in, and only after you have registered with Mira.
- [ ] **Nobody staffs the counter.** Mira stays at her desk outside. Routines can now put people indoors (the
      Library, the tavern and the Appraisal Office have spots for them), but nobody's day takes them into the Bureau.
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
- [ ] **Dawnbrand (legendary) beats the best forged sword** (ATK 28 against the Riftsteel Blade's 24, or 26 with
      a clean heat). Decide whether luck should beat the forge.
- [ ] **The Rusty Shortsword, and any blade Garrick forged, can be dismantled** at the Salvage Yard if unequipped. So can anything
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
      (tomorrow's pedlar stock, where relics drop, the next trial). On a day a town scene is set, the rumour points
      to it instead. Rusk gives it from three; before that the slate at the bar has nothing to say. Asking twice in
      a day repeats the line.
- [ ] **Tavern menu and prices.** Hollow Ale 16 gold (RP +18), Spiced Cider 70 gold (HP +20, ATK +3 for three
      minutes), plus bread and three cooked meals at list price. The bar never closes.
- [ ] **Regulars are scenery.** The patrons and the dealer are drawn into the furniture; neither is a character.
      (Since step 4e the barkeep and the bard are people: Rusk Marlow works the end of the bar from three and Calder
      Strand plays from six.) Patrons appear from 5 pm, decided when you walk in, so they do not arrive or leave
      while you are inside.
- [x] The Grand Tavern plays "One More Round" until its fire goes out in Chapter 2.
- [ ] **Festival Grounds are an empty lawn** with benches and a sign. Festival days exist since talk step 5
      (`src/data/calendar.js`), with lines and routines; on Harvest Weigh Tobin stands by the grounds board. There
      are still no stalls or events on the grounds. From Chapter 2 they sink into a pit and the district is shut
      by Lisle.

## Phase 7: Gate Quarter

- [ ] **Opens by rank, not by a project.** The Bureau's seal lifts at Rank E. The other districts are bought,
      though in Chapter 2 the story opens Combat, the Market and the Leisure District if you have not, and the
      Wagon Stop opens by flag; this one is earned. Rank E is won at Chapter 1's hearing (the E petition, `src/data/rank.js`),
      so the quarter is closed for the whole opening of the game.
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
      for it), Preparation Hall, Containment Vault. No loadouts or portals appearing in town. (Companions came in
      world plan step 4f: Jessamy or Rhea, one at a time.)
- [ ] **Gate wardens and the healer are scenery.** The two wardens at the arch are unnamed townsfolk with
      placeholder lines over their heads (`src/data/townsfolk.js`), except that Jessamy Thorpe holds the left-hand
      post from six to two; the Chamber Warden is a drawn prop. Bastian Moss (the healer) and Sergeant Hale are
      people in the game since step 4e, and Bastian stands at the Hospital by day, but the Hospital's door is
      still narration ("A healer looks you over"). Note that "Warden" in the
      story means a person anchoring a seal inside a rift (the Rift Warden was Bram Oakes); calling the gate
      guards "wardens" too may confuse players. Consider "the watch".
- [ ] **Saving inside a gate** and continuing puts you back inside with every creature returned.
- [ ] **Banners now wait their turn** (a level-up and "gate cleared" used to print over each other). This
      affects every banner in the game: two in a row take about six seconds.

## Phase 8: Gardens and Sanctuary

- [ ] **It is in the south-west, not the south-east.** Your map puts Gardens south-east and Residential
      south-west. I built Gardens south of the existing pond and apothecary, because the herbalist and the
      fishing were already there. That leaves the south-east, round your homestead, for Residential.
- [ ] **Lio's shop did not move into the Gardens.** The Fen Apothecary is still her shop, outside the district
      (since 2026-12-17 on the pond's north shore); the new Greenhouse is a second, separate seed-and-herb shop
      with an unnamed gardener. **Conflicts with the story**, where the Greenhouse is Lio's and keeps the Root
      seal from Ch 6. **Decided (story):** the Greenhouse is Lio's, and the gardener
      becomes Hob Marrow, her old teacher, whom you recruit from the capital (`story/recruitment.md`).
- [ ] **A new dirt path** runs from the pond walk, in front of the apothecary, round the pond's west shore to the
      Gardens gate, and the grass south of the pond is now a wooded belt (so nobody walks behind the Library and
      Greenhouse).
- [ ] **Blessings are four flat bonuses**, one a day, free, until you sleep: Embers (ATK +4, MATK +4), Stone
      (DEF +5), Spring (max HP and RP +10%), Lantern (XP +15%). Numbers are guesses. "Sit among the stones"
      refills RP for an hour of the day, once a day. No offerings, no spiritual progression.
- [ ] **Library study** is one skill a day: two hours and 40 + 20 x level gold for 14 + 6 x level skill
      experience. At level 1 that is more than a whole level for 60 gold, which may be too generous.
- [ ] **No spellbooks or skill research.** Since the hero's step 3 most Arts come with a Calling's rank (1, 3,
      5 and 8, `src/data/callings.js`); Hearth Ward comes from the hearth's first fire and only Cyclone (level 7) still
      unlocks by character level. The lectern's lore text ("they did not close; they were closed") is now canon: see
      `story/mysteries.md`.
- [ ] **Forage nodes** in the garden regrow daily like those elsewhere: three Mendleaf, two berry bushes, two
      Moonpetal. Together with the Greenhouse this makes herbs much easier to come by.
- [ ] **The stream is fishable anywhere** with the same catch table as the pond. The wooden stage is decoration.
- [ ] **Not built:** Astronomer's Tower, Community Garden plots you plant yourself, waterfalls. The Memorial
      Garden is one stone with placeholder text. Sable's dawn flowers (her 3-heart event, `src/data/talk/_events.js`)
      are told there as a scene, and Lio, Tobin, Wren and Hollis go to it on Lanternfall; the Duellist's Edge
      laid there for Cassian Rell is not built.

## Phase 9: Residential District

- [ ] **Your home did not move.** The homestead keeps its four tiers (Ruined Homestead, Mended Cottage, Timber
      House, Hearth Manor), upgraded where it stands. Inside it was reworked by the house plan (`HOUSE_PLAN.md`):
      rooms you walk into, the hearth, keepsakes, room styles and, in Chapter 2, the cellar. Your design's tiers
      (Starter Room, Private Cottage, Ascendant Estate, Legendary Manor) with trophy rooms, a private forge and
      servants are not built. The district is next door to the homestead, fenced off from it.
- [ ] **No Real Estate Office, Companion Lodge or furniture.** (`story/recruitment.md` designs both: Hollis runs
      the Lodge, Marigold Vance the Real Estate Office, with up to two companions in gates.) Since world plan
      step 4f Jessamy and Rhea fight beside you, one at a time and asked wherever they are; there is no Lodge.
      Housing is still upgraded from the homestead itself. `cottage_a` carries a
      "To let" sign that leads nowhere. In the story Soot (Bram's cat) waits on the To-let cottage's sill and
      Sable rents it in Ch 8; in the game the cat sits on the sill of the other cottage, `cottage_b`
      (`src/world/maps.js`).
- [ ] **Homes are placeholders.** `HOMES` in `src/systems/whereabouts.js` (and each villager's `home` in
      `src/data/npcs.js`) gives everyone one. In the district: Hollis in `cottage_a` (which still has the To-let
      sign), the unnamed old couple in `cottage_b`, Goldie at the shelter, Sully at the Bathhouse, and Wren, Maddy,
      Percy, Sable, Rhea, Odessa, Agathe, Jory, Lisle and Gaunt at the Inn. Calloway lives at the Academy; Mira,
      Garrick, Lio, Tobin and Pell live outside the district. Lisle, Calloway and Gaunt start and end each day at
      `inn_front` (`src/data/npcs.js`), and Percy has Room 6.
- [ ] **Inn:** 60 gold for the night. You wake there at 6 am "well rested": max HP +10% and move speed +5%
      until you next sleep. Since the house's step 2 a night in any mended house gives the same bonus
      (`sleep` in `src/systems/game.js`); only the ruin gives none. So once the house is mended the Inn has
      nothing to offer but a bed in town. Decide whether a good house should beat it.
- [ ] **Bathhouse:** 30 gold, one hour, HP and RP restored in full. The first bath each day adds 10 bond points
      with a random cast member you have met, described in one placeholder line. With the fountain (HP and RP once
      a day, free), the Hospital (HP and RP for a fee) and the Sanctuary (RP for free) there are now four ways to
      recover in town.
- [ ] **Pets are company only.** Cat, dog or rabbit, 120 gold each; one walks with you. They do nothing else:
      no finding items, no stats, no petting. They do not find their way round obstacles; if blocked for a
      moment or left far behind they simply appear beside you. They wait outside buildings but do follow you
      into the forest, the rift and gates, where nothing can hurt them.
- [ ] **Pets are a single still drawing** that hops and flips to face its direction. No walk cycle.
- [ ] **Back gardens between the two streets cannot be entered.** They are fenced because the cottages would
      hide anyone standing in them.

## Talk system, step 1: the engine (`TALK_SYSTEM.md`)

- [ ] **Small talk now rotates instead of repeating.** Each line has a 7-day cooldown, so someone with two lines
      at their heart level says one, then the other, then whichever was said longest ago. The old code could
      say the same line several days running. Change the default in `COOLDOWN` (`src/systems/talk_schema.js`).
- [ ] **Gossip speeds are first guesses.** Tobin and Wren hear news in a day, Mira, Lio and Pell in two, Garrick,
      Hollis and Sable in three; Sable only hears big news. Of the Chapter 2 arrivals, Gaunt hears in a day,
      Lisle, Calloway and Percy in two, Thessaly in three. Big news travels a day faster, so Tobin and Wren
      hear about a rank-up the same day. Each is `gossipDelay` at the top of the person's talk file. The people
      added since (steps 4e to 4g) run from 0 days (Rusk, Calder, Jory, Sully) to 3 (Abe, Marten).
- [ ] **News is "fresh" for 14 days.** After that nobody brings it up (`FRESH_DAYS` in `src/systems/memory.js`).
- [ ] **The spoiler word list is a start.** `REVEALS` in `talk_schema.js` has 25 names and words with the first
      chapter allowed to say them, taken from `story/mysteries.md` and the chapter outlines. Check the chapters,
      and add words as chapters are written.
- [ ] **Old saves see their flags as new.** A flag set before this update (`ch1_done`, `warden_defeated`) counts as
      set on the day you first load the new version, so beats waiting on it open then rather than all
      showing as missed.

## Talk system, step 2: Chapter 1 and the weeks after (`TALK_SYSTEM.md`)

- [ ] **Check the dated beats against Chapter 2.** Chapter 2 is built (it opens once Rank E has been used, Spring 5 at the earliest), but this check has
      not been done. Pell's Seedfair line stops once `ch2_started` is set (a Chapter 2 version takes its place);
      the cow (`lio_cow`, day 9), Kit (`hollis_kit`, 10), Agathe's birthday (`tobin_agathe`, Spring 14) and Lio's
      birthday (`lio_birthday`, Spring 19) have no Chapter 2 gate, and may clash with what Chapter 2 has people
      doing those days. Wren's "wagons with no lamps" beat is a Chapter 2 hint; keep it in step with the chapter.
- [ ] **Wren, Hollis and Pell run through their beats fast.** Their gated beats wait on how often you've talked to
      them (`npc.talks`), so talking to Hollis every day gets all six in about a week; after that it's small
      talk, situational lines and reactions. Since step 6 all three are bondable, with heart events
      (`_events.js`) and supper lines, but the old beats still gate on `npc.talks`.
- [ ] **Old news can come up late.** One reaction per conversation, and beats go first, so in a busy week someone
      may bring up a dice win five days on. Wren's "I heard before you'd left the tavern" reads oddly then.
      Options: let small news expire sooner than 14 days, or let a reaction ride along after a beat.
- [ ] **"What's on your mind?" only shows while there's a follow-up.** It appears after a beat or a line that has
      `more` lines, then goes away. If it should always be there (small talk on demand), change `Bonds.menu`.
- [ ] **No rain lines for Wren, Hollis or Pell.** They were left out because the three went indoors in the rain.
      Since world plan step 4a they stand under an awning in town instead, where you can talk to them.


## The house: where it stands (`HOUSE_PLAN.md`)

All nine steps of the plan are built (2026-12-13 to 2026-12-15). Every shortcut and guess is listed in the
sections that follow, one for each step, in the order they were made. This section gathers what was still open
across them when the plan was done, and adds step 9's own notes.

**Choices of mine that are yours to make**

- [ ] **How many guests:** two at the Cottage, three at the Timber House, four at the Manor.
- [ ] **One portion for each person,** so supper for four guests takes five of the same dish.
- [ ] **Standing a guest up costs nothing** but a line the next day.
- [ ] **Tobin invites himself** to the first supper, below the 3-heart rule.
- [ ] **The core choice comes in Chapter 1, before anyone can say whose it was.** Only the System speaks, and
      it names nobody; `story/mysteries.md` now describes it that way, and Bram's last words in Chapter 2 change
      with it (`night_end` in `src/data/ch2.js`). The other way is still open: hold the choice until someone in a
      later chapter says what the core is.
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
      keepsakes, 10 of them first-supper gifts.

**Where a drawing and its words disagree** (the words were left alone)

- [ ] **The mounted koi** is a painted fish on a wooden plaque with orange patches; its line says a board cut
      to the fish's outline and painted pale.
- [ ] **The trial pennant** has four knots in its cord; its line says five.
- [ ] **The whetstone** looks like a small stone trough; its line says worn hollow down the middle.
- [ ] **The rank certificate** shows a seal and a ribbon and no rank; its line names the rank.
- [ ] **The pet basket** is by the west wall, two units from the fire; its line says "by the fire".
- [ ] **The black cat has amber eyes.** Canon gives only her colour.

**Named in the plan or the canon and not built**

- [ ] The blade that whispers *mind the roof* if the core is forged. The item only says "It whispers."
- [ ] Anything at the hearth to show the Hearth Kitchen is fitted (a pot, a crane, an oven).
- [ ] The Manor's banner. Wall hangings came with the room styles, and the default style has none.
- [ ] A sitting pose for guests, the dish on the table, anyone walking in through the door.
- [ ] Windows upstairs. More styles, and the two shops that would sell them. (The cellar
      and the lantern are built, in Chapter 2.)

**Never tested**

- [ ] **Nothing in the house has been played with real key presses from start to finish.** Every check used
      teleports and values set by script on the `[::1]` save. In particular: the Warden was never fought to
      get the core; no keepsake was earned by doing the thing that earns it; nobody gathered the materials
      for a house or a style.
- [ ] **Since the art went in:** a supper served from start to finish (with the stools and the laid table);
      making or switching a style; the upstairs rooms and the Timber House with the drawn textures; the
      house at night with the drawn textures; the house on a phone-sized screen.

**Step 9, paperwork** (2026-12-15)

- [ ] **`TALK_SYSTEM.md`:** a new part of section 2, "Built with the house: supper". The list of news kinds
      under step 2 was left as written; the note says `supper` is missing from it.
- [ ] **`story/world.md`:** a new part of section 3, "Your homestead, inside", and a sentence each in the
      homestead row, the Residential row and the part on the System. It is all taken from the game's own
      text. Some of that text was mine to begin with and is now in the bible as canon: the hearthstones
      being older than the walls, Bram's Hearth-day stew, the brass token the Gate Chamber gives, the
      pennant of the trial ring, the Bureau's desk lamps, and "M. Ashdown, Assessor". Strike any you do not
      want kept.
- [ ] **I did not write the first-supper gifts up as a custom of the town.** The bible lists what each of the
      ten left and says no more.

## The house, step 1: the rooms (`HOUSE_PLAN.md`)

- [ ] **The look-at lines are stand-ins.** Cold Grate and Guest Bed have one line each. (The chair got its
      lines in step 3.)
- [ ] **The bed menu still uses the old door lines** ("A bedroll in the ruins of the old homestead…", "Home. The
      hearth crackles softly."), kept word for word in case they are voiced.
- [ ] **The Storage Chest moved indoors and the yard has an empty spot** where it stood (`slots.chest` in
      `maps.js` is unused). Every visit to the chest is now a fade in and out of the house.
- [ ] **The ruin is an interior that is not `indoor`.** That gives it daylight, night and rain for free, and it
      also gets the outdoor fog and fireflies. It stands in a 5-tile margin of field with six trees that are not
      in the town map: the view from inside does not match the yard outside (no fence, no Home Board, no town).
- [ ] **Upstairs rooms carry the house's name,** so the banner says "Timber House" again when you climb to the
      loft. The loft and the Manor's upstairs have no window.
- [ ] **The Manor's guest room is one bed in the same room as yours,** with no wall between them.
- [ ] **You wake beside your bed after fainting too** (outside a gate), and Lio's "a hunter carried you back"
      line now plays inside your house (upstairs, from the Timber House on). Nobody is drawn standing there.
- [ ] **A save made inside a room the house no longer has** (only possible by hand-setting the level) is put at
      the door of the current tier.
- [ ] **Tested by teleport and hand-set values only,** on the `[::1]` save: each tier entered from the yard or
      loaded directly, bed, chest, both flights of stairs, sleeping, fainting, leaving by the door, the pet
      following in. The upgrade from one tier to the next was first played in step 2 (see below).

## The house, step 2: the hearth (`HOUSE_PLAN.md`)

- [ ] **The fire is the same drawn hearth at every tier,** the farmhouse one at three sizes (`FIRES` in
      `interiors.js`). The small fire, the full fire and the great hearth differ only in that size, how brightly
      the sprite glows, how strong and far-reaching its light is and how many embers it throws (a new `ember`
      particle).
- [ ] **Fitting the Hearth Kitchen changes nothing you can see.** There is no pot, crane or bake-oven at the
      hearth, and none is in the art list (`HOUSE_PLAN.md` §6). The oven's old spot in the yard
      (`slots.kitchen` in `maps.js`) is left empty, like the chest's.
- [ ] **Once the kitchen is fitted the hearth's menu offers Cook in place of Warm your hands,** so its look-at
      lines can no longer be read. The cooking panel's heading carries a few words about the fire in their place.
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
      each light (`lightI`, `lightR`, `lightD` on a `furniture` prop) and a `lampGain` for a whole map. A map or
      prop that sets none keeps the old values.
- [ ] **The home rest bonus is the Inn's, through the same `save.rested` flag.** No bonus in the ruin or after
      collapsing at 2 AM. Nothing on the HUD or the status screen shows that you are rested (true of the Inn
      too). Once the house is mended the Inn has nothing to offer but a bed in town.
- [ ] **The morning line is a System pop-up that passes by itself,** not a dialogue box, so there is nothing to
      press each morning. The Inn's "Well rested" line is still a dialogue box. To make the line readable,
      every System pop-up now stays up longer when its text is long (60 ms a character, `ui.js`).
- [ ] **The ten morning lines are in Chapter 1's register.** Chapter 2 has its own (`level2`, `supper2` and
      `known` in `src/data/hearth.js`); later chapters still need theirs (`story/mysteries.md`).
- [ ] **The ruin says the same line every morning** ("Hearth status: COLD…"). Each mended tier has two lines
      that take turns by the day.
- [ ] **Hearth Ward's numbers are the plan's first guesses** (30 / 35 / 40 / 45% and 4 / 4.5 / 5 / 5.5 s). The
      Arts tab shows the current numbers; raising the house shows a toast with the new ones if you know the Art.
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
- [ ] **Bram's chair has six sets of lines in Chapter 1** (ruin; mended; after the System's line at the rift;
      after the rift closes; core in the hearth; core in the blade), and two more once you know whose it is. The
      Chapter 1 sets are mine. One quotes "Something inside remembers you", which is the plant
      `story/mysteries.md` asks for and the most direct hint in the build. In the ruin the chair is still called
      "Worn Armchair" and its lines say whose it is.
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

- [ ] **Guests stand at the table,** each behind a stool. The sitting pose drawn in world plan step 4d is used on
      benches only, not at the table. The table is laid while they wait, but the dish itself is never shown.
      Guests appear in their places when you come in (or at six if you are already indoors) and vanish behind
      the fade when supper ends. Nobody walks through the door.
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
      Someone who declines can be asked again at once and says the same thing.
- [ ] **Talking to a guest at the gate or the table gives one line** and no menu, so no gift or other talk
      until supper is over. A quest hand-in still comes first.
- [ ] **Being stood up:** anyone asked and not served by the time you sleep says one wry line the next time you
      talk to them (within two days), then carries on as usual. It costs no bond points. Going to bed before
      six counts as standing them up.
- [ ] **Tobin's first supper** is set off by fitting the Hearth Kitchen (or by loading a save that already has
      one). He adds himself the first evening a seat is free, with a System tip, and comes back every evening
      until he is fed; he is never "stood up". He leaves you a turnip. His refusing Bram's chair is one line.
- [ ] **Guests at the gate stand still in fixed spots** round the `homestead_gate` waypoint, in the gap in the
      yard's west fence by the Home Board.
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

The lines are in `src/data/talk/_supper.js` (ten people have their own) and the day-after lines in each person's
talk file. Text only.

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

- [ ] **Nobody but me has read these lines:** two for each of the 17 keepsakes' look-ats and two for each of the
      ten gifts.
- [ ] **The mantel, the wall and the sill are each one look-at** that reads out everything there, two lines a
      thing. A full mantel is twelve lines in a row, a full wall ten. A keepsake from courting (step 4g) adds two
      more to its spot.
- [ ] **The mantel prompt is on the right half of the hearth;** the left half and the middle still say Cook.
      Somebody who always walks up to the middle never sees it.
- [ ] **The wall is a bay between the chest and the shelf.** To make it, the Timber House bookshelf moved
      from 8.2 to 9.0 and the Manor's two from 8.2 and 9.6 to 9.0 and 10.4.
- [ ] **The curio shelf takes a bookshelf's place** (the Timber House's only one, the Manor's second) when it
      is earned; the bookshelf is gone from then on.
- [ ] **The Manor has its display case now** (plan §2), and the rift cinder is kept in it there, not on the
      mantel. The drawn case already has things in it, so its lines call them odds and ends. The Manor's
      banner (plan §2) was never added; the only hangings are the room styles'.
- [ ] **The mounted koi is a board cut to the fish's outline,** not the fish, so the koi you caught can still
      be sold, cooked or given.
- [ ] **The koi is the only one a save cannot be given after the fact.** The save keeps no count of fish, so
      it is given on the catch itself; a koi caught before this build does not count. The other sixteen are
      tests on the save, run whenever a map loads, so an older save gets what it has earned at once, with one
      toast for the lot when there are more than two.
- [ ] **Earning one out in the world is a toast and nothing else.** Only the ten gifts and the keepsakes from
      courting (step 4g) have a scene.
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
- [ ] **The map check (`tools/checks/maps.mjs`) does not see props with an `if`.** The solid ones here stand in
      a corner (fire irons, the lamp's table) or where a bookshelf already stood.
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
      the chair. In the Manor that strip is 0.9 wide and the hanging 0.875.
- [ ] **Neither can be looked at,** and nobody remarks on your rooms. The plan asked for no lines here.
- [ ] **The oak style is dark,** and the black cat by the fire is hard to see against it, even after the drawn
      oak was lightened.
- [ ] **Stairs, the doormat and the low front wall's top do not follow the style.** The treads stay plain
      wood and the mat stays red.
- [ ] **A style adds nothing to Hearth Power** and changes no numbers. It is looks only.
- [ ] **A style the save names but the game no longer has falls back to the default** (`styleOf`), so
      removing or renaming one later will not break a save; the save keeps the old name in `home.styles`.
- [ ] **Switching while standing in the house rebuilds the room behind a fade** (`Base.setStyle`). The board
      is in the yard, so only a test reaches this today.
- [ ] **New tile types** `home_floor` and `home_wall` (textured by `topKey` and `sideKey` in `world.js`);
      **new prop kinds** `rug` and `hanging`. Both props carry an `if`, are never solid, and so do not
      matter to the map check.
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
- [ ] **Folded pieces indoors do not dissolve when you stand behind them.** Cards do (the dither that keeps you
      in view), and so do folded pieces outdoors (`fade` in `reliefProp`). A folded table hides your feet
      instead. The folded pieces tall enough to hide you whole (the hearths, the wardrobe, Bram's shelves in the
      cellar) stand against the north wall.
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
      `HEARTH_Z`; both are typed in by hand from the fold, not read from it. Six keepsakes now share the
      mantel (`keepsDown` in `interiors.js`), placed by hand along it.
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
- [ ] **The ruin's chair is the same chair with a grey tint;** the ruin's cold grate has no tint.
- [ ] **The old `armchair`, `table` and `hearth` art is still used** by the tavern, the Bureau, the library and
      the tower, unchanged.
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
      Chapter 2, when Tobin names her Soot (the `soot_named` flag; her lines are `catLines` in
      `src/data/hearth.js`).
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
- [ ] **The keepsakes are drawn bigger than the things would be,** so they can be made out at 48 pixels to a
      unit: the jar is 16 by 20 pixels, the cinder 18 by 12. The cinder is "no bigger than your thumb" in its line and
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
- [ ] **The fire irons are dark iron against the dark panelling** of Bram's own walls and are easy to miss.
- [ ] **Looked at in the Cottage and the Manor, by day and at night:** all eight in their places, the cinder
      in the Manor's case, and in the Cottage the five look-at spots still listed (Mantel, Fire Irons, Potted
      Moonpetal, Keepsakes on the Wall, Reading Lamp). The koi, the Manor and the hour were set by script.
      Lint, the reach check and the build pass.
- [ ] **Not tested:** the Timber House, reading any keepsake's lines, earning one fresh (the toast), a guest
      leaving one at a first supper.

## The house, step 8: art, sheet 4 of 4, Keepsakes 2 and styles (`HOUSE_PLAN.md`)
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
      (`--val`). As drawn, the black cat by the fire and the fire irons could hardly be seen. The docstring's
      two oak commands leave `--val` out, so running them as written undoes it.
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

- [ ] **Any save past Chapter 1 enters Chapter 2 the next time it sleeps after using Rank E once (an E contract
      or the E gate; a save from before 2026-12-18 that is past day 8 goes straight in), and that cannot be
      undone on that save.** The whole chapter is built (all twelve steps of `CHAPTER2_PLAN.md`). A
      deployed build does this to every player's save.
- [ ] **A chapter only opens as a day begins** (sleeping, or collapsing at 2 AM), never on
      loading.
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
      Chapter 1 and the start of Chapter 2, and a rank won then is kept. The re-assay scene in step 5 reads
      your real rank (`ch2_audit` in `src/data/ch2.js`).
- [ ] **The System's morning line changes for good from that morning** (seven new lines by house level and
      one for supper, `level2` and `supper2` in `src/data/hearth.js`). They say the temperature outside is
      falling from the first day, though the town only visibly cools when the cold spots quest opens. The
      lines for the core and for a new keepsake are unchanged.
- [ ] **New in the quest code** (`src/systems/quests.js`): a quest marked `seq` gives its objectives one at a
      time, and the journal and the corner of the screen show only those reached; an objective `home` for
      the house's level; `reach` for standing in a map (`map:<id>`) or in any named trigger; a scene that is
      worked out from the save; and `opens`, which starts a quest some days after its chapter opened or on a
      weekday. A `flag` objective is now done at once if the flag is already set.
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
      round.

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
      a separate one from Safari. Cloud sync carries one save across all of them (see "Hosting and cloud sync").
- [ ] **Text sizes drop to 9 to 13 px in the phone HUD,** and the quest is two unboxed lines. The menu says
      "Set Quick (Q)" on a phone too (its art slots are numbered 1 and 2 there).
- [ ] **`npm run phone`** builds and serves `dist/` to the local network on port 5200. The Home Screen icon
      is the Wanderer's portrait.
- [ ] **Six symbols now carry U+FE0E** (hearts, the two Turn arrows, the three weather signs) so iOS draws
      them as text, not colour emoji. Not checked on iOS; other symbols in the UI were judged safe by eye.
- [ ] **Not looked at on a phone size:** building, rooms, shipping, chest, bounty board, shelter, sanctuary,
      study, gate board, appraise, salvage, bestiary, the Workbench, a boss bar, a supper, the F8 talk debugger.
      They share the panel styles that were checked (shop, gift picker, dice). The Assay panel was looked at in
      Chapter 2's second round.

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
- [ ] **Every quest after the first opens the morning after the one before it is done** (`opens` in
      `src/data/story.js`, since 2026-12-19): the wagon after "Word from the Capital", then the Academy, Gaunt,
      the cold and the tower. No weekday and no count of days. The cellar waits only for the house.
- [ ] **Districts the chapter needs are opened by the story if you have not paid for them:** the Council opens
      the Combat District when the Academy opens (`combat_by_order`), and Gaunt pays for the Market works when he
      comes (`market_by_gaunt`). The money is not refunded to anyone who paid. The wake scenes say so only when
      it happened.
- [ ] **The Leisure District is shut by Lisle's order from the pit until `ch3_done`** (the `shut` test in
      `src/world/maps.js`), whatever you paid. The tavern, the theatre and the grounds are out of reach for the
      rest of Chapter 2. Chapter 3 does not exist, so it stays shut.
- [ ] **A new district kind, `coach`, opens by flag** (`ch2_started`) rather than by payment. It widens the
      walkable town east of Tobin's to the wagon yard. The yard sits north of the Adventurer's Inn, because the
      Inn's roof hid anything nearer it from the camera.
- [ ] **Staged scenes** (`src/systems/stage.js`) move people about while a scene plays, can load a map, take a
      flashback grade, fade and look somewhere else. Marks are in the map's own coordinates. Three scenes use
      it: Bram's night, the wagon, the pit.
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
- [ ] **The cold, day by day:** fires out (the Grand Tavern's hearth from the first cold night), windows going
      dark in a fixed order by building, cold spots in the plaza (three on the first day, ten by the fifth),
      the fountain giving nothing on the second day, and the System's overnight count of fires burning. The
      forge's new fire never goes out. The cold deepens for six days and then holds (`COLD_MAX`): fourteen of
      eighteen windows dark, and the morning readings stop once they stop changing. It ends at `ch3_done`,
      which nothing sets yet.
- [ ] **Rune Power does not come back while you stand in a cold spot.** Nothing else about them hurts.
- [ ] **Gaunt only buys:** treasure, anything with a rarity, and chaos shards, at 60% of price (shops pay 50%),
      8 AM to 6 PM. What you sell him is recorded in `save.gaunt` for Chapter 3; nothing reads it yet.
- [ ] **New people: Lisle and Gaunt are villagers** (no hearts, no gifts), **Percy, Thessaly and Calloway are
      bondable** (Calloway since step 4g). Percy appears from the wagon, Thessaly from the ward breaking. All five,
      Bram and the wagon driver have drawn sheets and portraits since step 11.
- [ ] **Three halls can now be entered:** the Academy (from the day it opens), the Auction House (from Gaunt) and
      the Enchanter's Tower (only once the chapter is over). Each is one room with a few things to read.
- [ ] **The pit is still not drawn:** a gradient with tipped paving round it (`pit` in `src/world/props.js`). Every
      other Chapter 2 prop that began as a placeholder box is drawn now.
- [ ] **Things the canon does not say, mine:** the wagon yard and its east road; Lisle's second desk; Percy at
      the Bureau desk beside hers; Calloway's banner; Gaunt's lines in the wagon and the pit; the order nailed to a
      post; the Academy's roll of the trials and Brisa's letters; Gaunt's block plate ("The Gilded Compact"); the
      covered lot "reserved for a friend"; Thessaly's teapot note and chalk circle; the cellar's post of names.
- [ ] **Rewards are guesses:** 150 XP and the lantern; 120 XP; 150 XP and 200 gold; 80 XP; 120 XP; 300 XP and
      20 Hearth Power for the last.
- [ ] **The frost line follows the season** ("In summer. In the sun."), since a late player meets the cold
      after spring; in winter it says the frost is in a ring and does not melt.
- [ ] **Tested on the `[::1]` save** (day 50, Chapter 1 done, Cottage), by script, through every quest: the
      chapter opening; the hatch shut, the house raised to Timber by script, the hatch open; the cellar dark,
      the lantern, the night (with the core still carried), the chessboard, the ladder; Tobin told (first
      opening), his porch day with Garrick at noon, the lantern back and Soot named; the wagon and the audit;
      Calloway, a trial cleared by a faked event, Garrick's no; Gaunt's offer and a sale; a cold spot; the
      fountain; the pit; the shut Leisure gate; Thessaly without and with the lantern; the tower and the Academy.
      The test save was put back as it was.
- [ ] **Not tested:** a real trial fought in the ring (checked by reading only); the core at the forge for
      Bram's last words (read, not played); Lio's and Mira's porch hours; Percy's weekday rounds; dark windows at
      night; the second and third ways of telling Tobin. The second round played the core in the hearth, the
      tavern hearth out, a player who is on time, and three panels on the phone layout.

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
- [ ] **Two prop sheets:** `art-src/cellar_props.png` (ladder, hearth foot, lantern, shelves, post of names,
      trunk, chess box, lantern peg) and `art-src/halls_props.png` (wagon, covered lot, chess table, candle).
      The trunk, chess box, shelves, post, wagon and chess table are folded for depth (`relief.js`); the ladder,
      hearth foot, peg post, lantern, candle and covered lot stand as cards.
- [ ] **The ladder and the hearth foot moved off the cellar's north wall** (to z 1.75 and 1.6): tall cards lean
      back and their tops went into the wall.
- [ ] **No cellar textures were made.** The cellar uses the drawn cobble and stone wall already in the game.
- [ ] **In Bram's past house the chess game now stands on the chess table by his chair,** not lying on the supper
      table (the drawn chess box is a crate).
- [ ] **Checked in the game:** the cellar dark and lit, the five living people in the plaza, Gaunt's portrait in a
      conversation, the wagon in its yard. Not looked at: the chess table in the house, the candle in the niche.
      Bram's night with the drawn sheet, the lantern peg and the covered lots were played in the second round.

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
      each of the other guests and with each other (45 pairs in `_supper.js` now; the lint reads supper text
      as Chapter 1, so the pair scenes say "Mistress Wynd", "lad", "the cat" instead of names). Their private
      evenings keep clear of what their heart events and later chapters hold (Percy's rank; Thessaly's lens,
      her list, the Keepers' names).
- [ ] **Two new first-supper keepsakes on the mantel:** Percy's pocket Ascendant Code and Thessaly's knitted tea
      cosy (`keepsakes.js`, drawn in `art-src/home_keepsakes3.png`). The gift lines say "he" and "she" for the
      same lint reason.
- [ ] **A reviewer read every Chapter 2 talk line against the scenes and the canon,** and the fixes were made by
      a helper. The largest: Garrick and Hollis had memories of Bram, but they came to the valley the autumn after
      he vanished; several "missed" lines said you were away for the wagon or the sinking, which cannot happen;
      Gaunt's birthday joke was told six times; Thessaly said too much about Mira's mother and hinted at her lens.
      Kept on purpose: Gaunt "knows of" Percy's mother, the one thread between them.
- [ ] **The cold spots are drawn as frost now,** not flat white discs: a soft speckled patch that takes the scene's
      light (`frostTex` in `props.js`). At night they were glowing like lamps; now they nearly vanish in the dark
      and read as pale frost by day. Could be a touch stronger.
- [ ] **Played on the test save this round:**
  - Chapter 2 opening on day 8 for a player who finished Chapter 1 on time (the rule then; it now opens by a deed, tested 2026-12-18).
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
- [ ] **No new sounds for these four Arts.** Every Art plays the old `magic` as it is cast; Hearth Ward adds `heal`
      and Cyclone `swing`. Only the later Ember Riposte and Beacon have sounds of their own.
- [ ] **`slashSprite` and `glowSprite` were deleted** from `src/art/sprites.js` (nothing else used them).

## Talk system, step 3: the morning mood (`TALK_SYSTEM.md`, 2026-12-16)

- [ ] **Moods are rolled each morning** (`src/systems/life.js`) from each person's `temper`. Weather, a gift
      loved yesterday, a beat's `feel`, a held festival, the Chapter 2 cold and chance nudge the roll. Lio and
      Wren are bright about half the time; Lisle (bright weight 0) only on a festival, Gaunt (low weight 0) only
      in the cold.
- [ ] **Sable is busy about one day in four, Lisle and Calloway a little more.** For Sable that means a refused
      supper a quarter of the time. Lower her `busy` weight if that feels stingy.
- [ ] **Gift reactions are still the shared lines,** two per reaction (`GIFT_LINES` in `src/data/npcs.js`). A gift changes the mood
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
  - Since then the weekly routines brought 12 more and step 4e 18 more, 61 in all, most of them open from Chapter 1
    (the pond, the south plaza, Tobin's porch). Sable has one, with Lio at the west gate on Moon-day
    (`x_gate_goat`). Thessaly and Calloway-with-Garrick still have none.
- [ ] **The lint's meeting check now reads `week` schedules,** the hours people are out, rain, and the flag a newcomer
      appears with. A Chapter 2 exchange whose `when` doesn't require that flag is an error.
- [ ] **`x_fountain_gap` retells Mira's "I wrote 'here'" to Percy.** That is the same moment as her
      `mira_about_bram` answer. It's deliberate, but if the overheard version spoils the conversational one,
      change it.
- [ ] **Played on the test save:**
  - The Garrick/Tobin/Pell exchange at the fountain at 20:00, end to end, after which the fountain stays quiet for
    the day.
  - Lisle and Mira's egg exchange at noon with the wagon arrived.
  - Tobin's bark outside the store.
  - Talking to Mira mid-exchange stops it and opens the conversation.
  - Bubbles at phone size.

## The hero, steps 1–3: moving well, Kindle, Callings (`HERO_PLAN.md`, 2026-12-16)

Numbers are first guesses; none of it has been played by hand yet, only driven by script on the test save.

- [ ] **Movement feel.** 0.1 s to full speed, 0.08 s to stop, reversals 1.7× quicker; lean 0.03 walking and 0.09
      sprinting (a shear of the sprite, feet fixed); a pixel's lift on the passing frames walking, two sprinting
      (rows from the eight-frame art carry their own, plus one sprinting); a settle on hard stops.
      All in the constants at the top of `src/entities/player.js`. The lean resamples the pixel art slightly; if it
      shimmers on your screen, lower it.
- [ ] **Steps follow distance.** A walk frame per 0.68 units (`STRIDE`), about 150 ms a frame at walking speed.
      Footstep sounds come every other frame, about three a second walking.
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
      glowing circle above the Art buttons spends it instead.
- [ ] **My choices while building, not in the plan as agreed:**
  - The signature works from rank 1; rank 10 is its full form (bigger, heals 15%, keeps 30 Kindle).
  - Ember's two lessons are the house: a Mended Cottage for rank 4, a Timber House for rank 8.
  - New fork choices can be made anywhere; changing one needs the hearth.
  - Cyclone stays an Art of no Calling (it comes with level 7) until Gale exists, so nobody loses it.
  - Old saves start at Ember rank = level, capped at 5. A level-5 save gets Watch-fire at once.
  - Ember's passives, the two new Arts (Watch-fire, Ember Riposte), their forks and Beacon's numbers are mine.
- [ ] **The hearth asks first now** (Cook or Warm your hands / Sit with your Calling / Look at Bram's map / Never
      mind): one more press to cook.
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
- [ ] **What the routines leave out:**
  - Sable's flowers at the memorial and Lio's walk before dawn (nobody is out before 6).
  - Thessaly's tower roof (she stands at the tower door).
  - Mira's daily "fountain after supper", which is only on Hearth-day because her `mira_evening` line needs her on the east plaza.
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
- [ ] **`SUPPER.routine` is still a hand copy.** It holds four Hearth-day refusals (Tobin's chess, Wren, Hollis
      and Pell), typed in by hand in `_supper.js` rather than read from their `week` routines.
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
- [ ] **10-heart slots locked as `hearthbond`**: decided and written for the eleven women on the romance road in
      step 4g (see that section). Still locked for everyone else; what a kin vow does for them isn't decided.
      Tobin, Wren, Pell and Thessaly's are kin in canon.
- [ ] **Some written events wait on Chapter 2.** Tobin 5 needs the cellar chessboard and the lantern back; Pell 5
      needs the grounds to have sunk (they own up to the board first). A Chapter 1 player at 5 hearts with them
      waits. No earlier variant was written, so the chessboard payoff isn't lost.
- [ ] **Garrick 5 is told at the forge,** not the tavern mantel of canon: the tavern may not be open (the Leisure
      District has to be paid for, and from Chapter 2 it is shut until Chapter 3 is done). He speaks of the letters
      on the mantel. The scene could move to the tavern when it is open.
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

## Documents brought up to date (2026-12-16)

Drew asked for the game bible and the other documents to be brought up to date and outdated material removed.

- [ ] **What changed.** `GAME_DESIGN.md` was rewritten where it had fallen behind: drawn art instead of "all
      procedural", hosting and sync, Callings and Kindle, the talk system as built, the districts, trials, gates
      and town services, the code map, and a "Plans and where things stand" list in place of the old roadmap.
      `TALK_SYSTEM.md` §2 is now a map of the code as it is (the pre-step-1 table is in git history). The story
      files were corrected where they described the game (README's decisions, `characters.md`, `townsfolk.md`,
      `world.md`'s cellar and supper keepsakes, `main_story.md`, `history.md`'s Bram, `mysteries.md`'s planted
      seeds, `side_stories.md`, `expansion.md`). Status lines in `WORLD_PLAN.md`, `WORLD_HANDOFF.md`,
      `WORLD_BUILD_PROMPT.md`, `HOUSE_PLAN.md`, `CHAPTER2_PLAN.md` and `VOICE_CAST.md` were updated.
- [ ] **`HOUSE_HANDOFF.md` was deleted.** It described the house before it was planned. `git show
      c26a6c3^:HOUSE_HANDOFF.md` brings it back.
- [ ] **Two canon names clash with the built Kindle meter:** the Flame IV Art "Kindle" in `story/main_story.md`
      and Thessaly's lesson "Kindle" in `story/side_stories.md`. Both are marked "to be renamed"; the new names
      are yours to pick.
- [ ] **New canon written into the story files from the build:** the cellar paragraph in `story/world.md` and
      Bram's night in `story/history.md` now follow Chapter 2 as built (`CHAPTER2_PLAN.md` §11 lists those
      choices as mine). The five newer first-supper keepsakes were added to `world.md`'s table.
- [ ] **The Hearth-day refusals in `_supper.js`** give the same plans as Wren's, Hollis's and Pell's `week` routines,
      but Wren's supper at the inn and Hollis's tavern table are in the routines only once the Residential and
      Leisure Districts are open; the refusals hold either way.

## World plan, step 0: ground rules (`WORLD_PLAN.md` §9 and §10, 2026-12-16)

The stair and lane rules are in the map builder, a map check walks every map with the game's own step rule, the
Whisperwood's south-west flight was moved, and the outdoor drawn props are folded and shadowed.

- [ ] **The map check is `npm run check:maps`** (`tools/checks/maps.mjs`), and `npm run build` runs it first
      (`prebuild`). It replaces `tools/checks/reach.mjs`, which was deleted; older notes above that name
      `reach.mjs` mean this. The server's Docker build leaves `tools/` out, so there the prebuild step skips
      itself rather than failing the deploy. `--show=<map>` prints a map as a grid with the narrow places marked.
- [ ] **The step rule moved to `src/world/steps.js`**, shared by `World.canStep`/`prepStairs` and the check.
      Behaviour should be identical; it was checked by walking the moved flight up and down and against its
      side with `World.move`, not by replaying old movement.
- [ ] **Guessed numbers.** Apron: one tile each side, three above and below, and two on the camera's side of a
      flight that climbs east or west (the plan said one; one let a hedge hide the treads). Lanes: "two wide"
      is checked as a 2 × 2 body moving a tile at a time, so a two-wide lane on a staircase diagonal fails it.
      Dead pockets of six tiles or fewer are planted with hedge; bigger ones must be fixed or marked `shut`.
- [ ] **What the builder now does on its own** (`MapBuilder.markAprons`, `widen`, `fillPockets`, `accent`):
      strips trees and hedge off stair aprons (the forest lost 3 plants), takes planted trees out of the
      narrowest place on the way to a point only reachable single file (2 bushes in the wood), hedges in small
      unreachable pockets (41 tiles in town, 6 in the wood), and fits hand-placed accent trees so no canopy covers
      a path. Each is done after the random draws, so the rest of every map's planting is as it was.
- [ ] **Hand-placed town trees moved or shrank.** Ten accent trees (blossoms, oaks, autumn) used to hide 34 path
      and paving tiles; `accent()` now tries the spot, then a tile away, then smaller. Some now stand a tile off
      where they were and some are smaller. Not each compared by eye.
- [ ] **Town props moved to make lanes two wide.** Tobin's Provisions one tile east (with its bench, stock and
      the `store_porch`, `porch_a`, `porch_b` waypoints); the plaza's north-west lamp to (10.5, 14.6) and its
      north-east lamp to (38.5, 16.6); two crates by Tobin's; the Gate Quarter braziers and the Expedition sign
      back onto the fence line; the inn garden's fence a row south (the garden is a row shallower); the
      Residential District's south fence a row south, laid after the trees; the memorial garden's two flowerbeds
      a step south. Seen in game: the avenue junction, the plaza north side, the Gate Quarter court. Not seen:
      the inn street, the shelter street, the memorial garden.
- [ ] **`shut` ground**: Mira's back yard, the inn garden and the road past the barred main gate are marked as
      fenced off on purpose. Anything added there later is not checked for reach.
- [ ] **The Whisperwood's south-west flight** now climbs the rise from the east at (21, 37–38), with the path
      from the glade running to its foot and a short path over the top. The old flight at (13–14, 33) is gone;
      the old path end there is grass. Moving it changed the stands round it, so the wood's south-west looks
      different from before.
- [ ] **South-climbing flights** outdoors now fail the check unless their foot is paved. None exist outdoors.
      Indoors they are allowed (the Bureau's and the house's upstairs flights climb toward the camera).
- [ ] **Folded outdoor props** (`RELIEF` in `src/world/relief.js`): brazier, urn, statue, stele, waypoint,
      cart, scrap heap, ingots, salvage bench, pylon, supplies, tub, kennel, trough, stone lantern, flowerbed,
      altar, menhir, memorial, kegs, desk. Fold rows were read off the pictures by eye; none was re-asked. Tall
      pieces fold only their base. Folded pieces outdoors still dissolve when you stand behind them.
- [ ] **Still cards, now with a shadow**: notice board, gate board, signs, standards, the rack, the target, the
      gong, the grindstone, the rose arch, the lantern poles, the gate wardens. They have no top to fold.
- [ ] **Not done from §8 yet** (they belong to later steps): landmarks built as real shapes, levels and banks,
      things that overlap the player. The fountain's drawn top is still a card on its 3D basin.
- [ ] **Frame rate not measured.** Step 0 adds about forty small shadow meshes to the town and no lights or maps.
      The test pane was hidden, so a number from it would mean nothing.
- [ ] **Verified** on the `[::1]` save: the old save loads; the moved flight walked up and down by script and
      seen in daylight on desktop and at 874 × 402 with `?touch=1`; the avenue junction, the plaza's north side
      and the Gate Quarter court seen with the folded props. Screenshots are `screenshots/world0_*`. The map
      check (26 maps), `npx vite build` and `npm run lint:talk` pass.

## World plan, step 1: the wood becomes a place (`WORLD_PLAN.md` §10, 2026-12-16)

- [ ] **All words are placeholders** (`src/data/land.js`): the camp, clamp, ruin, rift, lookout, secret and cairn
      lines; the Merrows (Ivo, Bett, Pip); Ashjaw; the Burners' Knoll; the three Ember fragments; the six System
      lines at Bram's cairn. Drew to rewrite.
- [ ] **Fragments have no settled slot in canon.** `story/mysteries.md` counts 49 fragments, seven a seal, and now
      lists the land's three Ember fragments as a seventh row beside the six sources (library, gate chests, relics,
      songs, heart events, Wardens), so either a row shrinks or the count grows. Open.
- [ ] **Guessed numbers**: 3 Timber to light a hearth; four weeks for the Hollow to heal; seven cairn stones;
      Ashjaw at level 5, 1.35 times a hound, waking within 4.5 tiles; 120 gold under the hearthstone; one rest a day
      at a camp. None tested for feel.
- [ ] **No drawn art.** The hearth ring, clamp, log pile, lean-to, ruin walls, doorpost, hearthstone, lookout post,
      pennant, wild rift and cairn are built from boxes and the ground textures. Ashjaw is a scaled hound. Drawn
      versions need an art batch (ask Drew first).
- [ ] **Foes change on the next visit.** The camp's and the rift's spawns are decided when the map loads; lighting
      the hearth or closing the rift mid-visit leaves the foes already out.
- [ ] **The Hollow heals in tile squares.** The edge between chaos and grass is blocky, and the four crystal props
      stay purple on healed ground. Healing is read when the map is built, so it moves on at the next visit.
- [ ] **The ford** is shallows tiles at height 0 with a water skin, not a stream bed: no reeds, no plank bridge, and
      the stream elsewhere is still one depth.
- [ ] **The lookout's view is told, not shown**: the camera does not move. The pennant is meant to be seen from
      the road; not checked from every angle.
- [ ] **Camp waypoint** is a new entry, `camp`, south of the fire. It is listed under every waypoint crystal once
      lit; no waypoint crystal stands at the camp itself.
- [ ] **Verified** on the `[::1]` save: an old save loads and gains `save.land`; clear, kindle and light the
      hearth; rest by touch; read the doorpost; the night secret; Ashjaw out and down, the rift closed; the knoll
      flight climbed; the Hollow at two weeks with three stones, a stone laid and the once-a-day limit; the ford
      crossed; the Journal's Hearthroll and fragments; the phone layout at 874 × 402 with `?touch=1`. Screenshots
      `screenshots/world1_*`. Map check (26 maps), `npx vite build` and `npm run lint:talk` pass. Frame rate not
      measured.

## World plan, step 2: lantern and map (`WORLD_PLAN.md` §10, 2026-12-16)

- [ ] **Placeholders**: Tamsin Crow and her stone; Bram's notes on the valley map ("her road. not past the second
      stone", "NO", "Whitlocks still. the rest gone", "nearer every year", "the old fire ring"); the cold spot,
      lantern, map, kept and held lines. Drew to rewrite.
- [ ] **Guessed numbers**: thin is 60% saturation; held 108%; Hearth Power 10 per kept area, 30 per held; the Ward
      +3% heal and +0.5 s per held area; the lantern reaches 4.5 tiles (3 for the stone and the hearthstone) and
      lights a hearth from 1 Timber. None tested for feel.
- [ ] **The map hangs out of reach.** The north wall of every house tier is full (hearth, Bram's chair, window,
      keepsake spots, bed), so the map is pinned high over the keepsakes and opened from the hearth's menu. The
      Ruined Homestead has no map on its wall; M still works there. Its picture is drawn when the room is built,
      so a newly walked area shows on the wall next time you come in.
- [ ] **Travel** is from the house (the hearth) and the waypoint crystals' list, as before. The waypoint crystals
      do not open the map.
- [ ] **Map drawing** is a tile picture on parchment, not a hand-drawn map; labels near the ford overlap, more so on a
      phone, where the map scrolls. Old saves start with a blank area map: nothing records where you walked before.
- [ ] **No lantern path.** The plan's "a path that is not there by day" is not built; walkable ground that comes
      and goes needs the map check to know about it.
- [ ] **No drawn art**: the standing stone, the lantern in your hand (a small box and a glow) and the map's frame are
      shapes. The lantern also shows on the touch layer as a drawn line icon.
- [ ] **The colour grade** is the whole screen, so the HUD is not affected but everything in view is, including the
      sky. The house's seal shown in the System's morning line is not built.
- [ ] **This test save has no lantern** (it is in Chapter 1); one was added to it by script to test. A real save
      gets it in Chapter 2.
- [ ] **Verified** on the `[::1]` save: an old save loads and gains the new fields; thin wood at 60% with three cold
      spots; the hearth lit from 1 Timber with the lantern and the colour easing back; the lantern raised by key and
      by the phone button, lighting the ford at night; the stone's name read under it; "held" announced, Held land
      30 in the breakdown, the Ward at 38% for 5 s; the map by M, by the Journal button on a phone and from the
      hearth, both views; travel from the house to the camp. Screenshots `screenshots/world2_*`. Map check
      (26 maps), `npx vite build` and `npm run lint:talk` pass. Frame rate not measured.

## World plan, step 3: Deepwood (`WORLD_PLAN.md` §10, 2026-12-16)

- [ ] **Placeholders**: every line of *The Ember Knight's Name* (the rubbing, Hollis's verse, Garrick, the ending);
      Aldo Fenn and the Tey twins; Old Brindle and the Hearthwardens' dog; the watch-fire, tree, Stand and edge lines;
      the shield-and-flame crest. Drew to rewrite.
- [ ] **Canon gaps filled by guess**: her crest is a shield with a flame; the Old Guard Sabre comes from an appraised
      relic, not a gate chest; Calder's song step is sung by Hollis, since Calder is not drawn; Hollis's name is
      "every first son named for her". `story/side_stories.md` should say which of these stand.
- [ ] **Guessed numbers**: Old Brindle 150 HP, ATK 15, DEF 5 at base, level 6 (375 HP); it went down in about six
      seconds of swings on this level-8 test save, so it may be too soft for a remnant. Quest reward 220 XP, 30
      Power, 150 bond. Deepwood foes levels 2–4.
- [ ] **No drawn art.** The speaking trees are the forest's oaks with glowing canvas letters; the oldest is an oak at
      1.5 size; Old Brindle is the Rift Hound recoloured; the crest, the plaque's lettering and the standing stones
      are shapes and canvas. The new plaque is too small to read at play size.
- [ ] **The rank gate** is a System line at the edge, not a drawn chalk line or a warden. Travel to the Stand's
      waypoint skips it, but only someone who has been there can have that waypoint.
- [ ] **Canon says it ends in Chapter 3**; the game lets it end as soon as its steps are done, since Chapter 3 is not
      built. Gating the last step on Chapter 3 is a one-line `ready` test in `sq_knight` if wanted.
- [ ] **Wren's brother (§3) is not in the Deepwood.** Canon finds him in the capital in Ch 4 (audit item 29).
- [ ] **Hollis's ending** is played wherever you talk to him; the narration walks you both to the statue. His
      portrait smiles throughout.
- [ ] **Whispers** are floating text over the tree, the same layer as the townsfolk's barks; they do not show while
      a scene is on screen.
- [ ] **Verified** on the `[::1]` save: the road west, the F-rank edge and the E-rank way through; both flights climbed;
      the quest from the heart event, and from load on a save that saw it; the Library rubbing; the oldest tree; both
      lantern trees at night; the watch-fire cleared and lit from 1 Timber; held (Held land 60); Old Brindle's banner,
      fight, ending and record; Hollis's verse; the sabre at the appraiser; Garrick; the next-day ending and the
      statue's new lines; the map's Deepwood view; the phone at 874 × 402 with `?touch=1`. Screenshots
      `screenshots/world3_*`. Map check (27 maps), `npx vite build` and `npm run lint:talk` pass. Frame rate not
      measured.

## World plan, step 4a: presence (`WORLD_PLAN.md` §10, 2026-12-16)

- [ ] **Homes are guesses**: who lives where, out-of-door hours and bedtimes are mine (WORLD_PLAN.md "Step 4a as
      built"). Canon gives none. `story/townsfolk.md` should say where each person lives.
- [ ] **Work spots stay outdoors.** Mira's desk, Lisle's desk and Percy's spot are out in front of the Bureau because
      Chapter 2's story and an exchange are staged there; walking into the Bureau does not find Mira. Only the
      tavern, the Library and (since 4e, Linnet) the Appraisal Office hold people.
- [ ] **Shops, halls and the inn are lit all night**, as before. Only homes go dark (`PRIVATE` in
      `systems/whereabouts.js`), when nobody is in and awake there.
- [ ] **Through the gate.** Someone whose home is behind a shut district walks into the gate and vanishes there;
      there is no little door drawn for it.
- [ ] **Rain**: those sheltering have no complaining lines (only the unnamed's rain remark, 4c), no running
      animation (they walk faster), and those who never vanished in the rain (Mira, Garrick, Lio, Tobin) still
      stand out in it.
- [ ] **Smoke** is a pale wisp of tilted planes; it is subtle by day and nearly invisible at night, and the chimneys
      sit at the back of the roofs, so from in front of a building it is above the frame. `THREE.Sprite` with a
      canvas texture did not draw in this pipeline (a plain sprite did); the cause was not found.
- [ ] **This test save**: the Leisure District was opened by script to watch Hollis go into the tavern, then shut
      again; its calendar has moved on to Autumn.
- [ ] **Verified** on the `[::1]` save: everyone walks home at ten and goes in (Wren and Hollis through the
      Residential gate); windows go dark at each bedtime; everyone comes out of their own door at six; rain sends
      Wren and Hollis under the Bureau's awning and Pell under the forge's; Hollis walks to the tavern at two on a
      Hearth-day, is at his corner table inside, and walks out of its door at ten; the forge and tavern chimneys
      smoke; the phone at 874 × 402 with `?touch=1`. Screenshots `screenshots/world4a_*`. Map check (27 maps),
      `npx vite build` and `npm run lint:talk` pass. Frame rate not measured.

## World plan, step 4b: small life (`WORLD_PLAN.md` §10, 2026-12-16)

- [ ] **Art made 2026-12-16** in the usual ChatGPT chat: twelve pose grids (`art-src/townsfolk/*_grid.png`, prompts in
      `art-src/townsfolk/PROMPTS.md`) and one animal sheet (`art-src/animals.png`). A few drift from the prompts: the
      boy's tunic is grey, not blue; the farmwife's dress is olive; the market woman's basket changes arms in the side
      view when mirrored.
- [ ] **Everything about them is a guess**: homes, days, hours and every line in `src/data/townsfolk.js`. The lines
      mention Lio, Wren, Hale, Odessa, Tobin and Garrick in passing; none speaks of Bram.
- [ ] **Recolours are rough.** The second farmer's hat picks up some of the blue in its shadows, and a few brown
      flecks stay in the second farmwife's dress. Only three recolours made; the tool can make more.
- [ ] **The arch wardens replace two painted wardens** at the Gate Quarter arch. They stand there day and night and
      in the rain. The painted warden inside the Gate Chamber and the tavern's regulars are still pictures (the
      bard and the barkeep went in 4e).
- [ ] **Going home off the map**: people who live off the map vanish at the west road's spot or at their district's
      gate, even when that district is open. Nobody is ever seen beyond.
- [ ] **Talk prompt and their line**: the line is lifted above the Talk prompt when you stand at them; at the edge
      of range the two can still touch.
- [ ] **Animals**: sizes are mine; hens peck only by turns of a sine, not by choice; the duck cannot leave the water and
      goes round a fixed ring; butterflies pass through anything; crows and pigeons do not fly, they hurry off.
      Animals are not saved, so they are back where they were on every map change.
- [ ] **Sounds were not listened to.** All nine play without error; their loudness and whether the hourly bell is
      too much are untested by ear.
- [ ] **Not built**: the Whitlocks' chickens (the hens stand by the pond), Goldie's dogs, Soot on a sill.
- [ ] **Verified** on the `[::1]` save: the townsfolk are out on their days at their spots; the farm folk walk to the
      west road at five and go; the old couple walk through the Residential gate at six; the arch wardens stand
      their posts; talking to the old man and the old woman gives a line over their head, never the dialogue box;
      the boy tags along; sparrows fly off when approached (town and wood); the duck is on the pond and the hens
      by it; the phone at 874 × 402 with `?touch=1`. Screenshots `screenshots/world4b_*`. Map check (27 maps),
      `npx vite build` and `npm run lint:talk` pass. Frame rate not measured (24 animals and 16 more people in town).

## World plan, step 4c: noticed (`WORLD_PLAN.md` §10, 2026-12-16)

- [ ] **Every line is mine**: 80 cast remarks in `src/data/talk/_remarks.js` (42 from 4c, 38 from 4e's people), the
      unnamed's remarks, tremor lines, cheers, calls and the soup notes in `src/data/townsfolk.js`.
- [ ] **No full-body wave pose.** NPCs bounce while a yellow hand waves above them. Edit the five hand poses
      in `art-src/folk/wave.aseprite` and export a horizontal strip to `public/sprites/wave.png`.
- [ ] **A wave can come from someone in a conversation exchange's way**: it only skips people talking, chatting,
      in a scene or walking somewhere.
- [ ] **Stepping aside** looks at where you are heading, not at the lane: anyone stood in your way steps aside, in the
      open plaza too. It does not happen for the posted wardens.
- [ ] **Tremors** are only in town and only while `q_tremor` or `q_rift` is active; the hour is fixed by the day. There
      are none after the rift is closed.
- [ ] **The trial crowd** walks to the ring's watching spot; the four are the unnamed nearest it when the trial
      starts. Not tested with a real trial: the Combat District is shut on the test save, so they were seen setting
      off but not arriving.
- [ ] **The soup** is a Turnip Stew from the shop list, not its own item, and comes the morning after any fall that
      was not inside a gate, however many times you fall.
- [ ] **Remarks are once a day each** and win over ordinary barks three times in four.
- [ ] **Verified** on the `[::1]` save: Garrick (7 hearts) waves and calls "Morning, Soren!"; with HP at a fifth, Tobin,
      Mira and Garrick give their hurt remarks and the old woman hers; a tremor turns everyone north-west with
      "Did you feel that?"; a fall gives the stew with Garrick's note the next morning (taken back out of the bag
      after); a farmwife steps aside so you never come within 1.2 tiles; a head turns as you pass; the old save got
      `notice` with the weapon not new; the phone at 874 × 402 with `?touch=1`. Screenshots `screenshots/world4c_*`.
      Map check, `npx vite build` and `npm run lint:talk` pass.

## World plan, step 4d: the week (`WORLD_PLAN.md` §10, 2026-12-16 and 17)

Poses, work spots, benches:

- [ ] **Working is one frame.** A beat swaps it with standing (Garrick, Calloway, the old man, the boy); everyone
      else holds it still. Tobin's broom does not move.
- [ ] **Thessaly's spell lost most of its glow** to the magenta keying; a few violet sparks are left.
- [ ] **The boy's ball barely shows**; his work pose reads as an arm thrown up.
- [ ] **Benches are found by distance**, not by sight: someone may walk round a stall to reach one. Sitters stand
      half a tile in front of the seat so the bench front does not cut them; a head-turn while sitting shows the side
      sitting frame.
- [ ] **Nobody sits indoors** (the tavern and Library have no benches as props), and the guests at your supper still
      stand at their places.
- [ ] **The posted wardens at the arch** keep standing; only the Residential warden uses the on-guard pose.
- [ ] **Sheets are 10 frames wide now** (13 when loaded). An 8-wide sheet still loads, standing in for sitting and
      working; the heroes' 11-wide sheets load as before.
- [ ] **Verified** on the `[::1]` save: two simulated minutes in the plaza with 19 people out, 13 of them working
      or sitting at some point and no errors; Wren and Pell side by side on a bench; the old woman on a bench; Garrick's
      hammer strikes ring with the frame; the phone at 874 × 402 with `?touch=1`. Screenshots `screenshots/world4d_*`.
      Map check, `npx vite build` and `npm run lint:talk` pass.

Meetings, visitors, company:
- [ ] **Every line is mine**: `src/data/outings.js` (visit lines, seven companions' lines).
- [ ] **Meetings are any two at one spot**, not a list of pairs: whoever the routines bring together stands facing each
      other. No pair is scheduled as such; 4e's weeks bring the canon pairs together (the Moon-day book club, the
      porch chess, Rusk's Sun-day bun at the bakery).
- [ ] **Garrick fishes without a rod** (no fishing pose); he stands facing the water. Tobin stands by the cairn rather
      than sitting (the sitting frame is drawn for a bench).
- [ ] **A visitor appears at the wood's east edge** when you are already there as their hour comes, and walks to their
      place. Visitors stand among the wood's foes; foes do not go for them.
- [ ] **Sable's "talk too long"** counts talks per evening (three and she goes); her second line there can be one of
      her gate lines.
- [ ] **A companion follows straight at you**, not along a route; in the thick of the wood they can snag on a tree and
      catch up when you are fourteen tiles off. They stop about a tile and a half from you.
- [ ] **Company and talking**: while walking with you they keep their own talk menu, with "That's all for today".
      Asking happens wherever they are; the Companion Lodge (leave word, two at once) was not built in 4f.
- [ ] **Verified** on the `[::1]` save: Garrick (7 hearts) said yes, followed through the town and into the wood,
      spoke on arriving, at the camp and at the ford; sent home with "Good walk. Same again sometime."; Hollis at the
      camp on Ember-day with his crate, 5 Timber bought for 30 gold; Garrick at the ford on Hearth-day facing the water;
      Tobin at the cairn on Star-day; Wren on the road the day after a tremor; Sable at the Hollow at dusk, gone on
      the third talk; Garrick, Tobin and Wren facing each other at the Sun-day market during an exchange; the menu on
      the phone at 874 × 402 with `?touch=1`. Screenshots `screenshots/world4d_*`. Map check, `npx vite build` and
      `npm run lint:talk` pass. The test save's date moved on (now Sun-day, Autumn 25).

## World plan, step 4e art batch (2026-12-17)
- [ ] **Every look is mine** (the canon gives none): Linnet, Goldie, Calder, Nell, Rusk, Agathe, Maddy, Bastian, Jory,
      Marten, Sully, Hale, Odessa and the four Whitlocks, in `art-src/folk/PROMPTS.md`.
- [ ] **New sheets come in one 6 x 3 grid** (`tools/process_sheet.py --posed`): standing, three walking, sitting,
      working, so they are 10 columns from the start like the posed cast.

## World plan, step 4e: more people and their lives (`WORLD_PLAN.md` §10, 2026-12-17)
- [ ] **Every word is a placeholder**: the seventeen talk files, 18 exchanges, 12 scenes, 11 favours, 10 letters.
- [ ] **Nobody stands behind the bar or sits at the desk**: the shelves and the chair are in the same picture, so a
      person between them and the counter can't be drawn right. Rusk and Linnet stand at the ends instead.
- [ ] **Before three the bar has a slate and an honesty jar** (my placeholder; the shop still opens, the rumour waits
      for Rusk). On a save where the Leisure Quarter is shut, the slate is all there is.
- [ ] **Goldie's dogs and cats** are spoken of but not shown; animals for the shelter wait for art.
- [ ] **The Whitlocks come by the west road**, as the East Road (step 5) is not built; move their `{edge}` then.
- [ ] **Odessa teaches out of doors** by the plaza: there is no school building.
- [ ] **Residential meetings fall back**: Goldie's shelter and the Soakers' bath-house tea want the Residential Row
      open; until then they meet at the pond or the plaza.
- [ ] **Calder has no heart events** (his 3, 5 and 7 are still slots locked as `step 4g`) and no supper lines (the
      stand-ins). Linnet's and Goldie's heart events and supper lines came with step 4g (`src/data/talk/hearts/`).
- [ ] **Seek-out numbers are mine**: 60% a day, 8:00–21:30, 16 tiles, a call every 22 s, two hours' wait.
- [ ] **Scene numbers are mine**: 30% for the first, 20% less for each more, two a day, retry every 40 s.
- [ ] **Favours have no time limit** and nobody minds if you never do them; a favour not done stays offerable.
- [ ] **The scene check is by hand**: `talk_lint` does not yet check that a scene's cast are at its spot together.

## World plan, step 4f: a team (`WORLD_PLAN.md` §10, 2026-12-17)
- [ ] **Every number, move, line and name is mine**: `src/data/team.js`, the two talk files, the company lines in
      `data/outings.js`, Rhea's meeting (`RHEA_MEET`). The four invented names on the roll were cut by the trim (2026-12-17).
- [ ] **Not built**: drill (needs the Academy), the breakthrough, gear for companions, a second companion at once
      (the Companion Lodge), the Gate Board naming rivals.
- [ ] **Bosses never turn on her** (`cfg.boss` keeps the player as target); the rift guardian is not a boss and does.
- [ ] **Only Jessamy and Rhea fight.** Percy, Hollis and the rest on the roll would need attack frames.
- [ ] **She fights on the forest, Deepwood and gate maps by following you**, not by any party system; on indoor maps
      she does not come.
- [ ] **The `meal` line is written but not said**: supper has no hook for it yet. Supper feeding her (`fed`) was
      checked in the code only, not played; the tired rule was played.
- [ ] **Rhea's rift copy**: until the flag she is a separate entity at the rift (`Team.meetRhea`); her closing words
      set `rhea_rift`, then her routine self takes the same spot. Leaving before her words: the flag is set on the
      next visit to the Deepwood.
- [ ] **The Deepwood now counts its rift**: held needs the rift closed as well (it had `rift: false`).
- [ ] **Wide poses are cut to the 80-px frame** round the head, so the tip of a long weapon in a sweep is trimmed.
- [ ] **A thin spot in tests**: the pane was hidden, so the Rhea fight was played by stepping the game loop by hand.

## Audit fixes (`AUDIT_2026-12-17.md`, 2026-12-17)
Checks: maps (27 pass), talk lint and build pass; played on the `[::1]` save (Hollow before and after the reveal,
Rhea's health across maps, her fall, the map's Deepwood tab, the old-save notice, map changes with no errors).
- [ ] **No area can be held in Chapter 1, by design now.** The name trees need Bram's lantern (Ch 2). Without it the
      bark says another light is needed (`barkDark` in `data/land.js`). Drew to say if Ch 1 should allow holding.
- [ ] **Old saves that held the Deepwood** get one notice that a rift opened there (`deepRiftNews`); they still drop
      to kept until it is closed. Nothing is given back.
- [ ] **Bram before the reveal**: the Hollow's stone ask, its two lines that name him, Tobin's cairn visit and the
      companions' Hollow lines (`hollowBram`) wait for `bram_known`. The neutral lines before it are placeholders.
      Mira no longer says she knew him.
- [ ] **The Leisure District opens with the wagon** (`q2_coach`, flag `leisure_by_coach`) if the town has not built
      it, so Lisle's order shuts a tavern that was running. After Ch 3 it stays open at no cost. Not played through.
- [ ] **Chapter 2 lines added** (placeholders): Jessamy (3), Agathe (3), Maddy (2), Hale (2), Rusk (2), Calder (1),
      gated on Ch 2 flags. Jessamy's keys are only a line; nothing is handed over. The other townsfolk files still
      say nothing about Chapter 2.
- [ ] **Lines brought to canon**: the cough waits for Winter; Tobin only suspects Marten's chess; Calder guesses the
      fountain verse (nobody knows it); Linnet's sisters went for water; Calloway says F; Percy's 7-heart event waits
      for the cold; kill reactions name the Crimson Rift, not hounds; Jessamy's father line waits for 5 hearts.
- [ ] **Companions**: health carries between maps through the day; a fall rests her at home (not on her visit) and
      asking her says she is mending; the rift fight does not tire Rhea; she catches up if she starts far off; she
      sits out ring trials; Rhea is on the roll once met; her Sun and Gale routines wait for the Market and the wagon.
- [ ] **Not fixed**: foes still pick the companion as a target only by distance; Academy supper lines can play
      before the Academy opens; Calder's bed hour past midnight; Rhea vanishes in place at the edge of town and the
      Deepwood (no door); `home_0` counts as outdoors; a scene set on a rainy day loses that day and its catch-up; per-frame allocations
      in `pickTarget` and `updateHouses`.
- [ ] **Deepwood keeps left commented out** (`maps.js`, the oldest tree's line). Turning them on reshuffles the trees
      and leaves 76 tiles unreachable; the map check passes as it is.
- [ ] **Canon contradictions are untouched** (audit items 16–25): Drew to choose. In-game lines that follow one side
      (Thessaly's years with Bram, Marten and the fountain, the "winter" Bram left) wait on that choice.


## World plan, step 4g: love interests (`WORLD_PLAN.md` §10, 2026-12-17)
Checks: maps (27 pass), talk lint and build pass. Played on the `[::1]` save: Mira's turn, her 7 then her vow, her
keepsake, moving in at the Timber House, breakfast with her at the table; Odessa's turn and Hale's last poem; Nell
spoken for; walking out with Jessamy (her place at the arch); supper for two; Quiet Day kept with Linnet; Rhea's kin
vow; Sable's vow past her locked 5 and 7; an old save; the Bonds tab on desktop and at 874×402.
- [ ] **Every line is a placeholder**: 707 romance lines and 721 heart-event lines, written by five helpers, checked
      by the lint and read in part. Only the scenes listed above were played.
- [ ] **Numbers are mine**: bond points for a place seen together (25), a fair kept (60), a keepsake (40); Hearth
      Power for a vow (25 love, 15 kin); the Hearth Ward +5% and +0.5 s once she lives with you; moving in from the
      Timber House (house level 2); she stays an hour longer in the mornings (capped at 9) for breakfast; walking-out
      hours for Linnet, Goldie, Odessa, Nell, Maddy and Calloway (`COMPANY` in `data/outings.js`); gift tastes for
      Nell, Maddy, Odessa and Calloway (the canon gives none).
- [ ] **The turn** is its own scene after her 5-heart event for Mira, Lio, Sable, Linnet, Goldie, Jessamy and Rhea, and
      is the 5-heart event itself for Odessa, Nell, Maddy and Calloway. "I don't know yet" is allowed; the vow waits
      until the answer is "more" or "family". The answer can be changed from the talk menu ("About us…") until the vow.
- [ ] **The road does not wait for later chapters** (Drew, 2026-12-17): a 5 or 7 locked to a chapter is passed over to
      reach the vow, and plays when its chapter comes, after the vow. A slot that waits only on the hour does not count.
      Still locked: Lio 7, Sable 5 and 7, Goldie 7, Nell 7, Maddy 7 (Ch 5), Rhea 7 after Ch 5, Jessamy 7 after Ch 3.
- [ ] **Sable's vow does not say her name** (Elin is a Ch 8 reveal). The canon vow could be a Ch 8 variant.
- [ ] **One romantic Hearthbond.** Once sworn, nobody else is offered "something more", and their 10 is the kin vow.
      There is no way to end a Hearthbond. Kin vows exist only for the eleven women; everyone else's 10 is still
      locked as `hearthbond`, Calder's 3, 5 and 7 are still locked as `step 4g` (he is out of 4g's scope).
- [ ] **Forks**: `fork_odessa` stops Hale's poem beat, his poem small talk, the fountain poem scene and the "A Sealed
      Report" favour, and his last poem plays. If you later change your answer to family, the fork stays. `fork_nell`
      is set by "more" before Autumn 8 of Year 1; from that morning `nell_spoken` is set otherwise (Rusk asked with a
      pie; nothing shows the proposal itself). `townsfolk.md` puts the proposal in Arc II; `love_interests.md` and
      Drew's ruling use Autumn 8 of Year 1. Prue's fork comes with her in Ch 3. The Soakers' bet is left unsettled
      in the `nell_spoken` case. Not played: choosing "more" with Nell before the date.
- [ ] **Courting**: places play once each while she walks with you and no foe is near (town, the Near Wood and the
      Deepwood only, where a friend can walk). Supper for two replaces the private scene for the first two suppers
      after "more". A fair can be asked in the week before it, one person per fair. The keepsake comes at 8 hearts.
      Her birthday is a talk-file beat, not a courting event. "The morning after a hard fight" is not built.
- [ ] **Keepsakes from courting are not drawn**: no art exists, so they are only in the look-at of their spot
      (mantel, wall or sill). Drawing them needs an art batch (ask Drew).
- [ ] **Moving in**: she sleeps at yours (`Where.home`), comes and goes by your gate, and sits at your table when she is
      home and awake; she does not walk about indoors and has no bed of her own drawn. The house has no "two of
      everything". She keeps her week, but supper is still asked for like anyone's.
- [ ] **Odessa, Nell, Maddy and Calloway became bondable**: moved from `VILLAGERS` to `NPCS` (as Wren, Hollis and Pell
      were). Their bonds start at 0 on an old save; met if you had talked to them. Hale's poem lines and scene are now
      gated.
- [ ] **New writing departures** (helpers' notes): Jessamy's 7 has her hand over the Festival Grounds keys at dawn
      (no item); Goldie's 10 promises a dog that waits at the shelter (no pet is given); Linnet's sisters are unnamed;
      Odessa's lesson is through the roofless schoolroom's window; Nell's walks add Tobin's store and the ford. The
      existing `linnet_hazel` beat still gives Hazel's age (audit 18), and Rhea's `rhea_greet_low_1` shows forgetting
      at 0 hearts.
- [ ] **Lint notes**: the new women bring nothing to their first supper (`keepsakes.js` warns), and there are no
      supper pair scenes for them (stand-ins play).

## The town re-laid so buildings hide no street (`WORLD_PLAN.md` §9 rule 6, 2026-12-17)

Drew's report: the Fen Apothecary's roof hid the west road and the people on it. The map check now fails any
street, stair, door step or routine spot hidden behind a building from the camera (`shadowOf` in `maps.js`), and
the town was moved until it passes.

- [ ] **What moved**: the Fen Apothecary from the south side of the west road down to the pond's north shore,
      facing a new pond walk, with a fenced herb garden behind it and a lane down its east side (the gardens path
      now starts from the walk). The Market District two rows north (street, shops, stalls, cart, benches, lamps).
      The Enchanter's Tower a tile west. Pell's house three rows north, its ridge turned to run along the avenue,
      with a fence between its yard and the avenue past the Market gate. Mira's house a row shallower and its front
      two rows north, with a fence between its yard and the lane past the Gate Quarter gate. Tobin's roof turned to
      run along the street (its gable end hid Mira's door). The High Assessor's roadblock notice to the road's edge.
      The "West: Whisperwood" sign to the north side of the road, a lamp, a stump and a cold spot off the
      apothecary's new ground.
- [ ] **Looks changed**: Tobin's, Pell's house and Mira's house lost the gable end they showed the camera. Every
      roof whose ridge runs along the street now has dormers (one per 4.5 tiles of width, with a window that lights
      with the building's others) and a board along its front eave, so seen face on it is no longer one plain slab.
      The dormer count and sizes are mine; `dormers: 0` on a building turns them off.
- [ ] **Roof textures are drawn now** (2026-12-18): teal glazed tiles, red terracotta, blue-grey slates and mossy
      wooden shingles, each 8 rows of tiles over 2.5 units at the other drawn textures' density
      (`art-src/tex_roof_*.png`, `public/textures/roof_*.png`). They were made in a new ChatGPT chat with the
      cobble, stone and plaza textures attached for style, not in the style thread, which had someone's unsent
      draft in its message box. The moss roof is now grey-brown wood with moss on it, less green than the old one.
      The tile size and the four materials are my picks; `--units` in `process_texture.py` changes the size.
- [ ] **Roofs at night**: the moon is a strong blue light, and blue light on a green or red roof came out nearly
      black. Building roofs now carry a faint sheen in their own colour after dark, stronger toward the ridge
      (`ROOF_SHEEN` 0.5 in `buildings.js`, set with the windows in `World.setNight`). The strength is my guess.
      Keepsakes that borrow a roof texture indoors use their own material and don't glow.
- [ ] **Two district gates moved up their lanes**: the Market gate from row 8 to row 3 and the Gate Quarter gate
      from row 8 to row 2, each level with the back of the house beside it (Pell's, Mira's), so the house is part of
      the district's wall and its front yard opens onto the lane outside the gate. Their arrival spots moved with
      them. The forge's back yard and Tobin's back yard are fenced off (shut).
- [ ] **Ground in a building's shadow is now planted out** (`MapBuilder.hedge`), and the map check fails on any left
      open: behind the Market shops and in the gap between the tailor's and the Auction House, beside the Market
      street's west end, between the Market street and the Artisan roofs (a flowering hedge belt), behind the
      Bureau, behind the Academy, the rows behind the Inn and the Bathhouse (the wagon yard is two rows shallower),
      either side of the south road behind the Tavern and the Theatre, and a nook inside the Gardens gate.
- [ ] **Saves made on ground that is solid now** (inside a moved building) load on the nearest open tile
      (`Game.loadMap`).
- [ ] **The rule's numbers are mine**: a person counts as seen from the waist up (`BODY_H` 1.0), and the camera's
      slope is the trees' `OCCLUDE_K` (1.35), a little stricter than the camera itself near the middle of the screen.

## Diagonal movement (2026-12-17)
- [ ] **Still four drawn facings** for the Ranger, Firebrand, Duelist and Dreamer. A diagonal walk shows the side, front
      or back pose while the body moves at 45 degrees, so it reads a little like a crab-walk. The facing no longer
      flips. The Wanderer and the Sentinel have three-quarter rows (below).
- [ ] **A diagonal on the keys looks shallower than 45 degrees on screen** (about 33, from the camera's 40-degree
      tilt). Left as it is: world diagonals follow the maps' staircase diagonals.
- [ ] **Letting go of a diagonal**: keys that come up more than 0.08 s apart count as a deliberate turn. A 2-frame gap
      still bends the stop by about 2 screen pixels and a 4-frame gap by about 5 (estimated at the default zoom).
- [ ] **`world.move` now steps the larger axis first** for everyone (NPCs, the team, foes as well as the player). An even
      diagonal still goes x first. All 27 maps pass the map check. The player was tried in the pane and the townsfolk
      in the 2026-12-18 spacing runs (below); the team and foes were not tried.
- [ ] **The phone stick was driven with made-up pointer events** in the pane, not on the iPhone.

## Hero three-quarter rows (`art-src/heroes/PROMPTS.md`, 2026-12-17)
- [ ] **Only the Wanderer and the Sentinel have the rows** (`art-src/heroes/hero_diag.png` and `hero_frost_diag.png`,
      one ChatGPT grid each, folded in as asked). The other four heroes still walk diagonals on the straight rows
      until their grids are made from the prompts. The Wanderer's four diagonals, letting go, a reversal and a wall
      slide were checked with keys in the pane; the hold band for the phone stick was checked by sweeping the angle in
      code, not on the iPhone.
- [ ] **Drawn facing left, not right** as first asked: it keeps sword, braid and scarf on the same side as the side row,
      so they jump sides at 2 of the 8 turns (down/down-right, up/up-right) instead of 6. `--diag-right` takes a grid
      facing right.
- [ ] **The right-hand diagonals are mirrors**, like the right row: sword hip, braid, scarf and ribbons swap sides there.
- [ ] **No three-quarter attack poses.** A swing from a diagonal plays on the straight row the hero already faces, then
      the hero is back on the diagonal.
- [ ] **Turning right round on a diagonal** shows the front three-quarter pose for 0.08 s (as left and right show the front).
- [ ] **Each frame stands on its lowest pixel** in a `--diag-into` fold, as in the other rows, so the Sentinel's
      three-quarter stride may bob a little more than the straight ones. The Wanderer's three-quarter walk comes from
      his eight-frame grids instead (below).

## Eight-frame walk, first try (2026-12-17)
- [ ] **Hero sheets with an eight-frame walk are 19 columns wide** (1520 px; only the Wanderer's, all eight rows);
      loaded, 21 (the walk sits after sitting and working). The player and people now take their column count from
      the sheet, so a person drawn from a hero's sheet works too.
- [ ] **Back to a four-frame walk (2026-12-17), JRPG fashion.** Drew found the eight-frame walks wrong in play and
      asked for four frames like Octopath with JRPG frame movement. The game now plays a step, passing, the other
      step, passing, each held about 150 ms at walking speed (STRIDE 0.68; it was 8 frames a second), with no smooth
      float: the body rises a pixel on the passing frames only. The Wanderer's four come from frames 1, 3, 5 and 7 of
      the eight-frame art (the old walk1 and walk3 showed the same leg forward, a limp); the in-between frames stay in
      the sheet, unused. The fold-in now gives both steps one head height and the passing frames a pixel more.
      Still to judge in play: stopping drops the head 2-3 px onto the standing frame in the front and diagonal views
      (the steps reach down the picture, so they stand taller than the standing frame); the passing frames' feet hover
      1-4 px above the ground line there.
- [ ] **Why the eight-frame walk read wrong** (for a future attempt): he moves about 3 body heights a second, a
      running speed; a walking pose at that speed slides its feet (the planted foot drifted 11 px a frame) and its
      head bobbed twice per step. A smooth walk at this speed needs a run cycle, or slower movement.
- [ ] **Other heroes have no eight-frame art**: their four are the sheet's three walk frames and the standing one,
      lifted a pixel in code on the passing frames (`player.js` `animate`).
- [ ] **The diagonal batch is on hold**: Sentinel folded in, Ranger's grid generated in the thread but not downloaded,
      Firebrand, Duelist and Dreamer not started.

## Townsfolk proportions (2026-12-18)

- [ ] **Head size.** The first redraws (`art-src/folk/PROMPTS.md`, three sections from "Rusk and Hale redrawn")
      asked for a head "about one third" of the height and overshot. Rusk, Tobin, Maddy, Odessa, Sunny and Nell were
      then redrawn to the hero's proportions (head about 28% of height; last section there). Hale and Bastian are
      close to the hero. Still bigger-headed and wider than the hero, not flagged by Drew: Sully, Marten, and the
      farmer and farmwife townsfolk (and their recoloured twins). Still smaller-headed than the cast: Abe, Jory and
      Linnet from step 4e, Jessamy and Rhea from step 4f. The other step 4b townsfolk have not been compared. Tilly,
      Kit and the girl are children, drawn bigger-headed on purpose.
- [ ] **Colours that drifted in the redraws.** Hale's tabard is dark grey-brown rather than black; Kit's dungarees
      are grey-brown rather than blue; the girl's hair is mid-brown rather than dark brown. Portraits were not
      redrawn, so the sheets and portraits differ there.

## Townsfolk spacing and stuck walkers (2026-12-18)

People no longer stand inside each other or blink across the ground. Code: `src/world/room.js` (where a body fits),
`NPC.keepApart` / `unstick` / `viaGate` in `src/entities/npc.js`, the step-aside in `systems/notice.js`.

- [ ] **Spacing**: centres keep 0.72 apart side by side and 0.46 front to back (an ellipse, since people at one depth
      draw over each other); 0.55 from you. Anyone planted (talking, sitting, working, a warden, sheltering, in a
      scene, at your table) is never pushed. A walker bears off round someone ahead, keeping right head-on. Held up
      near where they are going, they stop there; held up on the way, they squeeze past (after 1.2 s if the other will
      not move or they are heading for a door, 4 s otherwise), so passing in a doorway or a stall lane still overlaps
      for about a second. `SLOTS` has eight places round a spot; a ninth person there (`fountain_side` fills up in the
      evening) shares the last place and is pushed apart from there, so such people settle touching at the edge of
      their room.
- [ ] **Stuck walkers** (replaces step 4a's "step past after three tries"): they never jump while on screen. Off
      screen, and going somewhere also off screen, they jump as before. On screen they stop (from a wander, a bench, or
      within 0.9 of the goal) or stand 2–4 s and try again. Someone who truly cannot get somewhere stands and retries
      for as long as you watch.
- [ ] **Shut district gates**: someone behind one (Rhea and Jessamy, with the Residential District shut on the test
      save) now walks to the gate, is out of sight 0.8 s and walks on from the far side. Before, they walked into it
      and blinked about 30 tiles to the plaza. No gate opening is drawn.
- [ ] **Wander targets, bench seats, spots, doors, awnings and step-aside** now need room for the whole body (not just
      an open tile) and, for wanders and step-aside, a clear straight walk. Spots against a wall move to the nearest
      place a body fits.
- [ ] **Rain**: the awning sides were picked by counting heads, so someone who moved on to a new door could take the
      side already taken and two stood in one place. Sides are now picked by who stands there.
- [ ] **Cost**: spacing is about 0.06 ms a frame for 36 people. A gate search that finds no way costs about 12 ms; each
      person remembers a miss for 20 s.
- [ ] **Measured** on the `[::1]` save, five sped-up town days, 7:00–23:00, sun, rain and cloud (one day in each set
      gave no data), the old code against this: jumps on screen 18 → 0; overlapping pairs 212 → 8; overlap time about
      2,050 s → 27 s (what is left is brief passing). People still sit (17 vs 16), work (24 vs 25) and walk as much
      (22% of the time). Walkers go round you, never closer than about 0.5. Talking still holds the person still.
      Map check and `npm run build` pass. Rechecked after merging the re-laid town: no jumps on screen in five more
      days. Not tested: the phone layout, fights with a companion, staged scenes.

## Offline play (2026-12-18)

The built game keeps a copy of itself on the device (`src/sw.js` → `dist/sw.js`, `src/systems/offline.js`,
`ui/offlineui.js`); fonts ship in the bundle (`@fontsource`, Latin only). Live on the hosted game since 2026-12-18 (build `19e1162efae0`).

- [ ] **Not tested on the iPhone or in Safari.** Checked in the pane's Chromium only, against `server/server.mjs`:
      first download (362 files, 39 MB), boot and a new game with the server stopped, voice clips by byte range,
      an update (one changed file downloaded, reload from the title note and from the System tab), `?offline=0`.
- [ ] **iPhone: the Home Screen icon keeps its own storage**, apart from Safari's. It has to be opened once with a
      connection before it plays offline, and a game only ever opened in a Safari tab can have its copy cleared
      after about a week unused.
- [ ] **The first visit downloads everything**, voice included (8 MB), whatever the connection. No "wifi only", no
      lazy voice.
- [ ] **A new build takes over by itself on the title menu** (2026-12-23): once its changed files are downloaded,
      the title reloads into it (once a minute at most, so a stuck update cannot loop). In the creator, the opening,
      the game or while typing a sync code it still waits: a toast plus the System tab, and "New version ready ·
      Reload" when back on the title. A big deploy can take a minute to download before the switch.
- [ ] **Local builds do not register it** on localhost, 127.0.0.1 or [::1] unless the address is opened once with
      `?offline=1` (`?offline=0` removes it). The dev server never has one. `npm run phone` over the LAN address is
      plain http, so the phone gets none there either: offline can only be tried on the phone from the hosted game.
- [ ] **Latin-only fonts**: a character outside Latin (none in the text today) falls back to the system font.
- [ ] `dist/assets` also carries the `.woff` copies the font package references; nothing loads or keeps them.

## Hook step 1: rank on screen (2026-12-18)

`HOOK_PLAN.md` §3, step 1 of its order of work. Code: `src/data/rank.js`, `src/systems/rank.js`,
`src/ui/rankpage.js`. Saved as `save.rankbook`. The stipend's rule is under "Pacing by deeds" below.

- [ ] **"A table" on the E petition is three people at 30 bond points** (two talks, or a talk and a gift). The
      plan said people who vouch; 30 points is my number.
- [ ] **Chapter 1's hearing waits for the petition.** A player who closes the rift with no roof, no cooked meal
      or harvest, or fewer than three vouches cannot rank up until those are filled. The tracker and the Journal
      say which. The blank-petition path was checked by setting a save into that state, not by play.
- [ ] **The C petition is my own sketch**; nothing is written for B, A or S, and the page says so.
- [ ] **A supper for two guests is counted from now on.** Suppers hosted before this build are not known to have
      had two at once, so an old save has to host one again.
- [ ] **Old saves:** a petition for a rank already held is filed whole and pays nothing. Proofs already met for
      the next rank are filed on first load, all at once, with their gold and Hearth Power.
- [ ] **The wood is not closed to an F.** A System line the first time, a toast each day after. Nothing else
      happens for going in.
- [ ] **Passing lines are placeholders** (`PASSED` in `data/rank.js`): Abe, Hollis, Lio, Jessamy, Hale, Percy,
      Rhea. Said once as a bark when they next see you after your letter passes theirs. Not seen in play.
- [ ] **Not tested in play:** the notice at the tree line, a bark from someone passed, the phone beyond the Rank
      tab fitting (874x402).

## Hook step 2: Chapter 1 rebuilt (2026-12-18)

`HOOK_PLAN.md` §4. Code: `src/systems/story1.js`, words in `src/data/ch1.js`, quests in `src/data/story.js`.
Played through on the test save from a new game to Rank E, twice (the second time after the pacing change), with
the Warden counted as beaten by hand. When each beat opens is under "Pacing by deeds" below.

- [ ] **Every new line is a placeholder**, text only: the arrival, the lines round the assay, Tobin at the ruin,
      Garrick, Lio, the roof-raising, Wren, the morning the report goes out, the hearing, the packet sent east.
- [ ] **The three voiced scenes are untouched** (`assessment`, `tremor_brief`, `rank_up` stay as arrays so
      `tools/build_vo_index.mjs` still finds all 68 clips). The new scenes `ch1_assay`, `ch1_tremor` and
      `ch1_hearing` play them whole with text before and after. The System's third assay line is now said at the
      first fire in the hearth, from the same clip.
- [ ] **Mira's voiced lines before the search still speak of thinning the motes**, then the new text turns it
      into the search for Wren. It reads as her being interrupted; a re-record would make it cleaner.
- [ ] **A save in the middle of the old Chapter 1** has its story quest started again in the new shape
      (`Quests.reshape`). Not tried on a real old save.
- [ ] **Hearth Ward now comes from the first fire** (was level 5). An old save with a mended house or level 5
      is given it on load.
- [ ] **Wren's stakes are two signposts** with no art of their own. Finding her is by walking near; nothing is
      tracked. "Before dark" (eight in the evening) pays 60 gold more and changes four lines; nothing is lost
      after dark.
- [ ] **Wren can be talked to as a companion on the way home**, with her everyday lines.
- [ ] **The hearing fills the terrace by moving people's routines** (five new spots by the desk). Kit is not
      there on a day that is not his in town.
- [ ] **Sending gold east** is offered at the letterbox on Gale-days when there is no unread post: 20, 50 or 100
      gold, once a day. Nothing comes back and nothing counts it yet.
- [ ] **"Ash"** is said once, by Mira quoting the regulation. Nobody else uses it.
- [ ] **The starting sword's text changed** (no father; the bible has no family on record). Garrick hands back a
      Honed Shortsword (+3 attack). Four talk lines about the rusty sword no longer fire once it is honed.
- [ ] **Not tested:** dying in the first fight, a reload during it, the after-dark homecoming, the roof-raising
      on the phone, the real Warden fight leading into the hearing.

## Hook step 3: requests and contracts (2026-12-18)

`HOOK_PLAN.md` §6. Code: `src/systems/errands.js`, words and the board's list (`CONTRACTS`) in
`src/data/errands.js`.

- [ ] **The three requests keep their voiced offers and thanks**, which still ask for two moonpetals, five ore
      and three turnips. New text after each offer turns it: Lio picks at dusk while you guard her (two fights,
      then the walk home); the ore is still mined, then you work the bellows with Garrick (a timing bar, four
      marks; any result finishes it, a clean heat gives 20 bond); the turnips are grown, a meal is cooked, and
      Tobin comes to supper. Lio's and Garrick's were played; Tobin's was checked by its events only, not by
      sitting a real supper.
- [ ] **The bellows is the fishing bar** with other words. It has no art, no sound of its own and no Garrick
      animation.
- [ ] **Lio waits at the west gate from six to eleven.** If the day turns before she is home, the request goes
      back to meeting her. Moonpetals no longer have to be in your bag for it.
- [ ] **Contracts replace bounties**, two a column a day. F notices are deliveries to a named person with a
      reason, paid by talking to them (12 bond points); the board cannot be used to hand them in. E and up have
      named foes (a tougher, larger creature placed in the wood when the notice is taken), "before dark" (lost at
      eight) and "no draughts" (lost on any item used). Two notices in a column are never the same verb. D and C
      notices are written but cannot be taken until those ranks can be held.
- [ ] **A named foe is announced when you come upon it** but has no name over its head and no art of its own.
      All sixteen notices are mine. The banner was not seen in play.
- [ ] **One notice a week from the column above is open to anyone** and clearing it is an upset (+6 Hearth
      Power, and the seventh proof on the D petition). At E that notice is a D one, so it can be hard.
- [ ] **"Bring it back alive" and "keep someone standing" are not built.** They need an escort or capture verb.
- [ ] **A save holding one of the three old requests** has it started again in its new shape, and a bounty taken
      the old way cannot be claimed.
- [ ] **Not tested:** the timing bar on the phone, a contract carried past midnight.

## Hook step 4: the rift, embers, grades and falls (2026-12-18)

`HOOK_PLAN.md` §3.4, §5.2, §8. Code: `src/systems/runs.js`, words and numbers in `src/data/runs.js`.

- [ ] **The Crimson Rift's islands are the map as it was**, with a veil across the way on while anything on your
      island lives (three veils, then the stairs). The veil is a line of particles and a push back, with no art.
- [ ] **Embers:** everyone at 30 bond points or more gives one, up to five, the closest first. They light when a
      guardian is at half or you are at two fifths, in any fight with a boss, a gate guardian or a named foe.
      H or a tap calls the next: guard (harm halved 6 s), second wind (a third of HP and RP) or burst. Who gives
      which is my table (`EMBER_OF`). The plan said one heart; 30 points is used so Chapter 1 has them.
- [ ] **Grades:** start at 100, less 7 a blow taken, 5 a draught, 3 an ember, and up to 20 for time over par
      (240 s for the rift, 75 s a room for gates). S 92, A 80, B 66, C 50, D 34, E 18. The numbers are guesses
      and were not tuned by play. Sable's seven lines are placeholders. The best mark is on the Gate Board; the
      D petition's steel proof asks for C or better at the E gate.
- [ ] **The Warden is 820 HP and 21 attack** (was 760 and 17). Not fought for real: the pane runs the game at
      about a fifth speed, so the fight was ended by hand after checking the veils, embers and grade.
- [ ] **Before you step through, the System reads out what you carry**: a meal today, a night under a roof, an
      edge, draughts (anything usable is counted), friends to answer. It changes nothing by itself.
- [ ] **A fall no longer costs gold.** It costs four hours, and brings one line about what beat you (the Warden
      has four, each common creature one), said once each. Lio relays it at home; in the Hospital it is chalked
      on a slate.
- [ ] **The Hearth's help** is a switch in the System tab, off by default: each fall in a place takes a tenth off
      harm there, up to four tenths. It counts falls by place, not by foe, and a win there clears the count.
- [ ] **Not tested:** embers on the phone beyond the tray showing, the help switch in a real fight.

## Hook step 5: the day and the week (2026-12-18)

`HOOK_PLAN.md` §7.1 to §7.3. Code: `src/systems/day.js`, `src/data/day.js`, perks in `src/systems/stats.js`.

- [ ] **The Today card opens every morning after the morning's lines**, once you are registered: the story's
      next step, who is looking for you, your beds, the town's custom, the board, and the next dated things.
      It is a panel to close, not a pinned card. It and the calendar are also buttons in the Journal.
- [ ] **The calendar is a list of the next four weeks**, not a grid: festivals (lapsed ones greyed), birthdays
      of the six people the bible dates, once met, the wagon, assay day and what the story has promised. Pell's
      board in town does not open it; no prop is wired.
- [ ] **Weekday customs on the card are words only** (`WEEKDAY_CUSTOMS`); some name things the town does not
      show yet (Academy drills before Chapter 2).
- [ ] **Skill perks at levels 3 and 6** (19 of them, listed on the Skills tab). The attribute every two levels
      was kept, so skills now give both. Numbers are first guesses; none was felt in play. Checked: the list
      shows and lights by level; the build passes. Not checked one by one in play.
- [ ] **The gathering timing input was not built.** Foraging 3 gives the extra one by chance instead.
- [ ] **Not tested:** a morning with a chapter opening (the card waits for the lines).

## Hook step 6: the forge, the still and money (2026-12-18)

`HOOK_PLAN.md` §5.1, §7.4, §7.5. Code: `src/systems/forge.js`, `src/data/forge.js`; a Forge tab in Garrick's
shop and a Still tab in Lio's.

- [ ] **Blades are forged, not bought or made at the Workbench.** Five steps: rusty, honed (Garrick's test), Iron
      (Garrick at 1 heart), Fangsteel (3 hearts, Rank E, new item), Riftsteel (5 hearts, the Warden's Core). You
      work the bellows; clean marks leave up to +2 attack in the blade, and it can be put through the fire again
      for one Iron Ore. The Iron Sword left Garrick's shelf and the Workbench; his voiced heart scene still
      gives one, which simply moves you up a step.
- [ ] **Tools:** a hatchet and a pick, two steps each, add one or two to what a stump or a rock gives. They are
      numbers in the save with no item, no art and nothing in the hand.
- [ ] **The still:** three tonics learned by making a run with Lio (1, 2 and 4 hearts): Strong Draught, Steadier,
      Night-eye Tonic. Each then sits on her shelf and can be brewed at the Workbench from mendleaf, berries,
      turnips, thornbuds and moonpetals. All three reuse the potion icon. "Healing thin land" is not built.
- [ ] **Hearts gate the steps**, as the plan says. With 15 points a talk, the Iron Sword is about a week away
      for a player who only talks; gifts and requests bring it sooner. Not paced by play.
- [ ] **Story gold was cut by about half** (the hearth 40, faces 80, Wren 80, the rift 300; the three requests
      80, 180, 120). Stipend, contracts and proofs are meant to carry income. Not balanced by a timed run.
- [ ] **Crops:** turnips, mendleaf, berries and moonpetals now go into tonics as well as meals. Prices are as
      they were. No change to what a bed yields beyond the two gardening perks.
- [ ] **No "combat lesson" from Garrick and no new item art.** The plan flagged possible item art; none was made.
- [ ] **Not tested:** reheating, the second tool step, the later tonics, the tabs on the phone.

## Hook step 7: packs and rank on foes (2026-12-18)

`HOOK_PLAN.md` §3.4, §7.1. Code: `src/systems/packs.js`, with hooks in `src/entities/enemy.js`.

- [ ] **Three jobs, on the creatures that exist:** in a pack of three or more, one mote is a Warder (the others
      take half harm while it stands and it is within seven tiles); one hound in a pack is a Flanker (comes
      round the side, 15% faster); one thornling is a Rooter (marks the ground under you as it shoots; standing
      in it halves your speed for 2.6 s). The System explains each the first time it is near.
- [ ] **A role shows only as a faint tint** and, for the Warder, blue sparks. No art, no icon over the head.
- [ ] **Packs are made as a map loads**, from creatures whose spawn points are within five and a half tiles.
      In the wood, roles and ranked variants (one pack in six has a member three levels up, larger, with a
      higher rank letter) start at level 3, so the first fights of Chapter 1 are plain; from level 4, four
      packs in ten have a creature of another kind with them that day. In the Crimson Rift every pack is
      mixed. Gates are left as they were.
- [ ] **Every foe shows a rank letter by its bar**, from its level (F to 2, E to 4, D to 6, C to 8, B to 11, A to
      14, S above). The bar only shows once a foe has been hit, so the letter does too.
- [ ] **An upset** (a foe ranked above you, put down) gives a quarter more XP for each rank and +1 Hearth Power,
      three times a day. Nobody in town talks about it yet.
- [ ] **Area names now carry their licence** ("Licence: Rank E" for the two woods, the rank for a gate).
- [ ] **The wood is harder than it was** from level 3 on. Not balanced by play at real speed.
- [ ] **Not tested:** a Flanker's path round obstacles, the Rooter's mark against a companion, packs in the
      Deepwood, anything on the phone.

## Hook plan as a whole (2026-12-18)

- [ ] **No timed play of a new save has been done.** The plan's success checks (a fight in two minutes,
      something new every ten, a dated thing every morning, knowing what E gave) rest on it. Each step was
      checked by driving the game in the test pane and reading its state, with fights ended by hand where the
      pane was too slow to fight them.
- [ ] **Difficulty and economy numbers across steps 1 to 7 are first guesses** and were set without each other:
      the Warden, pack roles, embers, grades, stipend, contract pay, story gold, forge and still costs.
- [ ] **About 170 new lines of text are placeholders**, in `data/ch1.js`, `errands.js`, `runs.js`, `forge.js`,
      `rank.js` and `day.js`. None is voiced.
- [ ] **A late-game save was loaded and played for a day** with everything in: it loads, sleeps, shows the card,
      walks both woods and clears a gate with a grade.
- [ ] **On the phone (874x402) only these were looked at:** the Rank tab, the Today card, the board and the
      ember tray. Everything else new is unseen there.

## Old Tobin and Jessamy's portrait redrawn (2026-12-18)

- [ ] **Old Tobin's sheet is his third.** The second had a head smaller than the cast's; this one has a face the
      hero's size and stands 96 px, a little shorter than the hero. Its side row was drawn taller than the front
      row and was scaled to match (`tools/even_rows.py`). Prompt in `art-src/folk/PROMPTS.md`.
- [ ] **Jessamy, Rhea, Hale, Abe, Sunny and Calloway's portraits are redrawn in the first cast's style** (large
      eyes, soft face, head large in the frame). Abe (34) and Calloway (44) now look younger than their ages.
      The other portraits were not looked at one by one. Prompts in `art-src/team/PROMPTS.md`.

## Pacing by deeds, the simple stipend, plainer lines (2026-12-18)

`HOOK_PLAN.md` §11. Mostly `src/systems/story1.js`, `rank.js`, `chapters.js` and `src/data/ch1.js`.

- [ ] **A, B and D were built on my picks.** Drew answered only on the stipend. If he wants any of the three
      otherwise, they are small to change: `opens` on the quests, `Story1.urgent`, `CHAPTERS[2].ready`.
- [ ] **No Chapter 1 beat waits for a date.** Both first meetings open after the assay; the roof goes up the
      morning after the stack is ready; the search opens the morning after the roof and both meetings; the rift
      opens when the search ends; the hearing is the morning after the rift is closed and the petition is
      whole. The chapter can be done in four days. Whether four feels rushed is not known; nothing was timed.
- [ ] **The bed refuses during one stretch only** (the search, once you have been told). The inn refuses too.
      Dropping at two in the morning ends it with no reward and no bond; nothing says so beforehand.
- [ ] **The stipend is one rule:** F 100, E 250, D 400, C 600, B 800, A 1000, S 1300, paid on Star-day morning
      in a week with one cleared contract, deliveries included. A week of story with no contract pays nothing,
      which the Rank page and the Today card both say. Proofs pay gold when filed (40, 100 or 200 by petition).
      Sums are a first guess tied to one contract's pay per column.
- [ ] **Gold that was waiting at the counter under the first stipend rule is paid out once** on load, and the
      counter's collect button is gone.
- [ ] **Chapter 2 waits for one E contract or the E gate.** A save from before this that is past day 8 is let
      through. Chapter 2's own beats were converted on 2026-12-19 (the plan's choice E; last section).
- [ ] **"Coach" is "wagon" in all text** and in the documents; code names still say coach. The word was my choice.
- [ ] **New lines were rewritten shorter**: the Chapter 1 text went from 15.1 words a line to 12.0, and from 28%
      of lines over twenty words to 2%. Chapter 2's scenes were done on 2026-12-19 (last section). The 6,000
      lines of everyday talk are untouched but for the five Chapter 2 people.
- [ ] **Not tested:** the inn's refusal, the real Warden fight leading to the next-morning hearing.

## Documents brought up to date (2026-12-19)

Drew asked for the documents to be checked against the hook plan's changes, corrected and pruned.

- [ ] **What changed.** `GAME_DESIGN.md`: Chapter 1's quest list, when Chapter 2 opens, the H key, perks, where
      Hearth Ward comes from, rank by petition with the table of what a rank allows, the stipend, a new section
      on the forge and the still, the Today card, contracts in place of daily bounties, packs, embers, grades,
      falls without a gold loss, the rift's islands, the rule that voiced scenes stay arrays, the code map and
      the plans list. `story/main_story.md` has an "As built" paragraph for Chapter 1 and the corrected rule on
      rank; `story/side_stories.md` and `story/README.md` say what the three requests and the rebuild are now.
      `CHAPTER2_PLAN.md` and `HOOK_PLAN.md` mark the lines later work replaced. "Coach" is "wagon" in the prose
      of every document.
- [ ] **This file was pruned in the hook sections only**: items that a later hook step or the pacing change
      replaced were deleted (the first stipend rule, beats waiting for their mornings, the stand-in proofs, the
      F board as it first was). Older sections were corrected where they named a rule that changed; they were
      not re-read item by item this time.
- [ ] **`GAME_DESIGN.md` describes Chapter 1's new beats in one line each** and does not name who is involved.
      `HOOK_PLAN.md` §4 and §5, the "As built" paragraph in `story/main_story.md` and "Hook step 2" above do.
- [ ] **The older plans were given one-line notes, not rewritten.** `WORLD_PLAN.md`, `HERO_PLAN.md` and
      `HOUSE_PLAN.md` each say in italics where the hook plan overtook them (rank thresholds, Hearth Ward by
      level, the Riftsteel Blade at the Workbench). `WORLD_HANDOFF.md`, `WORLD_BUILD_PROMPT.md`,
      `TALK_SYSTEM.md`, `VOICE_CAST.md` and `AUDIT_2026-12-17.md` were searched for the changed rules and only
      the wagon wording needed changing. They are documents with dates; `GAME_DESIGN.md` is the account of
      the game as it stands.

## Chapter 2 reviewed after the hook plan (2026-12-19)

Drew asked for the review and refining to go on into Chapter 2. Code: `src/systems/chapters.js`, `story2.js`,
`src/data/story.js`, `ch2.js`, and five talk files.

- [ ] **Two things are held back until Chapter 3 exists, and Chapter 3 is not built.** Drew was asked.
  - Rank stops at E from the first morning of Chapter 2 (`Game.rankWaits`). The D and C folders fill and pay, but
    the D and C columns of the board, the D gate and the larger stipend cannot be reached.
  - The Leisure District is shut from the fifth beat: no tavern menu, dice or rumour, and no theatre.
- [ ] **No Chapter 2 beat waits for a date** (`HOOK_PLAN.md` §11, choice E, my pick as A, B and D were). Six
      nights at the least from the chapter's first morning to its end, played by script on the test save. The
      weekly wagon still comes on Gale-days for the post; only the High Assessor's arrival left the calendar.
- [ ] **The story now waits on the ring.** "Lessons Have Begun" needs one trial cleared, and Gaunt, the cold
      and the tower come after it. Before, they came by the day whether or not it was done.
- [ ] **A quest that follows another always starts a later morning** (`Chapters.opensOn`). Before this a reload on
      the day a quest was finished started the next one at once, with its morning scene; that was true of
      Chapter 1's search as well.
- [ ] **The wagon quest is "The High Assessor"** (it was "The Gale-day Wagon"), and Mira no longer names a day.
      Five lines of town talk that looked forward to the arrival now run from the chapter's first morning until
      the wagon is in; three "missed" versions were reworded to make sense after it.
- [ ] **The tracker names the next beat the evening before** (`tease` on each quest): a short line under
      "Tomorrow morning". They say where to look, not what happens.
- [ ] **The cold stops at day six and the readings stop with it** (see "The cold, day by day" above). Before, the
      System gave the same reading every morning for ever. A save already past day six hears one last reading.
- [ ] **Every Chapter 2 scene was rewritten shorter:** 17.3 words a line to 12.5, lines over twenty words from 35%
      to 1%, none over twenty-two. Canon lines are word for word (Bram's last words, the grate, "Cause:
      absence"). Scenes now end on where to go next. New words, mine: Lisle says the rank will not move while
      her fault stands; a note from Calloway on your gate; the System says the lantern holds a message for
      Tobin; Calloway has already asked Garrick when she sends you to him.
- [ ] **The five Chapter 2 people's everyday lines:** the 83 that ran over twenty-two words were cut to fit
      (18.0 words a line to 16.4). Each keeps its fact; a few lost a second joke. Not seen in the game.
- [ ] **The D petition's "A street" is filed by the story** when the Council or Gaunt opens a district for
      nothing, though its text says to pay for one. Left alone: the C petition needs those districts counted.
- [ ] **Thessaly offers her lesson "when somebody stands beside you".** Companions exist since step 4f and the
      lesson does not (`lesson_offered` is set and nothing reads it).
- [ ] **Tested by script on the `[::1]` save**, set back to the chapter's first morning: each quest opening one
      night after the last; nothing opening on the same day or on a reload; the tracker's line; both staged
      scenes; Thessaly with and without the lantern; the readings on cold days three to six and silence after;
      no line running past its box at desktop size. The save was put back (day 151).
- [ ] **Not tested:** the phone layout; a real trial in the ring; a save caught mid-chapter under the old
      spacing (read, not played: nothing that had started is taken away).

## Holes in the loop and the story (2026-12-19)

Drew asked for a check of the gameplay loop and the story for holes. Three read-only reviews (money and growth,
the story's gates, the story as written), each finding then checked in the code. What could strand a save or lose
a one-of-a-kind item was fixed; the rest is listed for Drew.

**Fixed** (`base.js`, `inventory.js`, `game.js`, `chapters.js`, `quests.js`, `story1.js`, `story2.js`,
`interiors.js`, `data/story.js`, `ch1.js`, `ch2.js`, five talk files, `ui/menu.js`, `ui/panels.js`):

- [ ] **A ripe garden bed never emptied.** The line that clears the bed had been swallowed by a comment when the
      Gardening perks went in (uncommitted). Harvest gave crops for ever and the bed could not be replanted.
- [ ] **Chapter 1 could be stranded at the house.** The Home Board built the cottage before the house was signed
      over, or with the stack made before Tobin was spoken to; the roof-raising then never counted and the next
      quest never opened. The board now waits (two new lines of board text), and a save already in that state is
      let through by the house standing.
- [ ] **"The Crimson Rift" could fail to start** if the game was shut during the five lines after the quest before
      it. On load, a finished quest's `next` is now started if it is missing (`Chapters.resume`).
- [ ] **Key items always find room in the bag** (`Inv.add`, type `key`): Bram's Lantern given to a full bag was
      dropped and Chapter 2 could not end. Both bag views show a slot past the thirty-sixth.
- [ ] **The Warden's Core is given at the end of the fight if it was not picked up.** It was a ground pickup in an
      arena that is swapped away half a second after the scene.
- [ ] **The cellar waits for Tobin's word as well as the frame.** With a Timber House built early it opened on
      Chapter 2's first morning, before Mira's news. Tobin has a third version of his scene for a house already
      raised (four new lines, mine).
- [ ] **Chapter 2 cannot end with "What Bram Kept" open.** Thessaly waits for `lantern_returned`; she has a new
      three-line refusal for the lantern in hand and Tobin not told (mine), and her "look under your floor" no
      longer plays while Tobin holds it or after it is back.
- [ ] **The Inn asked for its fee and then refused the bed** on the one night no bed will have you.
- [ ] **The hearing kept its one night** only if the scene after the Warden ran to its end; `riftDay` is now set on
      the next frame if it is missing.
- [ ] **Five people spoke of the audit before Mira had told you.** Their lines now open on `audit_told` (set when
      she does; back-filled for older saves).
- [ ] **Two quest texts told what had not happened yet**: the last step of "Cold Spots", and the journal text of
      "Whispers in the Wood", which now changes once Mira has spoken (`desc` may be a function of the save).
- [ ] **Tested** on the `[::1]` save, by setting its state: a bed harvested once and emptied; a key item added to a
      full bag; the hand-over repair; the hatch shut before Tobin's scene; the four states of the Home Board in
      Chapter 1 and the repair. Build, talk lint (usual warnings) and the map check pass. The save was put back
      (day 151). **Not played:** a new game through the roof-raising; the Warden's fall; Thessaly's new refusal.

**The loop, fixed on Drew's word (2026-12-20):**

- [ ] **One pricing rule closes every trade loop** (`worth`, `shopPrice`, `shopPays` in `data/items.js`). Raw
      produce sells in the bin at its price and costs double in a shop; anything made or milled sells for half its
      shop price, and a thing with a recipe for no more than its parts and a quarter over; a shop pays half of what
      the bin pays. What you grow, catch, gather and find earns what it did. What changed for an honest player:
      shops pay less than they did (a quarter of list for made things), dishes and crafted gear sell for much less
      (a Hearth Pie 46, was 190; Turnip Stew 80, was 160: two turnips and a herb now ship for more raw), and
      buying raw materials costs double. The numbers are mine.
- [ ] **`tools/checks/economy.mjs` proves no round of buying, making, breaking up and selling pays**, for every
      item, recipe, shop, day of the pedlar's stock and discount, and that every seed is worth planting. It runs
      before each build with the map check. If it fails after a price change, the line printed names the loop.
- [ ] **Moonpetal Bulbs are 30 gold (were 60)**: the flower sells for 45, so the seed lost money. Hollis's timber
      is five for 45 (was 30, under what timber sells for); his line says so.
- [ ] **Gaunt pays a fifth over what the bin pays** (was 60% of list, under the bin). His line that he pays better
      than anybody is now true, which is what the Chapter 3 record of sales needs. A change to `CHAPTER2_PLAN.md`
      §11, mine.
- [ ] **The forge ladder remembers its furthest step** (`save.forge.best`), so a blade sold is not forged again and
      the ladder cannot fall back to a step with no recipe; a save that had lost its sword is let on from Garrick's
      test. Your only forged blade cannot be sold, shipped, given or dismantled. Older blades can.
- [ ] **The above-rank notice is one a week**: one is open each day until you clear one, then none until the next
      week (`bounty.openWeek`).
- [ ] **A hunt finished and not claimed is paid as the board is cleared in the morning**, before the stipend is
      worked out. A "before dark" notice shows "Too late today" after its hour.
- [ ] **A full bag loses nothing that was earned.** `Inv.give` sets aside what does not fit (`save.aside`): quest and
      gate rewards, gifts, a dish or tonic just made, salvage, a find from the appraiser, the piece you swap out.
      It comes back when a slot frees, and the Items tab lists it. Gathering, fishing, harvesting and pickups
      check for room first and leave the thing where it is.
- [ ] **A fish delivery hands over the plainest fish first.**
- [ ] **Tested** on the `[::1]` save by setting its state: shop and bin prices on screen; one open notice, none
      after it is cleared, one again the next week; a forgotten hunt paid; a reward into a full bag set aside and
      returned. Build, talk lint, map check and economy check pass. Save put back (day 151). **Not played:** the
      gather, fishing, harvest and pickup refusals; the "Too late today" label; the forge guards; phone layout.

- [ ] **Town works and the Hearth Fund give gold a use that lasts** (`data/works.js`, `systems/works.js`, a second
      tab on the Bureau's board, from Rank E). Drew said to work it out and build it; the design and every number
      are mine. Three works, paid once: a longer board (2,000 and 30 timber: a third notice in every column), a
      pitch for the pedlar (1,500, 20 timber, 20 stone: six things a day), a litter for the Hospital (2,500, 10
      timber, 10 mendleaf: a fall costs two hours). Each gives 8 Hearth Power. The fund is endless: 500 gold, 100
      more each time, 3 Hearth Power a payment. Kept in `save.works`, not `save.town`, which counts districts.
      Tested on the `[::1]` save: the tab, all three paid, their effects, two payments into the fund.
      Not looked at: the phone layout of the tab; whether the sums feel right over weeks of play.
- [ ] **Nothing in the world shows a work once it is paid for** (no longer board to look at, no stall, no litter),
      and nobody in town speaks of it. Hearth Power is a score and gates nothing, so the fund buys only that.

**Open, the loop:**

- [ ] **Three districts are free if you wait for Chapter 2** (1,250 gold saved by not paying).
- [ ] **Small:** an upset made at F files the D proof the day that folder opens; Rank D can be had on the one day
      between the hearing and Chapter 2's first morning; the Bonds tab does not say which chapter a locked heart
      event waits for; thirteen heart events carry the internal lock label 'step 4g' (never shown).

**The story, fixed on Drew's word (2026-12-20).** He asked for the story holes to be fixed without being told
them; every pick here is mine. New lines are text only. No recorded line was reworded.

- [ ] **The game says the story rests after Chapter 2** (`STORY_RESTS` in `data/story.js`): a last System line in
      the closing scene, a line at the top of the Journal, the tracker when no quest is in hand, and the Assay
      panel's note. Move `after` on when Chapter 3 is built. The cold still holds until Chapter 3 by design; the
      town's mood now stays a little low while it does (`Story2.moodLean`) where it used to lift at the banner.
      Lisle's "held back a week" no longer dates itself, and Mira has a beat about the stone the morning after.
- [ ] **Thessaly's first lesson is there to be had** (`sq_ward`, started as "An Empty Grate" ends, or on load for a
      save already past it). Speak to her with somebody walking with you: a scene, and `ward_wide`. Hearth Ward
      then covers a teammate fighting within seven paces (`systems/team.js`, the `ward` event). The scene is told
      in words: no trial with thrown books, and the friend is not placed in the room. The later lessons are not built.
- [ ] **The Ember-day drill can be joined** (`Story2.drillOn`, `DRILL` in `data/ch2.js`): Calloway in the yard,
      Ember-day, seven to noon, once a day. A fade, two hours, 8 Endurance and 8 Athletics, 15 friendship, one of
      four things she tells you in turn. Saying no leaves her ordinary talk for the day. No drill is shown.
- [ ] **Lisle has looked at the house** (a beat of hers after the re-assay), which Mira said she would want to.
- [ ] **Garrick and Lio do not introduce themselves after raising your roof**: their first scenes change one line
      each when `roof_raised` is set.
- [ ] **The hearing no longer speaks of "an hour ago".** That first line of the recorded scene has no clip; the
      hearing plays the scene from its second line, with a new line of Mira's before it. The day before, she
      now tells you not to say why the tremors stopped until the town can hear it.
- [ ] **Mira's "nobody ranked to send"** is now protocol: nobody past the tree line without a C-rank team.
- [ ] **Canon, settled:** Bram went on Highfire night (the night scene and two of Tobin's lines said winter);
      Thessaly visited for twenty years before the Sundering and came to stay after Bram had gone
      (`story/townsfolk.md`; her supper line said forty, her porch line had her walking past the house);
      the fountain stopped singing when Marten was nine, not at the Sundering (`story/history.md`); the east road
      is shut in Chapter 1, so the wagon comes the long way round and sets you down at the west gate; the rider's
      letter is not an answer to Mira's report, and she says so (a second wording if weeks have passed).
- [ ] **Lisle says "this Ascendant", not "Host"** (four lines), and the petition's first proof reads "Mark
      confirmed". "Host" is the System's word (`story/world.md`).
- [ ] **Town talk in step:** Goldie's "by order" waits for the order; Mira's letter from her father no longer needs
      hers to have been mentioned; the tavern invitation stops when the tavern is roped off; Mira's 3-heart scene
      has a second version after Rank E in which only your own line differs (`mira_heart3_late`, listed first so
      the voice index still reads the recorded one); Bastian, Abe, Marten, Jory, Kit, Tilly, Sunny and Sully each
      have a beat about the cold. Two cellar and letter lines no longer lean on things you may not have heard.
- [ ] **A morning report is marked as said when it has been read** (`morningSaid`, called from `Chapters.wake`'s
      `then`): shut the game during it and it comes again, the grounds' sinking included.
- [ ] **A fall while walking Wren home** ends the walk at your bed with four lines of hers (`wrenHomeFell`); the
      homecoming is no longer staged at the west gate while you stand at your own door. No gold for "before dark".
- [ ] **Tested** on the `[::1]` save by setting its state: each scene variant; the heart-scene variant by rank; the
      tracker and Journal lines; the lesson starting on load, the scene, the flag, the request closing; the ward
      mending a fighter in reach and halving a blow, and missing one out of reach; the drill offered only on an
      Ember morning, run once, its hours and gains; a morning report and the sinking held until read; the fall
      with Wren. Talk lint, build, map and economy checks pass. Save put back (day 151). **Not played:** any of
      it from a new game; the lesson and the drill with real people on screen; the phone layout.

**The last three, fixed on Drew's word (2026-12-20):**

- [ ] **The chessboard goes down to the cellar in Bram's night.** After the window turns he boxes the game and
      takes it down the hatch (one new line, `night_box`; `night_5` reworded; a new step in `Story2.lantern`).
      The table by his chair is hidden from then on by the stage flag `chessGone` (`pastCottage`). The drawn prop
      is table and board in one, so the little table goes with the board: he is standing on the spot when it
      does. The room's name reads "Ten Years Ago" (was "Ten Winters Ago").
- [ ] **Lisle's rule and her Chapter 3 report agree** (`story/main_story.md`, Chapter 3, step 5; no game line
      changed): she files the rift as starved because nothing was fed, and notes that her own rule says a starved
      rift spreads and this one closed.
- [ ] **The bowl left after a fall is given when its note has been read** (`Notice.morningSaid`). Shut the game
      during the note and it is shown again as the save loads (`game.js`, beside `Chapters.resume`).
- [ ] **Tested** on the `[::1]` save: the note shown, the game reloaded in the middle of it, the note shown again
      and the bowl given once; Bram's night played from the lantern to its end, with the table gone at the new
      line (seen in a screenshot). Build, lint, map, economy and enemy checks pass. Save put back (day 151).
      The app window was out of view, so the scene was run with the game loop driven by a timer.

**Open, the story:**

- [ ] **Small, not asked for:** nobody in town has a line about the lesson or the drill; the Bonds tab does not say
      which chapter a locked heart event waits for; in Bram's night he moves his knight standing at the supper
      table, while the board is drawn by his chair (as it was before this round).

## A short Today card and plain descriptions (2026-12-20)

Drew: the Today card was too long to read, and a notice on the board could not be understood at first reading.

- [ ] **The Today card shows five lines at most** (`DAY_BRIEF`, `src/data/day.js`), one a kind, and a More button
      for the rest. What drops first when a morning is full: the board, then the weekday custom, then a second
      person. The order is mine. Seen at desktop size and at 874x402 with the touch class put on by hand.
- [ ] **Descriptions have rules now** (`story/README.md`, "Rules for descriptions"): what to do, where and why, said
      straight, one or two short sentences. 31 of the 46 quest, favour and notice descriptions were rewritten to
      them. The new wording is mine and nobody has read it in play. Only the board was looked at in the game.
- [ ] **`npm run check:text` checks lengths only**, and is not part of the build (`prebuild` does not run it).
- [ ] **Not touched:** objective lines in the tracker, petition proofs (one is a 24-word sentence), item, Calling
      and skill descriptions, and the notes in `story/side_stories.md`.
- [ ] **"Warden" means two things:** the rift's guardian, and the Bureau's "chamber wardens". The notices now say
      "Bureau officers", and the Gate Board's subtitle no longer names them (2026-12-22).

## Panels: less to read, more life (2026-12-22)

Drew: the Appraisal Office (and panels like it) had so much to read that a player would skip it, and the modals
looked plain. Every panel in `src/ui/panels.js` now uses one shell and one row layout (`GAME_DESIGN.md`, Panels).

- [ ] **Some text is now on hover only, which a phone cannot do:** the rest of a flavour line cut to one line, a
      relic's odds for each grade (the phone shows only "N% rare or better"), and Sable's remark beside a best
      mark on the Gate Board. Nothing needed to choose is hidden that way.
- [ ] **Linnet's and Goldie's faces and names show only once met** ("The appraiser", "The keeper" before). Shop
      owners always show, as their names did before. The dealer, the barkeep and the other unnamed keepers have no face.
- [ ] **The appraisal card shows "Worth" at full value** (what the Shipping Bin pays), as the Items menu does. It
      used to show half (what a shop pays).
- [ ] **Wording that changed is mine:** the appraiser's verdicts, the board's footer (it no longer says an unclaimed
      contract is paid next morning; the toast still does), the works' subtitle, Gaunt's footer, the subtitles of
      most panels, and three intro lines in the menu (Skills, Kindle, Bonds). Dialogue in `src/data/talk/` untouched.
- [ ] **Not changed:** the Today card (redone 2026-12-20), Bram's map, the fishing and bellows bars, the petition
      texts on the Rank page, the title screen and the menu tabs other than the Items detail.
- [ ] **Tested** with headless Chromium on a copy of the `[::1]` save: every panel at 1440x810, and the appraisal,
      board, forge, gate board, workbench and Items menu at 874x402 and 402x874 with `?touch=1`. Not on the real
      phone. Build, lint and `check:text` pass. The open animation is main-thread (`clip-path`); under heavy
      rendering it can start late. Reduced-motion settings turn the panel motion off.

## Running smoother and loading faster (2026-12-23)

Measured with headless Chrome on the M5 Mac at 1440x900 (drawn at 2160x1350), with every district open.

| | Before | After |
|---|---|---|
| Black screen entering the forest, shaders never seen before | 1.8 s | 0.3 s |
| The same for the Deepwood | 1.0 s | 0.35 s |
| One frame, plaza / forest | 8.8 / 6.3 ms | 6.7 / 4.5 ms |
| First visit to the title at 30 Mbps | 19.5 s | 7.6 s |

- **Two light counts only** (`LAMP_POOL`, `ROOM_POOL` in `src/world/world.js`). A shader is built for one number of
  lights, so each new number rebuilt nearly all of them. A light that is not in the pool brings the stall back: a new
  lamp goes through `ctx.lamp`, one that is always on through `ctx.light` or `ctx.glow`, one added later through
  `World.glowSpot`. Never add a `PointLight` to the scene directly.
- **The frame loop waits while a new place gets its shaders ready** (`engine.prepare`, 4 s at most).
- **The blur is drawn at half size** with 20 samples (it was full size with 36). Compared on frozen frames: under 0.1%
  of pixels differ visibly.
- **Sprites ship as lossless WebP, made by the build** (`vite.config.js`). The PNGs in `public/sprites` stay the
  originals. It needs `cwebp`; without it the build ships the PNGs. Load sprites with `spriteUrl()`.
- **The server gzips the models**, once each as it starts.
- **An area hands back its textures and buffers as it closes** (`release` in `src/world/geo.js`, also used by the
  homestead yard). Before, a tour of all 49 areas left about 1,270 textures and 900 buffers for the browser to clear up
  in its own time; now the count stays near 100. It works out by itself which textures are shared, so new props need
  nothing special. Materials are left alone on purpose: freeing them would bring the shader wait back.

- [ ] **Not measured on the phone.** Its frame rate, load time and how the half-size blur looks there are unknown.
- [ ] **At night, with more than eight lights close by, the farthest goes dark.** Rift glows and crystals used to be
      extra and now share the eight. Ten spots in the forest, day and night, came out identical; other maps were
      not compared.
- [ ] **Everyone downloads the sprites again once** after this deploy (5 MB), as their names changed.
- [ ] **Found and not done:** interiors and the cave (about 20 MB before gzip) still load before the title; static
      scenery is not merged (about 1,500 meshes in town); unlit lamps still cost about 1 ms a frame by day; portraits
      are PNG (17.7 MB, loaded as needed); the seven tavern guests' sheets take about 72 MB of graphics memory once the
      tavern has been visited twice.
