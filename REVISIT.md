# Things to revisit

Decisions, shortcuts and placeholders from building the town, kept in one place so they can be reviewed later.
Each phase adds its own section. Tick or delete an item once it has been decided.

Last updated: 2026-12-14 (through Phase 9, the last district; talk system steps 1 and 2; phone play, hosting and cloud sync).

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
- [ ] **Shuttered buildings.** Tailor, Auction House, Combat Academy, Jeweller, Enchanter's Tower and Theatre
      have a sign and no function. `story/main_story.md` says when each opens (Academy and Tower Ch 2; Tailor and
      the Auction House, which becomes the Emberhollow Exchange, Ch 3; Jeweller Ch 4; Theatre each Summer 25).
      `story/recruitment.md` gives every building, built or not, a keeper the player recruits. Not built at all: Carpenter's Workshop, Artificer Workshop, Restaurant,
      Gaming House, Music Hall, Cooking School.
- [ ] **Project costs are guesses.** Market 300 gold / 12 Timber / 12 Fieldstone; Combat 450 / 16 Timber /
      6 Iron Ore; Artisan 350 / 14 Fieldstone / 4 Iron Ore; Leisure 500 / 20 Timber / 10 Fieldstone; Gardens
      400 / 16 Fieldstone / 8 Mendleaf; Residential 450 / 24 Timber / 12 Fieldstone. None has been balanced
      against real play. Buying every district costs 2,450 gold plus materials; the Gate Quarter is free at Rank E.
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
- [ ] **Festival Grounds are an empty lawn** with benches and a sign. No festivals, stalls or events.

## Phase 7: Gate Quarter

- [ ] **Opens by rank, not by a project.** The Bureau's seal lifts at Rank E. Every other district is bought;
      this one is earned. Rank E needs Hearth Power 150 and the first chapter finished, so the quarter is
      closed for the whole opening of the game.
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
- [ ] **No spellbooks or skill research.** Arts still unlock by character level only. The lectern's lore text
      text ("they did not close; they were closed") is now canon: see `story/mysteries.md`.
- [ ] **Forage nodes** in the garden regrow daily like those elsewhere: three Mendleaf, two berry bushes, two
      Moonpetal. Together with the Greenhouse this makes herbs much easier to come by.
- [ ] **The stream is fishable anywhere** with the same catch table as the pond. The wooden stage is decoration.
- [ ] **Not built:** Astronomer's Tower, Community Garden plots you plant yourself, waterfalls. The Memorial
      Garden is one stone with placeholder text and no story moments yet. The story's are Sable's dawn flowers
      (her 3-heart event) and the Duellist's Edge laid there for Cassian Rell.

## Phase 9: Residential District

- [ ] **Your home did not move and was not reworked.** The homestead keeps its four tiers (Ruined Homestead,
      Mended Cottage, Timber House, Hearth Manor), upgraded where it stands. Your design's tiers (Starter Room,
      Private Cottage, Ascendant Estate, Legendary Manor) with trophy rooms, a private forge and servants are
      not built. The district is next door to the homestead, fenced off from it.
