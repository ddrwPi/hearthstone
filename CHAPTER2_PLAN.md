# Build plan: Chapter 2, Embers in the Wall

Written 2026-12-15 and agreed step by step. **Built:** all twelve steps (2026-12-15); their shortcuts are in
`REVISIT.md`; a second round the same day drew the wagon driver and closed the gaps listed there. It follows the canon in `story/` (the chapter is
`story/main_story.md`, "Chapter 2"); anything that adds to the canon is marked **new** and listed again in
section 11. The code it names was read on the same day.

**Changed since (2026-12-18, `HOOK_PLAN.md` §11).** The chapter no longer opens on Spring 8: it opens the
morning after the player first uses Rank E (an E-column contract cleared, or the E-Rank Gate).

**Changed again (2026-12-19).** No beat waits for a day now. Each quest opens the morning after the one before
it is done: the wagon after "Word from the Capital", then the Academy, Gaunt, the cold, and the tower; the
cellar still waits only for the house. The wagon quest is titled "The High Assessor" and no longer needs a
Gale-day. The cold deepens for six days and then holds. Every scene was rewritten in shorter lines. The days in
section 4 are the plan as it was. "Coach" became "wagon" in every line of text; code names (`q2_coach`,
`coach_wake`, the `coach` district) still say coach.

## 1. What was decided

Drew, 2026-12-15:

- **Plan the whole chapter before building any of it.** The cellar is built in its place in the plan.
- **The hatch opens when the house becomes the Timber House**, once Chapter 1 is done.
- **The cellar is a room you climb down into.**
- **Bram's last night is shown**, not told. Bram is drawn.

Standing rules carried over from the house: say the next step and wait for the go-ahead; each art batch is
asked for before it is generated; new text is text only and the voiced Chapter 1 lines are never edited;
test on `http://[::1]:5199/`; shortcuts and guesses go in `REVISIT.md`.

## 2. What the canon fixes

**When.** Spring 8 to about 18. Rank E throughout. A chapter starts when the one before is finished and its
first date has come; a slow player is never failed.

**The six beats** (`story/main_story.md:67-72`):

1. The Gale-day wagon brings High Assessor **Corvina Lisle**, **Percy Lyle** and Commander **Ysra Calloway**.
   Lisle audits Mira and re-assays you. The crystal says E, and she logs a fault.
2. Calloway opens the **Combat Academy**. The trial ring becomes official.
3. **Gaunt** arrives with the Auction House licence and offers to buy your Mark: gold first, later "a simple
   procedure".
4. **Bram's lantern.** The cellar, the lantern, Bram's last night, telling Tobin, Tobin's day on his porch.
5. **The town goes cold.** Hearths go out, cold spots hang in the plaza, the fountain fails for a day. The
   Festival Grounds sink and an **inner rift** opens. Lisle orders the Leisure District evacuated so the
   rift can be "fed".
6. **The tower ward breaks.** **Thessaly Wynd** comes out. She explains Keepers and cold hearths, shows Mira
   the first half of her mother's journal, and says: "It's not a wound, you fool. It's an empty grate.
   Somebody took the stone out of it."

**What Chapter 2 may now say** (`story/mysteries.md`, `REVEALS` in `src/systems/talk_schema.js`): Keepers; the
Warden was Bram; your house keeps the Ember seal; the cat is Soot; Thessaly asked for you to be sent here; the
crystals were "cut from something older"; Pell is the one rewriting the fairs.

**What it must still hold back for Chapter 3:** who took the stone, the word Kindlestone, the Hearthroll, the
Cinderling. Nobody fights the inner rift in this chapter.

**The System** is "still clinical, worried about temperatures": *Hearth temperature falling. Cause: absence.*

**Bram's last words** are a canon draft (`story/characters.md:244`): "Mind the roof. Feed the cat. Tell Tobin
he never once beat me fair." They are heard in Chapter 2, through his lantern, and the Warden's Core choice
"changes his last words" (`story/main_story.md:60`).

