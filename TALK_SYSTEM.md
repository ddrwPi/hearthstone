# Hearthmark — The Talk System

How Emberhollow's people come alive in conversation: what they say, when, and why. It began as the build spec; every step of it is now built, so it is the reference for how talk works and how to write for it.

**Status (2026-12-16):** all six steps of the build order (section 15) are built, and Chapter 2's talk:
- 1, the engine;
- 2, Chapter 1 and the free play after it;
- 3, morning moods;
- 4, barks and overheard exchanges;
- 5, routines, the festival calendar and pacing;
- 6, heart events at 3, 5, 7 and 10 hearts, with Wren, Hollis and Pell bondable.

Since then the world plan (`WORLD_PLAN.md` §10, steps 4c to 4g, 2026-12-16 and 17) added remarks (`_remarks.js`), nineteen more people, town scenes and favours, and the romance road (`src/data/talk/hearts/`). Thirty-two people have talk files in `src/data/talk/` (19 bondable, 13 villagers), with beats, reactions, situational lines, greetings, opinions and barks; the lint counts 1,818 line ids (2026-12-18). Section 2 maps the code as it is now and then says what each step added. Sections 3 to 14 are the original design, with *As built* notes wherever the build differs. What is still open is in `REVISIT.md` (the talk system sections) and section 17.

**Read first:** `story/README.md` (the canon), then `story/townsfolk.md` (who lives here and their weeks) and the per-chapter table at the end of `story/main_story.md`. Every line written for this system must agree with `story/`.

**Fixed constraints**
- **Text only.** No voice-over for the expansion (no ElevenLabs clips, no new `VO_INDEX` entries). Chapter 1's recorded lines stay; don't reword them, because their clips are looked up by exact text.
- **No LLM.** Every line is written by hand and stored in data files. The game runs offline from static files and needs no server or API key.
- **Old saves keep working.** New save fields are created the first time they're used.
- **Content is data.** Adding lines never means touching engine code.

---

## 1. What "alive" means here

A player should notice moments like these:

- You were in the capital for two weeks. Back home, Garrick says: *"Calloway came round twice while you were off somewhere. Asked me to teach. I said no. Twice."* His story moved on without you, and he tells you in the past tense.
- You won big at the dice table last night. Today Tobin, who wasn't there, says: *"Rusk says you cleaned out the dice table. Buy an old man a turnip."* He heard it a day later, the way gossip travels.
- It's raining. Lio is delighted and Garrick is grumpy, and both greet you differently than yesterday.
- At 8 pm Garrick and Tobin stand at the fountain. Walk past and you catch two lines of them bickering about whether Garrick has eaten.
- The day after the Kindling, everyone in town has something to say about it, and each of them says something different.
- Rusk proposes at the Harvest Weigh. For a week, the whole town talks about the pie.

None of this needs simulation or AI. It needs the game to **remember** what happened, **know** what each person knows, and **choose** the best hand-written line for the moment.

---

## 2. How it works now

*Rewritten 2026-12-16. The table of the code before step 1 that stood here is in git history.*

| Piece | Where | What it does |
|---|---|---|
| A conversation | `Bonds.talk` / `Bonds.converse` in `src/systems/bonds.js` | 1. A quest hook (`Quests.talkHook`) or a line the story has put in someone's mouth for the day (`G.story.talkOver`). 2. A heart event that is due (`Bonds.dueEvent`). 3. Otherwise the selector's pick, then the menu: a follow-up in the player's own words, "Ask about…", supper, goodbye. Villagers (Lisle, Gaunt and the eleven townsfolk of world step 4e who have no hearts) get the same conversation with no bond. |
| The selector | `Talk` in `src/systems/talk.js` | Picks the best line for this person now: beats, reactions, situational lines, small talk, greetings, barks, topics (section 8). |
| Facts | `src/systems/facts.js`, checked by `passes(when, facts)` in `talk_schema.js` | One snapshot of the moment: time, weather, place, story, flags, quests, hearts, mood, festival, open districts, what this person knows. |
| Memory and gossip | `src/systems/memory.js` | A capped log of news (23 kinds, `NEWS_TYPES`), who saw it, and when each person hears it (section 4). |
| Moods, the week, festivals, pacing | `src/systems/life.js`, `src/data/calendar.js` | The morning mood roll, weekly routines (`week` in `npcs.js`), festival days, and at most one big beat a day. |
| Out loud | `src/systems/voices.js` | Barks as you pass and exchanges between people standing together. |
| Heart events | `src/data/talk/_events.js`, `Bonds.dueEvent` / `eventStatus` | Four slots each at 3/5/7/10 hearts; locked slots wait for their chapter (section 12). |
| The lines | `src/data/talk/<person>.js`, `_exchanges.js`, `_town.js`, `_supper.js`, `_events.js`, `_remarks.js`, and `hearts/<person>.js` for the romance road | All data. `npm run lint:talk` checks them (section 14). |
| Dialogue window | `src/ui/dialogue.js` | Line formats: `[speaker, text]`, `[speaker, text, voiceUrl]`, `{ choice: [{ label, then, fx }] }`, `{ fx }`. `{name}` becomes the player's name. Voiced Chapter 1 lines find their clips by `"speaker:text"`; new lines have none and play with typing blips. |
| Debug overlay | `src/ui/talk_debug.js` (dev server only, F8) | Facts, mood, beats and why each line can or can't play (section 14). |
| Save | `save.talk`, `save.bonds[id].events`, `save.festivals` | Section 11. |

### Built in step 1

| File | What it is |
|---|---|
| `src/systems/talk_schema.js` | The fact list (with types and allowed values), the `when` rules, the allowed fields, the future-chapter flags and the spoiler word list. No imports, so the game and the lint script share it. |
| `src/systems/memory.js` | The memory log, gossip (`knows`), when each flag was set, and `talkSave()`, which creates `G.save.talk` on first use |
| `src/systems/facts.js` | Builds the facts snapshot |
| `src/systems/talk.js` | The selector: beats, reactions, situational, small talk, greetings, barks, "Ask about…" and topic-specific follow-ups |
| `src/data/talk/` | One file per person (`mira`, `garrick`, `lio`, `tobin`, `sable`, `wren`, `hollis`, `pell`), `_town.js`, `_exchanges.js`, and `index.js`, which lists them |
| `src/ui/talk_debug.js` | The F8 overlay (dev builds only) |
| `tools/talk_lint.mjs` | `npm run lint:talk` |

