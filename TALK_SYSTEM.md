# Hearthmark — The Talk System (handoff)

How Emberhollow's people come alive in conversation: what they say, when, and why. This is the build spec for whoever implements it.

**Status (2026-12-12):** steps 1 (the engine) and 2 (Chapter 1 and the free play after it) of the build order are built. The eight people in `src/data/talk/` have beats, reactions, situational lines, greetings, opinions and barks; 14 exchanges are written but don't play until step 4. Steps 3 to 6 aren't built. *What exists today* describes the code before step 1; *Built in step 1* and *Built in step 2* (end of section 2) say what changed.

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

## 2. What exists today

| Piece | Where | What it does |
|---|---|---|
| Talking to a bondable | `Bonds.talk` in `src/systems/bonds.js:32` | 1. Quest hook (`Quests.talkHook`, `src/systems/quests.js:75`) plays a quest scene. 2. Otherwise a heart event if one is due (`def.event`, one per NPC, `b.eventDone`). 3. Otherwise one line from `linesFor(id)` (lines by heart tier, `src/data/npcs.js`), picked by a day-based seed, then **Give a gift / Goodbye**. |
| Daily talk bond gain | `Bonds.dailyTalk`, `bonds.js:66` | +15 bond points once a day |
| Gifts | `Bonds.giftMenu` / `give`, `bonds.js:70` | Love/like/neutral/dislike, one gift a day, reaction from `GIFT_LINES` |
| Talking to a villager | `interact()` in `src/systems/game.js:179` | Wren, Hollis and Pell rotate through two `barks` each (`src/data/npcs.js:125–128`). No bonds. |
| Dialogue window | `src/ui/dialogue.js` | Line formats: `[speaker, text]`, `[speaker, text, voiceUrl]`, `{ choice: [{ label, then, fx }] }`, `{ fx }`. `{name}` is replaced by `sub()` in `src/ui/dom.js:31`. `voiceResolver` (`dialogue.js:68`) finds clips by `"speaker:text"`: new lines simply have none and play with typing blips. |
| Event bus | `Events` in `src/core/state.js:18` | `Events.on(type, fn)` / `Events.emit(type, data)` |
| Clock | `Time` in `src/systems/time.js:33` | `Time.weekday()` (`:40`, Sun…Star), `Time.season()` (`:38`), weather `sun`/`cloud`/`rain` (`:42`), an `hour` event each game hour. A day runs 06:00–02:00, about 13 real minutes. |
| Schedules | `schedule: [[hour, spot], …]` per NPC in `src/data/npcs.js`; spots are `m.waypoints` in `src/world/maps.js:456` | NPCs walk between named spots by hour. `hideUntilFlag` hides an NPC until a flag is set (Sable: `ch1_done`). |
| Status bubbles | `src/entities/npc.js:22` | Icons over NPC heads: talk, quest `!`, turn-in `?` |
| Floating text | `floats` loop in `src/ui/ui.js:114` | DOM elements that follow a world position via `G.engine.worldToScreen`. Reuse this for speech above heads. |
| Save | `newSave` in `src/systems/save.js:8` | `bonds[id] = { pts, talked, gifted, met, eventDone }`, `flags`, `time`, `map` |
| Rumour of the day | `rumour()` in `src/systems/tavern.js:28` | One true rumour a day from the barkeep |

**Events the game already emits** (payloads in brackets):

| Event | Fired in | Data |
|---|---|---|
| `kill` | `src/entities/enemy.js:58` | `{ kind, boss }` |
| `harvest` | `src/systems/base.js:139` | `{ item }` |
| `gather` | `game.js:335`, `src/entities/fx.js:89` | `{ id }` or `{ item, n }` |
| `crafted` | `src/systems/inventory.js:52` | recipe output id |
| `item_gained` | `inventory.js:18` | `{ id, n, silent }` |
| `build` | `base.js:53`, `:60` | `{ id }` |
| `rank` | `quests.js:68`, `game.js:483` | new rank letter |
| `levelup` | `src/systems/stats.js:111` | level |
| `flag` | `game.js:469` | `{ id }` |
| `reach` | `game.js:450` | `{ id }` |
| `newday` | `game.js:393` | `{ sold }` |
| `hour` | `time.js:47` | hour 0–23 |
| `pass_out` | `time.js:46` | — |

Fishing (`game.js:345`) shows a toast but emits no event of its own.

### Built in step 1

| File | What it is |
|---|---|
| `src/systems/talk_schema.js` | The fact list (with types and allowed values), the `when` rules, the allowed fields, the future-chapter flags and the spoiler word list. No imports, so the game and the lint script share it. |
| `src/systems/memory.js` | The memory log, gossip (`knows`), when each flag was set, and `talkSave()`, which creates `G.save.talk` on first use |
| `src/systems/facts.js` | Builds the facts snapshot |
| `src/systems/talk.js` | The selector: beats, reactions, situational, small talk, greetings, barks, "Ask about…", "What's on your mind?" |
| `src/data/talk/` | One file per person (`mira`, `garrick`, `lio`, `tobin`, `sable`, `wren`, `hollis`, `pell`), `_town.js`, `_exchanges.js`, and `index.js`, which lists them |
| `src/ui/talk_debug.js` | The F8 overlay (dev builds only) |
| `tools/talk_lint.mjs` | `npm run lint:talk` |