## 3. Where the game stands

| Needed | Today |
|---|---|
| A way to start a chapter | `ch1_done` is set and nothing follows it. `chapter()` in `src/systems/facts.js` reads `ch2_started`, which nothing sets. Chapter 1's last line says "Chapter 2 awaits." |
| Quests | `src/systems/quests.js` checks `talk`, `have`, `build`, `kill`, `reach` and `flag`. `reach` only fires for the rift gate. `build` with `house` fires on any house upgrade, not a particular one. No quest starts on a date. |
| New people | Eight people exist. A new one needs an entry in `src/data/npcs.js`, a sheet and portrait (or the generated look), waypoints, and a talk file. An old save has no `bonds` entry for a new bondable person and would crash on talking to them. |
| People indoors | Everybody is spawned in the town map only. Supper guests are the one exception. |
| Scenes that are staged | A scene is lines of dialogue with a flash or a shake. Nobody can walk, turn or appear during one. |
| A flashback look | The grade pass has `tint` and `saturation` uniforms that nothing uses (`src/core/engine.js`). |
| A wagon | None. The town's only way out is west. The main gate (south) is barred until Chapter 5. |
| The Academy, the Tower, the Auction House | Buildings with a sign and no door that opens. |
| The Festival Grounds | A paved oval with a board, benches and lantern poles. |
| Fires that can go out | The tavern hearth is a prop with a light. The forge has no fire at all. Lamps have no on-or-off state of their own. The fountain's daily heal is one flag (`flags.fountain`). |
| A calendar | Thirty days a season; day 1 is a Sun-day; Gale-days are 5, 12, 19, 26. No festival code. |
| The cellar | A hatch that reads two lines, in the Cottage, Timber House and Manor. A saved map whose name starts `home_` and is not one of the house's rooms is sent back to the door on load. |
| Bosses | All boss code is written for the Rift Warden. Chapter 2 has no boss, so that is Chapter 3's problem. |

## 4. The chapter, quest by quest

As planned, the chapter opened on the first morning that is Spring 8 or later with Chapter 1 done (now: the
morning after Rank E is first used; see the note at the top). Days below are for a
player who is on time; for anyone later, each is counted from the day the chapter opened, and the wagon comes
on the first Gale-day after that.

| Day | Quest | What happens | Ends when |
|---|---|---|---|
| Spring 8 | **Word from the Capital** | The System speaks in its new voice. Mira has a letter: the High Assessor is coming on the Gale-day wagon to audit her, because of you. Tobin, asked, says Bram kept things under the floor and the hatch has been stuck since the wet year; raise the frame of the house and it will come free. | You have spoken to Mira |
| any | **What Bram Kept** (section 6) | Raise the Timber House. Go down. Take the lantern and see Bram's last night. Tell Tobin. Find him the next day. | Tobin gives the lantern back |
| Spring 12 | **The Gale-day Wagon** | The wagon comes in. Lisle, Percy and Calloway get down. At the Bureau Lisle audits Mira's ledgers and re-assays you. The crystal says E. Lisle logs a fault. Percy is assigned to you as a partner. | The re-assay is over |
| Spring 13 | **Lessons Have Begun** | The Academy opens. Calloway asks to see one bout in the ring. She asks Garrick to teach and he says no. | You have fought one trial in front of her |
| Spring 14 | **A Fair Price** | Gaunt arrives in his own carriage with the licence. The Auction House opens. He offers gold for your Mark, and more gold. You say no; he is not offended. | You have heard the offer |
| Spring 15 | **Cold Spots** | The night of the full moon the tavern hearth goes out by itself. Windows go dark. Cold spots hang in the plaza. Next day the fountain does nothing. Lio's seedlings die. The System reports temperatures. Then the Festival Grounds sink, the inner rift opens over the pit, and Lisle orders the Leisure District cleared. Gaunt mentions, pleasantly, a simple procedure. | You have seen the pit |
| Spring 18 | **An Empty Grate** | A tremor cracks the chalk on the tower door. Thessaly comes out. If you carry Bram's lantern she knows it and talks; if you do not, she shuts the door and the quest waits. She explains Keepers and cold hearths, shows Mira half a journal, and gives the line. | The scene is over; `ch2_done` |