- `Bonds.talk` keeps its quest-hook and heart-event branches, then runs the new conversation (section 10). `linesFor` is gone. The heart-tier lines from `npcs.js` are now `smalltalk` in each person's file, word for word, with `'npc.hearts'` conditions that keep the tiers exclusive as before (`[0, 1]`, `[2, 3]`, `[4, 5, 6]`, `'>=7'`).
- Villagers (Wren, Hollis, Pell) still aren't bondable. Talking to one plays `Talk.pick(id, 'bark')`; their barks moved from `VILLAGERS` into their talk files. (Step 2 replaced this with a full conversation; see below.)
- The first-meeting intro inside a quest hook takes its second line from small talk only (`'small'`), never a beat.
- Memory already logs boss kills, rank-ups, level-ups, builds and passing out (as `faint`). The other news types in section 4 are recognised but not emitted yet (step 2; now done, see below).
- Gossip timing and `npc.knows` are built (they were step 3). Morning mood was built in step 3 (below).

### Built in step 2

**Content.** About 290 new lines (346 ids in all) in the eight talk files, plus 14 exchanges in `_exchanges.js`. Each person has dated beats (birthdays, the Whitlocks' cow, Kit and the hammers, Agathe's birthday, the Seedfair) and beats anchored to quests and flags (`q_register`, `q_faces`, `q_tremor`, `warden_defeated`, `ch1_done`), with `missed` versions in the past tense. Gated beats wait for hearts (main five) or for `npc.talks` (villagers). Reactions cover every news type the game emits, situational lines cover weekdays, weather, hour, place, low HP and the weapon you carry, and there are greetings (away, late, a second visit the same day, first meeting for Wren, Hollis, Pell and Sable), "Ask about" opinions and barks.