- `Bonds.talk` keeps its quest-hook and heart-event branches, then runs the new conversation (section 10). `linesFor` is gone. The heart-tier lines from `npcs.js` are now `smalltalk` in each person's file, word for word, with `'npc.hearts'` conditions that keep the tiers exclusive as before (`[0, 1]`, `[2, 3]`, `[4, 5, 6]`, `'>=7'`).
- Villagers (Wren, Hollis, Pell) still aren't bondable. Talking to one plays `Talk.pick(id, 'bark')`; their barks moved from `VILLAGERS` into their talk files. (Step 2 replaced this with a full conversation; see below.)
- The first-meeting intro inside a quest hook takes its second line from small talk only (`'small'`), never a beat.
- Memory already logs boss kills, rank-ups, level-ups, builds and passing out (as `faint`). The other news types in section 4 are recognised but not emitted yet (step 2; now done, see below).
- Gossip timing and `npc.knows` are built (they were step 3). Morning mood is not: everyone is `fine` until step 3.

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
- `more: [..]` — follow-ups for "What's on your mind?"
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
      more: ["She said it isn't for the Bureau, it's for the kids. Annoying woman. Probably right.",
             "Your elbow's still out, by the way. Saw it from across the plaza."],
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

`Talk.pick(npc, kind)`, where `kind` is `'main'`, `'small'` (small talk only), `'greet'`, `'bark'` or `'about:<id>'`. "What's on your mind?" uses `Talk.more(npc)`.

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
Today it's one line, then Gift or Goodbye. The new flow:
1. **Greeting**, only when something stands out (you've been away 5+ days, it's late, you're hurt, it's a festival). Otherwise skip it.
2. **One main line** from the selector.
3. **A menu:**
   - **What's on your mind?** Plays the current beat's `more` lines one at a time. Shown only when there's something left to say.
   - **Ask about…** opens a list of people (and later places) this NPC has opinions on. Topics appear as hearts grow: everyone at 0, closer friends at 2, personal topics at 4.
   - **Give a gift:** unchanged.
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
- **New bondables (Wren, Hollis, Pell and later townsfolk):** `newSave` builds `bonds` from `NPCS` keys at creation, so old saves won't have entries for anyone added later. Create missing `bonds[id]` entries lazily (`G.save.bonds[id] ||= { pts: 0, talked: 0, gifted: 0, met: false, eventDone: false }`) wherever bonds are read.
- **Villagers becoming bondable:** Wren, Hollis and Pell move from `VILLAGERS` into `NPCS` with schedules and bonds (they're bondable in `story/townsfolk.md`). Their current barks move into their talk files.

---

## 12. Heart events (extension)

The story gives every bondable four heart events (3, 5, 7 and 10 hearts; `story/characters.md`, `story/townsfolk.md`). The code supports one per NPC (`def.event` and `b.eventDone`).
- Change to `events: [{ hearts: 3, lines, reward }, …]` and `b.events = { 3: true, … }`.
- On load, an old save's `eventDone: true` means `b.events[3] = true`.
- Heart events stay above beats in the selector's order: a due heart event always plays first.
- Sable's 3-heart event (the memorial at dawn) isn't written in `npcs.js` yet.

---

## 13. Rules for writing lines

1. **Whole lines, in the character's voice.** Each character's voice notes are in `story/characters.md` and `story/townsfolk.md`. Read their quotes before writing.
2. **People only say what they know.** Check the who-knows-what table in `story/characters.md` and the reveal chapters in `story/mysteries.md`. Tobin can tell the Hearthkeeper story word for word and still think it's a fairy tale.
3. **Warm first, sad underneath.** Small talk is honest: weather, prices, each other.
4. **Short.** Main lines one or two sentences, barks under about eight words, exchanges four lines at most.
5. **Nobody explains the lore in full.**
6. **No voice-over and no edits to voiced Chapter 1 text.**
7. **Every line gets an id**, `<npc>_<topic>_<n>`, unique across all files.

---

## 14. Tools

**Debug overlay** (a dev-only key, say F8, while facing an NPC). It shows:
- the NPC's current facts, mood, beats and what they know;
- the top five candidate lines in each group, with which conditions passed or failed;
- buttons to advance a day, roll mood and open or close a beat.

As built: F8 picks the person you're facing, or the nearest within about 6 tiles. "+1 day" runs the game's real new-day step (crops, weather, bounties) without the sleep scene. "Close" on a beat marks it missed, so you can check its `missed` line. "Forget said lines" clears that person's cooldowns. The overlay is loaded only by the dev server and isn't in production builds.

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
| **3. Gossip and mood** | Morning mood (`life.js`). Gossip delays and `npc.knows` were built in step 1. | Tobin mentions your dice win a day later, not the same night. Rain changes greetings. |
| **4. Out loud** | Floating lines and NPC-to-NPC exchanges | Walking through the plaza at 20:00 you overhear the fountain regulars. |
| **5. The week** | Weekday schedules, festival-day overrides, pacing | Sun-day market and Hearth-day routines visibly change who's where. Never two big beats on one day. |
| **6. Heart events and bondables** | `events[]` for 3/5/7/10, Wren, Hollis and Pell becoming bondable | Old saves keep their 3-heart events done. |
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

- Clock beats can be missed: **yes**, with a `missed` retelling.
- Gossip: **on**, with the delays above.
- Second talk the same day: **short line and menu**.
- "Ask about…" unlocks at **0, 2 and 4 hearts**.
- Exchanges: **floating speech, game keeps running**. The alternative is a short cutscene.
- Mood visible to the player: **no, only through what they say**.