**How they hang together.** "What Bram Kept" can be done at any point in the chapter, because it waits on the
house and not the calendar. Everything else comes by the day whether or not you have done it. The one thing
that waits for the lantern is the last scene: Thessaly argued about Keepers on Bram's porch for years, and
his lantern in your hand is why she talks to you at all. So the chapter cannot end without the cellar, and
nothing else is held up by it.

**Rewards.** The chapter gives no rank. It ends with Bram's Lantern in your pack, Thessaly's tower open, and
her first lesson on offer (section 9).

## 5. The people

Six new people need drawing. Until the art is in, each uses the generated look the game already has, so the
chapter can be built and tested first.

| Who | Where they are | In this chapter | Bond |
|---|---|---|---|
| **Corvina Lisle**, High Assessor, Unmarked | A second desk at the Bureau; lodges at the inn | The audit, the re-assay, the order to feed the rift. Wrong for decent reasons. | None |
| **Percy Lyle**, D-rank, 19 | The inn; the Academy on Ember-day; the Bureau on Star-day; "inspecting" the town on Hearth-day | Sent to watch you. Comedy and disaster. | Bondable, with the canon's gifts. Heart events came with the talk system's step 6 (2026-12-16). |
| **Ysra Calloway**, Commander, A-rank | The Academy and the trial ring | Opens the Academy, watches the ring, reads her daughter's letters on Ember-day | None yet. *Bondable since world plan step 4g (2026-12-17).* |
| **Marcellus Gaunt**, Guildmaster | The Auction House | The offer, twice. Calls everyone "friend". | None |
| **Thessaly Wynd**, the Enchanter, 72 | The tower | The last scene; then rude, and in | Kin only, as the canon has it. Heart events later. |
| **Bram Oakes** | The past | Seen once, on his last night | None |

Also needed, unnamed: a wagon driver, for one scene.

## 6. The cellar and Bram's lantern

### What opens it
With Chapter 2 begun and the house a Timber House or a Manor, the hatch is free: raising the frame shifted
the boards. A player who already has the Timber House finds it loose on the chapter's first morning. In the
Cottage it stays as it is and its second line changes to point at the frame.

### The room
A new map, `cellar`, reached by using the hatch (a ladder, not a staircase; the hatch is one tile against the
west wall). About six tiles by five, low, stone, and dark until the lantern is lit. In it:

- **The foot of the hearth.** The chimney comes down through the cellar and stands on a ring of stones far
  older than the house, blackened on the inside. The town was founded round a watch-fire
  (`story/world.md` §3), and this is it. **New.**
- **The Keeper's lantern** on an iron hook in a niche beside the ring, dark for ten years.
- **A beam with names cut in it**, one under another, the last of them Bram's, and room below. **New.**
- **Bram's shelves:** jars that have gone black, a seed rack long empty, a trunk.
- **Bram's chessboard** in its box, with a slip of paper recording a game half played. It comes upstairs with
  you and is what Tobin's 5-heart event will need. **New** as a thing found here; the event is canon.

### The lantern and the canon
The canon says two things that do not fit: on the night of the Sundering Bram "takes his lantern" into the
wood (`story/history.md:121`), and his Keeper's lantern is what you find in the cellar
(`story/main_story.md:70`). This plan keeps both true: the Keeper's lantern is the old one of the Oakes line
and never leaves the house; that night he lit his own storm lantern from it and left it burning on its hook
for whoever came next. It went out some time in ten winters. **New.**

### Bram's last night, shown
You lift the lantern down and it lights in your hand. The System, in its Chapter 2 voice, says it holds a
record, and plays it. The screen goes to the Cottage as it was: the roof whole, the fire lit, a game set out
on the table, a younger black cat on the arm of the chair. The colour is drained and warm (the unused grade
`tint`). You stand in the room and cannot act.