**Engine changes:**
- **Villagers converse.** Wren, Hollis and Pell now get the same conversation as the main five (`Bonds.converse(npc, id, speaker, { bond: false })`): greeting, main line, then a menu with "Ask about…" and no gift. They speak as their entity id (`v_wren`), their talk id is `wren`. Their old barks moved into `smalltalk` with the same ids; `wren_bark_1` (the tremor) now stops once the rift is closed.
- **First meetings.** `converse` treats the first meeting as unmet when picking the greeting, so a `'npc.met': '!'` greeting plays. The "I'm Garrick Vane." prefix is only added when there's no greeting.
- **Beat pacing.** At most one new beat per person per day. When several are ready, dated beats (those with `opens`) go first, soonest to close first; then missed beats; then gated beats in file order. A missed beat that's still untold 7 days after its window closed (`MISSED_DAYS` in `talk_schema.js`) lapses and is never told.
- **`opens: { quest, days }`** opens a beat a number of days after a quest was completed (the day is recorded as `flagDay['q:<id>']`). The lint script checks the quest exists.
- **New facts:** `you.pet` (`cat`, `dog`, `rabbit` or `null`, the pet that's out) and `npc.talks` (conversations before this one; villagers have no hearts, so their gated beats use it).
- **News kinds as built** (`NEWS` in `memory.js`): `kill` (bosses only, size 3), `rank` (3), `levelup` (1), `home` (house upgrade, 2) and `build` (anything else, 1), `collapse` (passing out at 02:00, 2), `faint` (falling in combat, 2), `koi` (2) and `catch` (other fish, 1), `gift` (1), `dice_win` (2 if the stake was 100 or more, else 1) and `dice_loss` (1), `trial` (first clears only, 2), `gate` (2 the first time, else 1), `find` (rare or legendary appraisals only, 2), `pet` (adoption, 2), `quest_done` (1). `festival`, `story` and `recruit` are recognised but nothing emits them yet.
- **New emitters:** `dice` (`panels.js`, `{ won, stake }`), `adopt` (`panels.js`, `{ pet }`), `appraise` (`panels.js`, `{ item, rarity }`), `trial_clear` (`trials.js`, `{ id, name, first }`), `gate_clear` (`gates.js`, `{ id, rank, first }`), `gift` (`Bonds.give`, `{ npc, item, pref }`), `quest_done` and `flag` (`Quests.complete`), and `faint` now carries `{ where, gate, boss }` (`playerDown` in `game.js`). `catch` was already emitted (`game.js`, `{ id }`).

### Built with the house: supper

Supper is not one of the steps in section 15. It was built with the player's house (`HOUSE_PLAN.md` §4, 2026-12-13) and leans on the talk system in the places below. The engine is `src/systems/supper.js`; the words are in `src/data/talk/_supper.js`. Text only.

**Where it meets a conversation** (`Bonds.talk` and `Bonds.converse` in `bonds.js`):
- **Asking.** The menu of anyone at 3 hearts or more gains "Come to supper tonight?" while `Supper.canAsk(id)` holds: the house is mended, it is before 18:00, they have not been asked today and a seat is free. Villagers (no gift, no bond) never get it.
- **Saying no.** `Supper.ask` refuses for a weekday routine (`SUPPER.routine`, today only Tobin's chess on Hearth-day) and for a `busy` mood. Moods are rolled each morning since step 3, so a busy day refuses too.
- **Waiting.** From 18:00 to 21:00 a guest who has not been served stands at the `homestead_gate` waypoint, whatever their schedule says (`npc.js`), and sits at the table once you are indoors. Talking to them then gives one line through `Supper.greet` and no menu: no gift, no "Ask about", no beats. A quest hand-in still comes first.
- **Stood up.** Someone asked and not served says one wry line at the head of their next conversation, within two days (`Supper.takeStood`).

**What it adds to memory.**
- A news kind, `supper` (size 2), recorded only when there was company. The guests are its witnesses, so they react the next day as `saw` and the rest of the town by gossip as `heard`. It is missing from the list of news kinds under step 2 above.
- Reactions in the talk files: `<id>_react_supper_came` and `<id>_react_supper_heard` for Mira, Garrick, Lio and Tobin; `sable_react_supper_came` only (she hears only big news); `wren_react_supper`, `hollis_react_supper` and `pell_react_supper` for hearing of it. Thirteen lines in all.
- Two events: `supper` (`{ guests, dish }`) and `hosted` (`{ id, first }`, once for each guest). Keepsakes listen for `hosted` (`src/systems/keeps.js`).
- No new facts. A line cannot yet ask "has this person eaten at your house": that is in `save.home.hosted`, which `facts.js` does not read.

**The supper file** (`_supper.js`, 292 lines). Each of the five people who can come (Mira, Garrick, Lio, Tobin, Sable) has: `accept`, `busy`, `arrive`, `seated`, `alone` (noticing they are the only guest), `stood`, four `taste` lines, and three `private` scenes by heart band (3–4, 5–6, 7 and up). Shared: `pairs` (two scenes for each of the ten pairs, taking turns), `tobinFirst`, `narr`, `routine`, and the stand-ins `any` and `pairAny`, which anyone without lines of their own falls back to. Dish reactions use the gift tastes (`Bonds.pref`) and the Bonds tab learns them as it does for gifts.

**Lint** (`tools/talk_lint.mjs`): the shape of every entry, who may speak in a scene, scene lengths, pair keys, a warning for any pair of people with entries that has no scenes, a note for any bondable person with no entry, and the spoiler check on every line.

**Save data** (all under `save.home` unless noted): `supper` (today's plan: `day`, `guests`, `served`, then `dish`, `came` and `fed`), `hosted` (count for each person), `stood` (who was stood up, and the day they may say so), `pairSeen` (which of a pair's two scenes is next), `tobin` (`due` or `done`, for his first supper), and `save.fed` (what last night's supper gives today).

**What the remaining steps should know.**
- **Step 3, mood.** Built: `busy` refusals happen now. Every person has two `busy` lines.
- **Step 5, the week.** `SUPPER.routine` is a hand-kept copy of one weekday routine. When weekday schedules are data, refusals should read from them. Nothing stops a supper on a festival evening.
- **Step 6, heart events and new bondables.** Wren, Hollis and Pell will need entries and pair scenes; until then they would play the stand-ins. The private scenes were written to stop short of each person's events at 5 and 7 hearts. Two of those events belong near supper: Mira's at 5 is "at the fountain after supper" (`story/characters.md`), and Tobin's at 5 is Bram's chessboard, which belongs in the house.
- **Every chapter.** All of supper was written for Chapter 1's knowledge. A later chapter's talk content needs supper lines to match: at the least new `private` scenes and pair scenes, and a look at what `alone` and `seated` say once people know more.

### Built in step 3: the morning mood

**Engine** (`src/systems/life.js`, new):
- **When it rolls.** Every morning (`newday`), each person with a talk file gets `bright`, `fine`, `low` or `busy`. The mood is stored in `save.talk.mood`, and the day it was rolled in `save.talk.moodDay`. `Life.ensure()` rolls if today's moods are missing (an old save, or the first talk after loading); `Facts.build` and `Supper.ask` call it.
- **What weights the roll.**
  - **Temper.** A new top-level `temper` in each talk file: a weight per mood, plus an optional weather lean such as `rain: 'bright'`, which adds 3 to that mood on such a morning. Anyone without a temper uses the town default (`bright 2, fine 5, low 1, busy 1`).
  - **A beat's `feel`.** A new beat field: for two days after the beat is told it adds 4 to that mood. No beat has one yet.
  - **A gift loved yesterday** adds 3 to bright.
  - **The story.** `G.story.moodLean(id)` in `story2.js`: from the third day of the cold in Chapter 2 until the grate is mended, everyone leans low.
  - **Chance**, seeded by the day and the person, so reloading gives the same mood.
- **Gifts change today's mood.** A loved gift makes them bright at once; a disliked one turns a bright day fine.
- **Mood is never shown.** It picks greetings and lines that have a `mood:` field, and a busy person turns down supper.
- **Debug overlay (F8).** Shows today's mood and the weights behind it. "Next mood" steps through the four.
- **Lint.** Checks `temper` (known moods, weights of 0 or more, weather leans) and `feel`, and warns about any file without a temper.

**Gossip** was already built in step 1 and needed no change. Someone who saw a thing knows it at once; anyone else hears after their `gossipDelay` (a day sooner for size-3 news). So Tobin (delay 1) brings up your dice win the next day, not the same night. Sable and Thessaly hear only big news (`gossipMinSize: 3`).

### Built in step 4: out loud

**Engine** (`src/systems/voices.js`, new; `Voices.update` runs every frame from `Game.update`):
- **Floating lines.** Walk within 2.5 tiles of someone who isn't in a conversation, a scene, a seat at your table or an exchange, and they may say a line from `barks` (or their current beat's `bark`) in a speech bubble over their head for about 3 seconds.
  - Each person barks at most once every 90 real seconds, and only one bark shows at a time.
  - Barks go through `Talk.pick(id, 'bark')`, so cooldowns and the last-resort rule apply as before.
- **Exchanges.** Checked every 1.5 seconds. An exchange plays when everyone who speaks in it stands at its `where` (their schedule puts them there and they are within 2.2 tiles of it), its `when` holds for the first speaker, and you are within 6 tiles.
  - It plays one line at a time over each speaker, between 1.7 and 4.5 seconds depending on length. The speaker and the one they answer turn to face each other. Those in it stand still (`npc.chatting`).
  - At most one exchange per pair a day, and each exchange has its own cooldown (`cooldown`, default 5 days). The most specific `when` wins. All of this is recorded in `save.talk.exchanges`.
  - Walking away fades it but doesn't stop it. Talking to one of them stops it, and your conversation starts as usual.
- **While paused** (a dialogue, a menu, a scene) the bubbles hide and wait. A new map clears everything.
- **The bubbles** are `.says` / `.say` in `ui.css`, under the dialogue box, with a smaller size on phones.
- **People who share a spot no longer stand on one point.** `NPC.slotAt` gives the first to arrive the waypoint itself and the rest free places around it, skipping walls and water. This was needed for the fountain regulars, who used to be drawn on top of one another.

### Built in step 5: the week

**Engine:**
- **Routines** (`Life.schedule` in `life.js`, called by `npc.js`). Today's schedule for a person is the first of these that applies:
  - a held festival's entry in their `fest`;
  - their weekday's entry in `week`;
  - their everyday `schedule`.

  An entry is a plain schedule, or `{ when, at }`, or a list of those (the first whose `when` holds wins). A routine's `when` may test flags, quests, `story.chapter`, `time.weather`, `time.festival` and `town.open.<district>`. Choices are cached per person per hour, and the cache drops on a new day, a flag or a quest. The spec's original `{ days: [...] }` blocks inside `schedule` were not used: `week` (which Percy already had) does the same job.
- **The calendar** (`src/data/calendar.js`, new): the nine festivals of `story/world.md` §7 with their dates and state.
  - `kept` (Harvest Weigh, Quiet Day) and `quiet` (Lanternfall) are held every year.
  - `lapsed` and `replaced` ones are held only once restored in `save.festivals` (the Board side story, not built).
- **New facts.** `time.festival` is the festival held today. `time.festivalDay` is the festival whose date today is, held or not. `town.open.<district>` says whether a district is open (`Life.districtOpen`, the town map's own rule).
- **Festival mood.** Everyone leans bright (+8) on a held festival.
- **Yearly beats.** `opens: { yearly: 'Spring 14' }` opens on that date every year. The beat's state, and any slide, is kept per year under `<id>@<year>` (`beatKey` in `talk.js`).
- **Pacing.**
  - A big beat (`size: 3`) can't be told on a day another big beat was told (`save.talk.bigBeatDay` and `bigBeatId`).
  - Each morning `Life.pace()` lets only the first big clock beat opening today keep its day; the others slide a day, window and all (`save.talk.slide`).
  - At most one new beat per person a day, as before.
- **Lint.**
  - Every routine's waypoints exist in the town map, its hours go up, and its `when` is valid.
  - `week` keys are weekdays and `fest` keys are festivals.
  - Yearly dates must read like 'Spring 14'.
  - The exchange meeting check reads `{ when, at }` routines.

### Built in step 6: heart events and bondables

**Engine:**
- **Heart events moved out of `npcs.js`** into `src/data/talk/_events.js` (`EVENTS`): a list per person, one slot at each of 3, 5, 7 and 10 hearts, in heart order. An event is `{ id, hearts, when?, lines, reward? }` or a locked slot `{ id, hearts, locked }`.
  - Several entries with the same `hearts` are variants: the first whose `when` holds plays (before and after a chapter, or the Gardens open or shut).
  - `locked` says what the slot waits for (`'Chapter 5'`, `'hearthbond'`). The chapter that tells it replaces the slot with lines.
- **`Bonds.dueEvent(id)`** gives the scene that plays the next time you talk to them. Only the first slot not seen is a candidate. It waits while you are short of its hearts, while it is locked, or while none of its variants' `when` holds; nothing after it jumps the queue. Quest business still comes first, then the heart event, then everything else.
- **Save:** `bonds[id].events = { 3: day, 5: day, … }`. On load, `eventDone: true` (an old save's one heart event) becomes `events[3] = true`. `eventDone` is still set, so an older build reading the save sees what it expects.
- **Bonds tab:** "✦ 2 of 4 heart stories · next at 7 hearts", or "the next waits for the story to move on" at a locked slot (`Bonds.eventStatus`).
- **Wren, Hollis and Pell are bondable.** They moved from `VILLAGERS` into `NPCS` with names, titles, colours and gift tastes from `story/townsfolk.md`, and keep their routines. `rainIndoors: true` keeps them indoors in the rain, as villagers. A save that has talked to them counts them as met; their bond starts at 0 hearts.
- **Voice index:** `tools/build_vo_index.mjs` reads the voiced 3-heart scenes from `_events.js` and skips scenes written as functions (Chapter 2, unvoiced). Its output is unchanged.
- **Lint:** checks every event's fields, id (`<person>_heart<n>[...]`), heart order, speakers, rewards, `when`, text and spoilers (with the person's `hideUntilFlag`). It warns about a missing slot or a person with no events.

**Content:**
- **46 slots: 23 written (232 lines), 23 locked.** Every 10-heart slot was locked as `hearthbond`, because what a Hearthbond does was not decided. As of step 4g (2026-12-17) the 10-heart vow is written for the eleven women on the romance road (`src/data/talk/hearts/`, `WORLD_PLAN.md` §7) and still locked for everyone else. With the world plan's people the lint now counts 95 slots for 19 people, 29 of them locked, and 721 lines (2026-12-18).
- **Written:**
  - Mira 5 (her ledger at the fountain), Mira 7 (the locket opens by itself).
  - Garrick 5 (his letters on the tavern mantel, told at the forge; before Chapter 5).
  - Lio 5 (the dawn walk and the tea on the stone).
  - Tobin 5 (Bram's opening; waits for the chessboard and lantern of Chapter 2), Tobin 7 (he paid the taxes).
  - Sable 3 (the memorial at dawn, or over the Gardens wall while the Gardens are shut).
  - Wren 3 (the Book of Tremors), Wren 5 (look for Corrie; before Chapter 4).
  - Hollis 3 (the shield), 5 (the night he froze, his own part only), 7 (why every son is Hollis; opens the question, answers nothing).
  - Pell 3 (the sketchbook), 5 (why they rewrite the fairs; after the grounds sink in Chapter 2), 7 (Marten's first verse).
  - Percy 3 (the broken sword), 5 (the Assay nightmare; Arc I), 7 (six drafts of a letter home).
- **Locked for a chapter:** Garrick 5 after and 7 (Chapter 5); Lio 7 (Chapter 6); Sable 5 and 7 (Chapter 6, her forgetting); Wren 5 after (Chapter 4, Corrie's letter) and 7 (Chapter 5); Percy 5 after (Chapter 4, the bought rank); Thessaly 3, 5 and 7 (Chapter 4).
- **Supper** (`_supper.js`): entries for Wren, Hollis and Pell, their Hearth-day refusals in `routine`, and 24 new pairs (45 in all). Their private scenes stop short of their 5 and 7 events.
- **Keepsakes:** Wren's Old Kingdom coin (mantel), Hollis's mended jug (windowsill, which now has one look-at for both things on it), Pell's drawing of the house (wall).

---

## 3. Architecture

```
game events ──► Memory ──► Facts ──► Selector ──► Delivery
 (Events bus)    log of      one        picks the     conversation · floating line ·
                 what        snapshot   best line     NPC-to-NPC exchange
                 happened    per talk   from content
                     ▲                      │
                     └──── Life ◄───────────┘
            mood each morning · gossip spreading ·
            beat pacing · calendar · what was said
```

| Module | File (new) | Job |
|---|---|---|
| **Memory** | `src/systems/memory.js` | Listens to events and keeps a capped log: what happened, when, where, how big, who saw it |
| **Facts** | `src/systems/facts.js` | Builds one flat snapshot of everything a line can test, for one NPC at one moment. The fact names are declared in `src/systems/talk_schema.js`. |
| **Content** | `src/data/talk/<npc>.js`, `src/data/talk/_exchanges.js`, `src/data/talk/_town.js` | All lines, written by hand |
| **Selector** | `src/systems/talk.js` | Given an NPC and a delivery type, returns the best line |
| **Life** | `src/systems/life.js` | Morning mood rolls, gossip spreading, beat pacing, weekday routines, festival days |
| **Delivery** | `bonds.js` (conversation), `ui.js` (floating lines), `life.js` (exchanges) | Shows the line |
| **Tools** | debug overlay in `src/ui/`, `tools/talk_lint.mjs` | Shows why a line was chosen; catches broken content |

`Bonds.talk` stays the entry point. Its quest-hook and heart-event branches stay as they are; only the "one line from `linesFor`" part is replaced by the selector and the new conversation flow.

---

## 4. Memory

Listens to the events above, plus new ones the game needs to start emitting (one `Events.emit` each). *As built in step 2, the data and news kinds differ a little from this table; see* Built in step 2 *at the end of section 2.*

| New event | Emit where | Data |
|---|---|---|
| `catch` | fishing success, `game.js:345` | `{ fish }` |
| `gift` | `Bonds.give` | `{ npc, item, pref }` |
| `dice` | tavern dice result | `{ won, amount }` |
| `trial_clear` | `src/systems/trials.js` | `{ id, first }` |
| `gate_clear` | `src/systems/gates.js` | `{ rank }` |
| `appraise` | the appraiser panel | `{ item, rarity }` |
| `quest_done` | `Quests.complete` | `{ id }` |
| `faint` | falling in combat or passing out | `{ where }` |
| `festival` | when a festival day runs | `{ id }` |
| `story` | each side-story or chapter step (`ss_<story>_<step>`, `ch<N>_*`) | `{ id }` |
| `recruit` | moving day (`story/recruitment.md`) | `{ who }` |

**A memory entry:**
```js
{ id: 'm184', type: 'dice', data: { won: true, amount: 300 }, day: 23, min: 1310,
  place: 'tavern', size: 2, seenBy: ['rusk', 'calder'] }
```
- **`size`**: 1 small (a minnow), 2 notable (a big dice win, a gate cleared), 3 big (a boss, a rank up, a festival, a recruit). Each event type has a default size in `memory.js`; data can raise it (a koi is 2, a first trial clear is 2).
- **`seenBy`**: NPCs on the same map within about 8 tiles when it happened. Everyone else can only hear about it.
- **Not everything is logged.** Only types some line reacts to. Gathering wood isn't news.
- **Cap:** keep the last 200 entries, but never drop a size-3 entry younger than 30 days.

---

## 5. Facts

`facts.js` builds a flat object for one NPC at one moment. **Every fact name is declared in one list** (`FACTS` in `src/systems/talk_schema.js`) with its type, so the lint script can catch a typo in a line instead of the line silently never playing. As built:
- `time.hour` runs from 6 to 25, because the day ends at 02:00: 1 AM is 25, so `'>=23'` still holds after midnight.
- `time.day` is the day of the season (1–30). `time.dayCount` (added) is days since the game began.
- `npc.met` (added) is whether you've met them.
- `npc.knows.<type>` only looks at news from the last 14 days.
- An unstarted side story reads as `ss.<story>: 0`.
- `town.residents` is left out until recruitment exists to count.

| Fact | Example | Notes |
|---|---|---|
| `time.hour`, `time.weekday`, `time.season`, `time.day`, `time.year` | `20`, `'Hearth'`, `'Spring'`, `27`, `1` | From `Time` |
| `time.weather` | `'rain'` | `sun`, `cloud`, `rain` |
| `time.festival` | `'kindling'` or `null` | From the calendar (`story/world.md`) |
| `place.map`, `place.spot` | `'town'`, `'fountain_side'` | The NPC's map and nearest schedule spot |
| `story.chapter`, `story.arc` | `3`, `1` | Highest chapter started |
| `flag.<id>` | `flag.ch1_done: true` | Any save flag |
| `ss.<story>` | `ss.rusk_nell: 4` | Side-story step reached (`story/side_stories.md`) |
| `quest.<id>` | `'active'`, `'done'` | |
| `you.rank`, `you.level`, `you.hpPct`, `you.gold`, `you.home`, `you.weapon` | `'E'`, `7`, `0.3`, `540`, `2`, `'iron_sword'` | |
| `you.brought` | `6` | People you've recruited (`story/recruitment.md`) |
| `npc.hearts`, `npc.mood`, `npc.awayDays` | `4`, `'bright'`, `5` | `awayDays`: days since you last talked to this NPC |
| `npc.beat` | `'calloway_asks'` | The NPC's current story beat |
| `npc.knows.<type>` | `npc.knows.dice: 'heard'` | `'saw'`, `'heard'` or absent, for the most recent memory of that type |
| `npc.saidToday`, `npc.giftToday` | `true` | |
| `you.courting.<id>` | `true` | Another character can comment on an active courtship. Check separately that they know about it. |
| `town.festivalsRestored` | `4` | `town.residents` waits for recruitment |

Facts are computed only when needed (a talk, a floating-line check, an exchange check), never every frame.

---

## 6. Content

One file per NPC, plus a shared file for exchanges and one for town-wide lines. **Lines are always written whole.** No sentence assembly from fragments.

### Conditions
A `when` object. Every key must be satisfied.
```js
when: { 'time.weather': 'rain', 'npc.hearts': '>=3', 'flag.ch3_done': true, 'time.season': ['Spring', 'Summer'], 'ss.rusk_nell': '<5', 'npc.knows.dice': 'heard' }
```
- A plain value means equals. A string starting with `>=`, `<=`, `>`, `<` or `!=` is a comparison. An array means any of these. `'!'` means the fact is absent or false.
- No functions in content files, so everything stays lintable. If a condition can't be expressed, add a fact.

### A line
```js
{ id: 'garrick_rain_1', when: { 'time.weather': 'rain' }, say: "Rain's good for the forge. Keeps the yard cool. Nothing else good about it." }
```
Optional fields:
- `more: [[playerLine, reply], …]` gives each optional follow-up a line the player can choose. The menu shows that line, then the NPC says the reply. Each line must make sense with what the player already knows, even if they resume the topic later. Use a `then` scene with `choice` for alternate answers to a direct question.
- `then: [..]` — a full dialogue scene in dialogue.js format, when one line isn't enough
- `once: true` — never repeats
- `cooldown: 7` — days before it can play again (default 7 for main lines, 2 for barks)
- `weight: 2` — preference among equally good matches
- `sets: 'flag_id'` — sets a flag when shown
- `mood: 'bright'` — only in that mood

### A full NPC file
```js
// src/data/talk/garrick.js
export default {
  id: 'garrick',
  gossipDelay: 3,                 // days before he hears what he didn't see (section 9)

  // Story beats: his own life moving forward (section 7).
  beats: [
    { id: 'calloway_asks', opens: { flag: 'ch2_started', days: 2 }, closes: { days: 6 },
      say: "Commander from the capital wants me teaching at her Academy. Told her I don't train for the Bureau.",
      more: [
        ["What did she say to that?", "She said I'd be teaching the kids, not the Bureau. Annoying woman. Probably right."],
        ["Any advice for me?", "Your elbow's still out. Saw it from across the plaza."],
      ],
      missed: "Calloway came round twice while you were off somewhere. Asked me to teach. I said no. Twice.",
      bark: "Academy. Hmph." },
    { id: 'first_flame', gate: { 'ss.the_board': '>=2', 'flag.ch3_started': true },
      say: "Pell says the Kindling needs a first flame. Mine's the oldest fire in town. They can have it.",
      bark: "Oldest fire in town, this." },
  ],

  // Reactions to things he saw or heard about.
  react: [
    { id: 'garrick_gate', when: { 'npc.knows.gate_clear': ['saw', 'heard'] },
      say: "Heard you cleared a gate. Bring me the blade after. It'll want looking at." },
    { id: 'garrick_faint', when: { 'npc.knows.faint': 'heard' },
      say: "Hunter carried you in again, I hear. Elbow in. I keep telling you." },
  ],

  situational: [
    { id: 'garrick_rain_1', when: { 'time.weather': 'rain' }, say: "Rain's good for the forge. Keeps the yard cool. Nothing else good about it." },
    { id: 'garrick_hurt', when: { 'you.hpPct': '<0.35' }, say: "You're bleeding on my anvil. Hospital. Now." },
    { id: 'garrick_emberday', when: { 'time.weekday': 'Ember', 'time.hour': '<12' }, say: "Ember-day. Big forge. Talk fast." },
  ],

  greet: [
    { id: 'garrick_away', when: { 'npc.awayDays': '>=5' }, say: "Thought you'd gone back east." },
    { id: 'garrick_late', when: { 'time.hour': '>=23' }, say: "Bit late for a social call." },
  ],

  // Today's heart-tier lines from npcs.js move here as small talk, unchanged.
  smalltalk: [ /* { id, when: { 'npc.hearts': '>=4' }, say } */ ],

  // "Ask about…" topics and his opinions of people.
  about: {
    tobin: [{ id: 'garrick_about_tobin', say: "Tobin feeds me. Don't tell him I know he does it on purpose." }],
    sable: [{ id: 'garrick_about_sable', when: { 'flag.ch3_done': true }, say: "Dropped off a roof into a fight that wasn't hers. Don't tell her I said it was well done." }],
  },

  barks: [
    { id: 'garrick_bark_1', say: "Elbow in." },
    { id: 'garrick_bark_2', when: { 'time.hour': '>=19' }, say: "Forge is banked. Go home." },
  ],
};
```

### Exchanges (`_exchanges.js`)
Two to four lines between NPCs who are in the same spot at the same time.
```js
{ id: 'x_fountain_eaten', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
  lines: [['tobin', "You eat today?"], ['garrick', "Yes."], ['tobin', "Liar."], ['garrick', "...Is there stew?"]] }
```

### Town lines (`_town.js`)
Shared pools any townsperson can use: festival-day lines, the day after a big event, weather. Each line lists which NPCs may say it, or `'any'`.

---

## 7. Story beats

Beats are how each person's life moves forward. There are two kinds:

- **Clock beats** happen whether you're there or not. `opens` says when (a flag and/or a number of days after it, or a calendar date). `closes` says when it's over. If you didn't talk to them in that window, the beat is marked **missed**, and next time you talk they tell you the `missed` version, in the past tense. This is the single strongest "they have lives without you" effect.
- **Gated beats** wait for you. `gate` is a condition (hearts, a side-story step, a quest). The personal moments go here, so nobody misses them.

Every beat has a main line, two or three `more` follow-ups, a `missed` version (clock beats) and a `bark`. A missed beat is told once, then it's done.

**As built:** `opens` is `{ flag, days }` (days after the flag was first set) or `{ day }` (an absolute day, 1 = the first morning). `closes` is `{ days }` after opening, `{ day }`, or `{ flag }`; a clock beat without `closes` stays open until told. A beat may also have `when`: it can only be told while that holds, but its window keeps running. Flags set before the talk system existed count from the day it first sees them, so old saves get their beats fresh instead of all missed at once. When several beats are ready, dated ones (with `opens`) go first, soonest to close first, then missed ones, then gated ones in file order, so write gated beats in story order. Only one new beat per person per day. `opens` can also be `{ quest, days }` (days after a quest was completed). A missed beat lapses untold 7 days after its window closed (`MISSED_DAYS`).

**Where the beats come from:** each main character's beats follow their row in the table at the end of `story/main_story.md`, and everyone else's follow their "Their story" and the season table in `story/townsfolk.md`. Side-story steps (`ss.<story>`) gate most townsfolk beats.

**Chapters not built yet:** a beat anchored to a flag that doesn't exist never opens, which is safe. **Rule: every chapter ships with its talk content.** When a chapter is built, its beats for everyone in town are written in the same change.

**After the story:** the Reclamation has no chapters. Beats there anchor to seasons, Returns, recruits and side stories, and evergreen lines keyed to season, weather and weekday keep everyone talking. Nobody "runs out".

---

## 8. The selector

`Talk.pick(npc, kind)`, where `kind` is `'main'`, `'small'` (small talk only), `'greet'`, `'bark'` or `'about:<id>'`. *As built (world step 4c, 2026-12-16): also `'remark'`, the barks in `_remarks.js` (what is plain to see: hurt, late, a new weapon, an animal), which the floating lines try first three times in four; and the fact `you.newWeapon`. World step 4d (2026-12-17) adds `you.company`, the friend walking with you.* The menu reads the next pair with `Talk.followUp(npc)`. Choosing the player's line consumes the reply with `Talk.more(npc)`.

For a main line it checks these groups **in order** and takes the first group that has a playable line:

1. **Quest hook:** unchanged, still `Quests.talkHook`.
2. **Heart event:** unchanged for now (see section 12 for extending to 3/5/7/10).
3. **Story beat:** a beat that's open and not yet told, or a missed beat not yet told.
4. **Reaction:** a memory this NPC knows about and hasn't reacted to yet, newest and biggest first.
5. **Situational:** matches the moment (weather, festival, your HP, time, place).
6. **Small talk:** heart-tier lines, opinions and evergreen lines.

**Within a group:**
- Drop lines whose `when` fails, `once` lines already said, and lines inside their cooldown.
- The most specific line wins: the one whose `when` tests the most facts.
- Then the highest `weight`.
- Ties are broken by a seed of `(day, npc, talkCount)`, the same formula the old code used, so reloading a save doesn't change the line.
- **Last resort:** if every small-talk line (or bark, or "Ask about" answer) is on cooldown, the one said longest ago plays rather than nothing. Greetings have no last resort: no greeting is fine.
- Reactions have no cooldown by default; each piece of news can only be reacted to once per person anyway.

**Recording:** the chosen line's id and day go in `save.talk.said`, beats go in `save.talk.beats`, and reactions mark the memory as reacted-to for that NPC.

Lines can use `{name}`. It works because dialogue already runs `sub()`.

---

## 9. Life between conversations (`life.js`)

**Mood.** Rolled each morning (`newday`) for every NPC: `bright`, `fine`, `low` or `busy`. Inputs:
- their base temperament (Lio leans bright, Garrick leans fine);
- the weather (some like rain);
- their current beat (some are sad weeks);
- yesterday's gift (loved lifts mood);
- festivals (everyone's bright on a festival);
- a little chance.

Mood picks greetings, some lines (`mood:` field) and gift reactions. It's never shown as a number.

**Gossip.** An NPC knows a memory if they saw it, or once `gossipDelay` days have passed since it happened. Size-3 events spread a day faster. Lines can tell the two apart with `npc.knows.<type>: 'saw'` versus `'heard'` ("Rusk says you…").

| Fast (1 day) | Normal (2 days) | Slow (3 days) | Barely |
|---|---|---|---|
| Wren, Tobin, Sully, Jory, Rusk, Agathe | Mira, Lio, Nell, Pell, Goldie, Linnet, Prue | Garrick, Hollis, Calder, Otti, Bastian | Sable, Thessaly (they hear only size 3) |

**Pacing.** Each morning, `life.js` spreads beat openings so that at most **one size-3 beat** opens per day across the whole town, and no NPC has more than one new beat a day. A clock beat that's due on a crowded day slides to the next free day, and its window slides with it.

**Weekday routines.** The schedule format gains an optional weekday filter, so routines from `story/townsfolk.md` ("Sun-day: market", "Root-day: the Soakers") become real:
```js
schedule: [[6, 'forge_front'], [12, 'plaza_w'], [19, 'fountain_side'], [21, 'forge_front'],
           { days: ['Sun'], at: [[9, 'market'], [12, 'forge_front']] },        // Sun-day: ore at the market
           { days: ['Hearth'], at: [[8, 'pond'], [18, 'tavern']] }]             // Hearth-day: fishing, then the tavern (after Ch 5)
// 'market' and 'tavern' aren't waypoints yet: add spots to m.waypoints as routines need them.
```
A weekday block can carry `when:` (same syntax as lines), so Garrick only goes to the tavern after Chapter 5.

**Festival days.** On a festival date (if that festival is restored: `story/side_stories.md`, *The Board*), everyone's schedule is replaced by the festival's, and the `_town.js` festival lines take over small talk.

**Recruits.** A `recruit` memory is size 3. For a week everyone has something to say about the newcomer, and the newcomer has a first-week beat set ("Where does everybody buy bread?").

---

## 10. Delivery

### A conversation
Selecting an item on the hotbar or choosing **Hold as gift** in Items changes the interaction with a bondable character to **Give**. The prompt names the item and recipient. Active quest conversations, ready deliveries and guests waiting for supper take priority. When the prompt says **Talk**, the conversation follows the usual rules and no gift is given. A successful gift takes one item and clears the selection. It counts separately from daily talk.

An ordinary conversation follows this order.
1. **Greeting**, only when something stands out (you've been away 5+ days, it's late, you're hurt, it's a festival). Otherwise skip it.
2. **One main line** from the selector.
3. **A menu:**
   - **Follow-up.** Show the next player line from `more` only while the topic still applies. A beat can carry over to the next day. Other follow-ups expire overnight.
   - **Ask about…** opens a list of people (and later places) this NPC has opinions on. Topics appear as hearts grow: everyone at 0, closer friends at 2, personal topics at 4.
   - **Goodbye.**

**Talking again the same day** gives a short line ("Back already?", in their voice, from `greet` with `'npc.saidToday': true`) and the menu, not a new main line. If they have no such line available, they say a main line as before. Bond points still come once a day, as now.

### Floating lines (barks)
- When you walk within about 2.5 tiles of an NPC who isn't busy, a short line appears above their head for about 3 seconds. Use the `floats` pattern in `ui.js:114`, following the NPC.
- Each NPC can bark once per 90 real seconds, and only one bark shows on screen at a time.
- Barks come from `barks` plus the current beat's `bark`.
- They don't pause the game or open the dialogue box.

### NPC-to-NPC exchanges
- Checked on each `hour` event and when an NPC arrives at a spot. If two or more NPCs from an exchange's `who` share its `where`, `when` matches, and the player is within about 6 tiles, the lines play as floating speech above each speaker in turn, about 2.5 seconds each.
- At most one exchange per pair per day, and each exchange id has its own cooldown (default 5 days).
- Walking away doesn't stop it, but it fades. Talking to one of them starts your conversation normally.

The schedules already overlap:
- Garrick, Tobin and Pell at `fountain_side` from 20:00 to 21:00;
- Mira and Pell at the fountain from 12:00 to 13:00;
- Garrick and Hollis at `plaza_w` from 12:00 to 13:00.

Weekday routines will add many more.

---

## 11. Save data

Everything goes under one new key, created lazily the way `G.save.dice ||=` works (`src/systems/tavern.js:12`). As built, `talkSave()` in `memory.js` does this:
```js
G.save.talk ||= {
  log: [],            // memory entries (section 4)
  reacted: {},        // npc → { memoryId: day }
  said: {},           // lineId → last day shown
  beats: {},          // npc → { beatId: 'open' | 'told' | 'missed' | 'missed_told' }
  mood: {},           // npc → 'bright' | 'fine' | 'low' | 'busy' (today)
  lastTalk: {},       // npc → day
  exchanges: {},      // exchangeId → last day; 'a|b' pair → last day
  bigBeatDay: 0,      // pacing: last day a size-3 beat opened
  // added while building step 1:
  cur: {},            // npc → the beat they're in the middle of
  more: {},           // npc → { from: line or beat id, i: next follow-up, day }
  flagDay: {},        // flag → the day it was first set (or first seen)
  n: {},              // npc → conversations so far (villagers have no bonds to count them)
  seq: 0,             // last memory id number
};
```
- **Line and beat ids are permanent.** Rename the text freely, but never reuse or change an id once it has shipped, because saves refer to it.
- **New bondables (Wren, Hollis, Pell and later townsfolk):** `newSave` builds `bonds` from `NPCS` keys at creation, so old saves won't have entries for anyone added later. `bondDefaults` in `bonds.js` creates them on load (`{ pts: 0, talked: 0, gifted: 0, met, eventDone: false, events: {} }`), with `met` true if the save has talked to them (`talk.n`). Done in step 6.
- **Heart events seen:** `bonds[id].events = { 3: day, 5: day, … }` (step 6). An old save's `eventDone: true` becomes `events[3] = true` on load.

---

## 12. Heart events (extension)

The story gives every bondable four heart events (3, 5, 7 and 10 hearts; `story/characters.md`, `story/townsfolk.md`). Built in step 6 (see *Built in step 6*, section 2): the events are in `src/data/talk/_events.js`, and the save keeps `b.events = { 3: day, … }`.
- On load, an old save's `eventDone: true` means `b.events[3] = true`.
- Heart events stay above beats in the selector's order: a due heart event always plays first.
- A slot that belongs to a later chapter is `locked` until that chapter writes it. A bond waits there, and the Bonds tab says so.
- **Writing one for a later chapter:** replace the locked entry (or the locked variant) with `lines`, keeping its id. Gate it with `when` if it must wait for a scene in that chapter. The 3-heart scenes of the first five are voiced: never change their text.
- **The 10-heart Hearthbond**: decided for romance in step 4g (2026-12-17) and written for the eleven women on the romance road; still locked for everyone else.

---

## 13. Rules for writing lines

1. **Whole lines, in the character's voice.** Each character's voice notes are in `story/characters.md` and `story/townsfolk.md`. Read their quotes before writing.
2. **People only say what they know.** Check the who-knows-what table in `story/characters.md` and the reveal chapters in `story/mysteries.md`. Tobin can tell the Hearthkeeper story word for word and still think it's a fairy tale.
3. **Warm first, sad underneath.** Small talk is honest: weather, prices, each other.
4. **Short.** Main lines one or two sentences, barks under about eight words, exchanges four lines at most.
5. **Nobody explains the lore in full.**
6. **No voice-over and no edits to voiced Chapter 1 text.**
7. **Every line gets an id**, `<npc>_<topic>_<n>`, unique across all files.

These are for what people say. What the journal and the Bounty Board say (quest, favour and notice descriptions) has its own, stricter rules: `story/README.md`, "Rules for descriptions".

---

## 14. Tools

**Debug overlay** (a dev-only key, say F8, while facing an NPC). It shows:
- the NPC's current facts, mood, beats and what they know;
- the top five candidate lines in each group, with which conditions passed or failed;
- buttons to advance a day, roll mood and open or close a beat.

As built: F8 picks the person you're facing, or the nearest within about 6 tiles. "+1 day" runs the game's real new-day step (crops, weather, the board's contracts) without the sleep scene. "Close" on a beat marks it missed, so you can check its `missed` line. "Forget said lines" clears that person's cooldowns. The overlay is loaded only by the dev server and isn't in production builds.

**`tools/talk_lint.mjs`** (run with `npm run lint:talk`). It fails on:
- unknown fact names, bad operators, duplicate ids;
- beats whose `opens` flag isn't produced anywhere and isn't on a "future chapter" allow-list;
- exchanges whose NPCs never share that spot at that hour;
- **spoilers:** lines that mention words from a reveal list (Keeper, Hearthroll, Elin, Kindlestone, Vesper's daughter…) without a gate at or after that reveal's chapter, from `story/mysteries.md`.

It also prints a coverage report: lines per NPC per chapter, NPCs with no beats in a chapter, and lines nobody can ever see.

As built, it also fails on: unknown fields, values a fact can't hold (`'time.weather': 'snow'`), comparisons on text facts, `quest.<id>` for a quest that doesn't exist, `npc.knows.<type>` for news memory doesn't log, and placeholders other than `{name}`. It warns on ids that don't start with the person's id, reactions without an `npc.knows` condition, and beats missing `missed`, `bark` or `more`. "Flags the game sets" means flags assigned in `src/` (outside `src/data/talk/`), quest reward flags, lines' own `sets`, the `seen_<map>` flags and `FUTURE_FLAGS` (`ch2_started` to `ch10_done`). The spoiler list is `REVEALS` in `talk_schema.js`; extend it as chapters are written. "Lines nobody can see" is limited to impossible values. Long barks are listed as notes, not warnings.

---

## 15. Build order

Each step ends in something playable. Test on the separate save at `http://[::1]:5199/` so the user's save on `localhost` is never touched.

| Step | Build | Done when |
|---|---|---|
| **1. Engine** ✅ 2026-12-11 | `memory.js`, `facts.js`, `talk.js`, the new conversation flow in `bonds.js`, the debug overlay, `talk_lint.mjs`. Port today's `npcs.js` heart-tier lines into `smalltalk` and the villagers' barks into `barks`, with ids. | Talking to anyone plays the same kind of lines as today through the selector. Lint passes. The overlay explains each pick. Old saves load. |
| **2. Life now** ✅ 2026-12-12 | Beats, reactions, situational lines and greetings for the main five and Wren, Hollis and Pell, covering Chapter 1 and the free play after it (the weeks before Chapter 2 opens on Spring 8). New events from section 4. | Two weeks of play give each of the eight something new to say every couple of days. Missed beats are told in the past tense. |
| **3. Gossip and mood** ✅ 2026-12-16 | Morning mood (`life.js`). Gossip delays and `npc.knows` were built in step 1. | Tobin mentions your dice win a day later, not the same night. Rain changes greetings. |
| **4. Out loud** ✅ 2026-12-16 | Floating lines and NPC-to-NPC exchanges | Walking through the plaza at 20:00 you overhear the fountain regulars. |
| **5. The week** ✅ 2026-12-16 | Weekday schedules, festival-day overrides, pacing | Sun-day market and Hearth-day routines visibly change who's where. Never two big beats on one day. |
| **6. Heart events and bondables** ✅ 2026-12-16 | `events[]` for 3/5/7/10, Wren, Hollis and Pell becoming bondable | Old saves keep their 3-heart events done. |
| **Chapter 2** ✅ 2026-12-15 | 403 lines for the eight and the five who arrive (Percy, Thessaly, Calloway, Lisle, Gaunt; the last three as villagers with talk files). Villagers can now have quest business, and the story can put words in someone's mouth for a day (`G.story.talkOver`, `systems/story2.js`). | Lint passes; not yet played line by line. |
| **Then, with every chapter** | That chapter's talk content for everyone in town | Lint coverage shows every resident has at least one beat in the chapter. |

**Rough writing budget for step 2:** about 300 lines (8 people × roughly 12 beat lines, 6 reactions, 8 situational, 4 greetings, 5 opinions, 4 barks), plus about 15 exchanges. *As built: about 290 new lines and 14 exchanges.*

---

## 16. Test checklist

- [ ] An old save loads, every NPC talks, and nothing is lost (bonds, heart events, quests).
- [ ] Quest hooks and heart events still take priority over everything else.
- [ ] Talking twice in a day gives the short line and the menu, and bond points once.
- [ ] Reloading a save and talking again gives the same line.
- [ ] Skipping a clock beat's window produces its `missed` line once, then never again.
- [ ] A gated beat waits indefinitely and plays as soon as its gate opens.
- [ ] An NPC who saw an event reacts the same day; one who didn't, only after their delay. Sable and Thessaly ignore small news.
- [ ] No line plays before its reveal chapter (lint spoiler check, plus a skim in the overlay).
- [ ] Barks never stack, never pause the game, and respect cooldowns.
- [ ] Exchanges only play when the speakers are actually standing together.
- [ ] At most one big beat opens per day across town.
- [ ] Festival days replace schedules only for restored festivals.
- [ ] New lines play with typing blips and no missing-audio errors. The Chapter 1 voiced lines still play their clips.
- [ ] Lint passes with no warnings.

---

## 17. Open decisions

Defaults are in bold. Change any of them.

- Clock beats can be missed: **yes**, with a `missed` retelling. (Decided 2026-12-15 for the scenes a beat may
  come with: a scene the player has not seen keeps a chance of happening until it has been seen. See
  *Scenes you cannot lose* in `WORLD_PLAN.md`.)
- Gossip: **on**, with the delays above.
- Second talk the same day: **short line and menu**.
- "Ask about…" unlocks at **0, 2 and 4 hearts**.
- Exchanges: **floating speech, game keeps running**. The alternative is a short cutscene.
- Mood visible to the player: **no, only through what they say**.