- [ ] **No Real Estate Office, Companion Lodge or furniture.** (`story/recruitment.md` designs both: Hollis runs
      the Lodge, Marigold Vance the Real Estate Office, with up to two companions in gates.) There are no companions in the game, and housing
      is still upgraded from the homestead itself. One cottage carries a "To let" sign that leads nowhere. In
      the story Soot (Bram's cat) waits on its sill, and Sable rents it in Ch 8.
- [ ] **No cast member lives here.** Mira's house is where it was; Garrick, Lio, Tobin and Sable have no homes.
      The two cottages are shut, with placeholder signs.
- [ ] **Inn:** 60 gold for the night. You wake there at 6 am "well rested": max HP +10% and move speed +5%
      until you next sleep. Sleeping at home gives no bonus, so the Inn is strictly better than your own bed
      for 60 gold. Decide whether a good house should match or beat it.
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
      Hollis and Sable in three; Sable only hears big news. Big news travels a day faster, so Tobin and Wren
      hear about a rank-up the same day. Each is `gossipDelay` at the top of the person's talk file.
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

- [ ] **Birthdays only happen in year 1.** Dated beats use an absolute day (`opens: { day: 19 }` is the 19th
      morning of the game), so Nell's (2), Wren's (6), Agathe's (14) and Lio's (19) birthdays, the Whitlocks' cow
      (9) and Kit's hammers (10) come once. Yearly ones need a season-and-day form of `opens`, best added with the
      calendar in step 5.
- [ ] **Check the dated beats against Chapter 2 when it's built.** Chapter 2 opens on Spring 8. Pell's Seedfair
      line already stops once `ch2_started` is set; the cow (day 9), Kit (10), Agathe's birthday (14) and Lio's
      birthday (19) don't, and may clash with what Chapter 2 has people doing those days. Wren's "wagons with no
      lamps" beat is a Chapter 2 hint; keep it in step with the chapter.
- [ ] **Villagers run through their beats fast.** Their gated beats wait on how often you've talked to them
      (`npc.talks`), so talking to Hollis every day gets all six in about a week; after that it's small talk,
      situational lines and reactions. Fine for now; step 6 (making them bondable) is the place to add depth.
- [ ] **Old news can come up late.** One reaction per conversation, and beats go first, so in a busy week someone
      may bring up a dice win five days on. Wren's "I heard before you'd left the tavern" reads oddly then.
      Options: let small news expire sooner than 14 days, or let a reaction ride along after a beat.
- [ ] **"What's on your mind?" only shows while there's a follow-up.** It appears after a beat or a line that has
      `more` lines, then goes away. If it should always be there (small talk on demand), change `Bonds.menu`.
- [ ] **Exchanges are written but silent.** The 14 in `_exchanges.js` are checked by the lint script (the people
      really are at that spot at those hours) but nothing plays them until step 4.
- [ ] **Hollis says "Trunks till noon" every morning,** Sun-days included. If the Bureau is shut on Sun-day, give
      the line `'time.weekday': '!=Sun'`.
- [ ] **No rain lines for Wren, Hollis or Pell.** Villagers go indoors in the rain, so there's nobody to say them.


## The house, step 1: the rooms (`HOUSE_PLAN.md`)

- [ ] **Nothing here has new art yet.** The bed and the guest bed are plain wooden boxes and the bedroll is a
      blue cloth box (the `box` option of the `furniture` prop). Bram's chair is the Bureau lounge's red
      armchair. The ruin's "cold grate" is the tavern hearth drawn darker (the new `tint` option), so it still
      shows a fire. The art list is in `HOUSE_PLAN.md` §6.
- [ ] **The look-at lines are stand-ins.** Cold Grate and Guest Bed have one line each. (The chair got its
      lines in step 3.)
- [x] **The hearth does nothing yet.** Done in step 2: you cook at it and a night at home rests you.
- [ ] **The Manor's "long table" is two small tables side by side.** (Supper is served at the table since step 4.)
- [ ] **The bed menu still uses the old door lines** ("A bedroll in the ruins of the old homestead…", "Home. The
      hearth crackles softly."), kept word for word in case they are voiced.
- [ ] **The Storage Chest moved indoors and the yard has an empty spot** where it stood (`slots.chest` in
      `maps.js` is unused). Every visit to the chest is now a fade in and out of the house.
- [ ] **The ruin is an interior that is not `indoor`.** That gives it daylight, night and rain for free, and it
      also gets the outdoor fog and fireflies. It stands in a 5-tile margin of field with six trees that are not
      in the town map: the view from inside does not match the yard outside (no fence, no Home Board, no town).
- [ ] **Upstairs rooms carry the house's name,** so the banner says "Timber House" again when you climb to the
      loft. The loft and the Manor's upstairs have no window, wardrobe or washstand yet.
- [ ] **The Manor's guest room is one bed in the same room as yours,** with no wall between them.
- [ ] **You wake beside your bed after fainting too,** and Lio's "a hunter carried you back" line now plays
      inside your house (upstairs, from the Timber House on). Nobody is drawn standing there.
- [ ] **A save made inside a room the house no longer has** (only possible by hand-setting the level) is put at
      the door of the current tier.
- [ ] **`reach.mjs` now checks the six house maps too.** It still does not check the other interiors (Bureau,
      Tavern, Library, Appraisal Office, Gate Chamber).
- [ ] **Tested by teleport and hand-set values only,** on the `[::1]` save: each tier entered from the yard or
      loaded directly, bed, chest, both flights of stairs, sleeping, fainting, leaving by the door, the pet
      following in. The upgrade from one tier to the next was first played in step 2 (see below).

## The house, step 2: the hearth (`HOUSE_PLAN.md`)

- [ ] **The fire is the same drawn hearth at every tier.** The small fire, the full fire and the great hearth
      differ only in how brightly the sprite glows, how strong and far-reaching its light is, how many embers it
      throws (a new `ember` particle) and, at the Manor, a sprite drawn 20% larger (`FIRES` in `interiors.js`).
      The ruin's cold grate still shows a painted fire.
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
- [ ] **One of the ten morning lines cannot play yet.** The line for a new keepsake reads `save.home.day`,
      which step 6 will fill; it has not been seen. The core and supper lines play since steps 3 and 4. All ten are in Chapter 1's register; later chapters need
      their own (`story/mysteries.md`).
- [ ] **The ruin says the same line every morning** ("Hearth status: COLD…"). Each mended tier has two lines
      that take turns by the day.
- [ ] **Hearth Ward's numbers are the plan's first guesses** (30 / 35 / 40 / 45% and 4 / 4.5 / 5 / 5.5 s). The
      Arts tab shows the current numbers; raising the house shows a toast with the new ones if you know the Art.
- [ ] **`GAME_DESIGN.md` still describes the Kitchen as a yard facility** and the Inn as the only rest bonus.
      That is step 9.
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
- [ ] **The cellar hatch is a dark flat box** by the west wall of each mended tier, walked over, with two lines.
      It is not in the ruin. When it is drawn it has to lie flat, and `furniture` sprites stand upright.
- [ ] **The cat is the Ginger Cat drawn dark,** standing, facing right, on the roof and by the fire alike. Her
      own two drawings (sitting, asleep) are in the art list. She is called "Black Cat" and never named, as her
      name is Chapter 2's.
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
      vanish behind the fade when supper ends. Nobody walks through the door.
- [ ] **A dish with no lasting effect leaves nothing for tomorrow.** "The dish's effect lasts all day" was built
      as: the dish's ATK or DEF bonus holds all of the next day. Grilled Fish, Berry Jam, Mendleaf Tea and
      Honey Cake have no such bonus, so eaten alone they give only their usual HP and RP. With company the
      max RP +10% comes whatever the dish.
- [ ] **A dish is anything the hearth can cook** (the six cooking recipes), made or bought. Bread, ale and
      cider are not dishes. Everyone at the table eats the same dish.
- [ ] **Numbers are the plan's first guesses:** 60 bond points for one guest, 30 each for company; +20 loved,
      +10 liked, −10 disliked; friendship bonuses (the locket, Charm) multiply the gains. Two hours pass.
      Supper alone can start until midnight; guests wait from six to nine.
- [ ] **Asking has two ways to hear no:** Tobin on Hearth-day (his chess), and anyone in a `busy` mood. Moods
      are not rolled yet (`TALK_SYSTEM.md`), so in practice only Tobin ever declines. Someone who declines can
      be asked again at once and says the same thing.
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
- [ ] **`hosted` events are emitted for step 6** (the first time each person comes, for their keepsake).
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

- [ ] **Ten of the twelve are plain boxes until step 8.** Only the curio shelf has a drawing (the Appraisal
      Office's). The window over the sill is a blue box at every hour. Each keepsake names the sprite it
      expects (`art: 'keep_…'`); the reading lamp's should include its small table, and `windowsill` is a
      fixture of the room, drawn whether or not the moonpetal is on it.
- [ ] **Nobody but me has read these lines** (34: two for each look-at, two for each of the five gifts).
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
- [ ] **Earning one out in the world is a toast and nothing else.** Only the five gifts have a scene.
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

- [ ] **Everything you see is a stand-in until step 8.** The four surfaces (`floor_pale`, `floor_oak`,
      `wall_white`, `wall_oak`), both rugs and both hangings are generated in `src/art/textures.js`. A drawn
      texture of the same name replaces a surface (`tools/process_texture.py`); a drawn sprite named
      `rug_rush`, `rug_red`, `hanging_plain` or `hanging_red` replaces a rug or hanging (the `rug` and
      `hanging` prop kinds look for one first). The rug sprite is laid flat and stretched to the rug's size,
      so it wants drawing from straight above.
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
      the cat in the room.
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
      spread wider than before. They are still boxes until sheets 3 and 4.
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
- [ ] **Not drawn yet:** the bedside table and lamp, the windowsill, the keepsakes, the rugs and hangings, the
      four wall and floor textures, rubble, wardrobe, washstand, guest bed, basket, and the black cat's own
      art. They are the remaining three sheets and four textures.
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
      `blackcat_sit` and `blackcat_sleep`, so her name is not in the build.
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
      mounted koi. The trial pennant and the gate token are still boxes until sheet 4, and so are the window
      and its sill.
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
- [ ] **Not looked at on a phone size:** building, rooms, shipping, chest, bounty board, assay, shelter,
      sanctuary, study, gate board, appraise, salvage, bestiary, the Workbench, a boss bar, a supper, the F8
      talk debugger. They share the panel styles that were checked (shop, gift picker, dice).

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