1. Bram banks the fire and moves a piece on the board. It is Tobin's move next.
2. Midnight. The light in the window turns violet. The fire gutters. He looks at the window for a long time.
3. He goes down the hatch and comes up with a storm lantern lit.
4. He tells the cat to mind the house. He does not shut the door behind him.
5. The room stays. The fire burns down. Snow comes through the door, then a branch through the roof.
6. The present. In the dark of the cellar the lantern speaks once, in his voice, with his last words.

The last words change with the Warden's Core (`save.home.core`): one ending if it lies in the hearth, one if
it was forged, one if you still carry it. The System then names him, and says what the house keeps.

Staging this needs three things the game does not have: people in an interior, people who walk and turn
during a scene, and the flashback grade. They are step 3 and are used again for the wagon and the tower.

### Telling Tobin
The quest sends you to Tobin with the lantern. You choose how to begin (say it plainly; show him the lantern;
give him the message first). The scene is short. He takes the lantern, shuts the shop and sits on his porch
with it for the whole of that day: a bench by his door, a card in the window, a few quiet lines if you sit
with him. The people who love him come by. The next morning he asks you to teach him what you know, and
hands the lantern back: a lantern is for carrying.

### What it leaves in the house
- **Bram's Lantern** is a key item you carry. A hook by your door shows it when you are home. What it does
  out in the world is `WORLD_PLAN.md` §5 and is not built here.
- **The chessboard** stands on the table by Bram's chair.
- **The cellar** stays open, lit by the lantern's niche.
- **Words that change** once you know: Bram's chair, the hearth, the hatch, the cat (she is "Soot" from the
  day Tobin says her name), the rift cinder, the System's morning line, and the Warden's Core scene if you
  have not chosen yet. All are in `src/data/hearth.js` and `src/data/keepsakes.js`, and each gets a Chapter 2
  version beside the Chapter 1 one.
- **Who knows.** You and Tobin that day. Tobin tells the Soakers, and the town has it by gossip within the
  week, as it has any big news (`src/systems/memory.js`).

## 7. The cold

A state for the town, by the day, that the chapter moves and Chapter 3 will end.

- **Windows.** Each building gets a lit-or-dark state. From Spring 15 more of them are dark each night. This
  is the same piece as "house lights" in `WORLD_PLAN.md` §6; whichever is built first builds it for both.
- **Fires.** The tavern hearth goes out and will not stay lit. The forge gets a fire, so that it can be seen
  to be the one that does not go out.
- **Cold spots.** Pale patches in the plaza and the lanes, a few at first. Standing in one stops RP coming
  back. They cannot be cleared in this chapter (that is Thessaly's second lesson, after Chapter 3).
- **The fountain** does nothing for one day, and says so.
- **Your house** is the place that stays warm. Its fire does not change. The morning line notices the
  difference.
- **The Festival Grounds** sink: the oval becomes a pit with the inner rift hanging over it. It is scenery.
  It cannot be entered.
- **The order.** The Leisure District gate is shut by Lisle's order from that day. See section 11: this shuts
  the tavern.

## 8. The places

| Place | What is built |
|---|---|
| **East gate and wagon stop** | A gate in the town's east side near Tobin's store, a stretch of road, and a wagon that is there on Gale-days. What lies beyond is the East Road of `WORLD_PLAN.md` §3, which is not part of this plan. |
| **The cellar** | Section 6 |
| **The house as it was** | The Cottage's own floor plan, dressed as Bram had it, for the one scene |
| **The Academy** | One room: the roll of the trials, Calloway's desk. The trial ring outside gets her banner. |
| **The Auction House** | One hall: Gaunt's desk, a block, lots under cloths. See section 11 for whether it trades. |
| **The Enchanter's Tower** | One round room: books, a teapot, chalk |
| **The Festival Grounds** | The pit, the rift over it, a rope and the order nailed to a post |
| **Tobin's porch** | A bench and a step by his door |
| **The Bureau** | A second desk, for Lisle |

## 9. Left for later, on purpose

- **The side stories that open in Chapter 2** (`story/side_stories.md`): the Whitlocks' inspector, Agathe's
  locked room, the Academy Cup beyond the Academy opening, Percy's letters, the Seven Idols, Bastian, Hale
  and Odessa, Mira and her father, Calloway and Brisa. Each is its own piece of work.
- **Thessaly's first lesson** (Ward: widening Hearth Ward to cover others). It only matters once somebody
  fights beside you, so it waits for companions. The chapter ends with her offering it.
- **Percy fighting beside you** (the canon has him join at 3 hearts). That is the team, `WORLD_PLAN.md` §7.
- **Heart events at 5 and above**, Tobin's chessboard among them. The talk system's step 6. *Built 2026-12-16; the
  ones that belong to later chapters are locked slots.*
- **The Seedfair** (Spring 10). See section 11.
- **The women drafted in `story/love_interests.md`** who arrive in Chapter 2 (section 10).
- **What the lantern does** as a tool, the East Road beyond the gate, Fen Edge and Watch Hill. *The lantern as
  a tool was built with world plan step 2 (2026-12-16).*
- **Anything of Chapter 3:** the investigation, the vault, the Kindling, both bosses.

## 10. Where this meets the world plan

`WORLD_PLAN.md` is a draft of the same day and calls Chapters 2 and 3 "a separate track". The two touch here:

| World plan | This plan | Note |
|---|---|---|
| Step 2, "Lantern and map": the lantern as a tool | Section 6 puts the lantern in your hands | The world plan lists its step 2 before Chapter 2. The tool cannot exist before the cellar does, so one of the two orders has to move. *Settled: Chapter 2 was built first (2026-12-15), the tool on 2026-12-16.* |
| Step 5, East Road, "where the Gale-day wagon comes in" | An east gate and a wagon stop only | If the East Road is built first, the wagon comes in along it and this plan's gate is its town end. |
| Step 4a: people indoors, house lights | Steps 3 and 8 below need both | Build once, in whichever plan comes first. |
| "Scenes you cannot lose" (decided) | Every dated moment here waits for you or is counted from the chapter's start | Agrees. |
| *(Trimmed 2026-12-17, `story/roster_trim.md`: none of the new women arrive in Ch 2 now; Delphine folded into Cressida, who arrives in Ch 3; Idony, Saffi and Kerensa with their maps. Since then Calloway is bondable (step 4g), and Jessamy has Chapter 2 lines (three from the audit, more and a 7-heart variant from step 4g); no item is given.)* Love interests arriving in Chapter 2: Idony Cobb, Cressida Montrose, Delphine Astor, Saffi Withy, Kerensa Laity; Jessamy and the Festival Grounds keys; Elowen at the tower door; Calloway bondable | Not built. Room is left: Cressida and Delphine would come with Gaunt, Elowen stands in the last scene, Jessamy carries out Lisle's order | They are marked "yours to decide" in the world plan and are not agreed. |

## 11. Choices I made that you may want to change

- **The Timber House is needed to finish the chapter** (600 gold, 30 Timber, 20 Fieldstone, 3 Iron Ore),
  because the last scene waits for the lantern. The other way is to let Thessaly talk without it.
- **The lantern stayed in the cellar and Bram took another.** My way of squaring the canon (section 6).
- **The hearth stands on the Ember Knight's watch-fire,** and the Oakes keepers cut their names on a beam.
  Both are mine.
- **The chessboard is found in the cellar.**
- **Three endings to Bram's last words,** by what you did with the core. The canon says the choice changes
  them and not how.
- **The lantern comes back to you** and is carried, to fit the world plan. The other way is for it to stay
  on Tobin's porch or hang in your house for good.
- **The whole town learns it was Bram,** by gossip, within a week.
- **The cold shuts the tavern** from the day of Lisle's order until Chapter 3 ends, and with it the dice and
  the day's rumour. The other way is a rope across the Festival Grounds only.
- **Cold spots stop RP coming back** while you stand in one. They could be for show only.
- **The Auction House trades.** I would have Gaunt buy relics and chaos shards for a fifth more than anyone
  else, with the game remembering how much you sold him, for Chapter 3 to use. The other way is a hall with
  nothing for sale.
- **The Seedfair is left out.** The canon has it restored in Chapter 2, and Chapter 3 calls it "the
  rehearsal". It needs festival code the game does not have. It could be a small extra step here.
- **Percy and Thessaly are bondable from the day they appear,** with gifts and daily talk. *Their heart events came
  with the talk system's step 6: Percy's 3, 5 and 7 are written; Thessaly's wait for Chapter 4.*
- **The days.** The full moon for the first cold night, and one beat a day from the wagon on, are mine. The
  canon gives only "Spring 8 to about 18" and the Gale-day.
- **Rank stays E** and the chapter gives no rank reward.
- **Six people drawn** in the cast's style, with portraits. That is the largest cost in the plan.

## 12. Build order

Each step ends in something that can be played. Art comes late, as it did for the house; until then people
use the generated look and furniture the plain boxes.

| Step | What | Done when |
|---|---|---|
| **1. The chapter opens** | Starting a chapter by date; `ch2_started`; a quest objective for the house's level and one for reaching a named place; quests that start on a day; `bonds` filled in for new people on old saves; the System's Chapter 2 voice; "Word from the Capital" with Mira and Tobin | A save past Chapter 1 wakes on Spring 8 to the new voice and a new quest. Old saves load. |
| **2. The cellar** | The hatch opens at the Timber House; the `cellar` map; the lantern and chessboard as items; "What Bram Kept" as far as lifting the lantern, with the night told in text for now | You can go down, look at everything and take the lantern |
| **3. Staged scenes** | People in interiors; walking, turning, appearing and leaving during a scene; the flashback grade; the house as it was; Bram's last night shown | The night plays as section 6 has it, with a generated Bram |
| **4. Tobin** | Telling him; his day on the porch; the lantern returned; the chessboard on the table; the hook by the door; every changed line in the house; Soot named; the town hearing | The quest can be finished and the house reads differently afterwards |
| **5. The wagon** | The east gate and wagon stop; Lisle, Percy and Calloway; the audit and the re-assay; their days in town | "The Gale-day Wagon" can be played |
| **6. The Academy** | Its room; Calloway at the ring; the bout; Garrick's no | "Lessons Have Begun" can be played |
| **7. Gaunt** | The Auction House hall; the offer; trade, if you want it | "A Fair Price" can be played |
| **8. The cold** | Lit and dark windows; the tavern hearth out and the forge fire; cold spots; the fountain's dead day; the pit and the rift; the order and the shut gate; the System's reports | From Spring 15 the town visibly cools day by day |
| **9. The tower** | Its room; the ward breaking; the last scene, with and without the lantern; `ch2_done` | The chapter can be finished |
| **10. The chapter's talk** | Chapter 2 lines for the eight people who have talk files (the audit, the Academy, the cold, the lantern, the new arrivals), and files for Percy, Thessaly, Calloway, Lisle and Gaunt. About 400 lines, text only. | Everyone has something new to say every couple of days through the chapter |
| **11. Art** | Six people (a sheet and a portrait each), a cellar sheet, a tower sheet, a sheet for the wagon and the two halls, two cellar textures. Each batch asked for first. | No stand-in is left |
| **12. Paperwork** | `REVISIT.md`, `GAME_DESIGN.md`, `TALK_SYSTEM.md`, and the story files this chapter adds to | The documents match the game |

The cellar, which is where this started, is steps 2 to 4.

For size: the house was nine steps. This is about twice the house, and step 3 and step 8 are the two that
build something the engine has never done.
