# Handoff: the world, the people in it, the team and the love interests

Written 2026-12-15 for a new session that will start building what was planned that day.

**What Drew asked for, in their own words, in the order they said it:**

1. "the world seems small and like pretty empty nothing to do. lets plan out the rpg aspect, lore, world
   building, immersiveness, and plan how it ties with our character the town the story. I want it no to be
   flat (i don't want to look like just images placed on it, the trees look fine) needs to accessible like
   the stairs don't get blocked by trees as well."
2. "also lets plan ways to make it seem alive and involving npcs as well"
3. "unamed townsfolks art should look like the drawn cast. along with their animations. yeah don't make
   people cause major interruption you're right with the limits. missbable scenes but id want like it to keep
   happening or the chance to always be there randomly as llong as i haven't seen them."
4. "also add a way where we have named npcs that are like awakened too that maybe we can recruit or
   something be in our team or something and they also have like ways to get stronger and stuff but nothing
   like our player, also add like lady interests"
5. "yeah i want more women. i want them all to be romance-able the new women and all othe rwomen. build
   their lore and story out as well."
6. "ok we need to build it out"

**How to use this document.** It is context: what was planned, what Drew has and has not confirmed, what
exists in the game today, and how the project is built and tested. It adds no proposals of its own. The
plan itself is in two other files, listed next.

---

## 1. The two documents this session produced

| File | What it is | State |
|---|---|---|
| `WORLD_PLAN.md` (project root) | The plan: 12 sections. Land and the "hold the land" loop (2 to 5), a living world and NPCs (6), the Awakened team and love interests as systems (7), depth (8), walkability (9), an order of work (10), open choices (11), a table of what Drew decided (12) | Draft. Nothing in it has been built |
| `story/love_interests.md` | 24 romanceable women: rules, roster, full lore for eight new women, courting notes for the canon six, heart events for ten townsfolk who had no hearts | Draft. Listed in `story/README.md` as a draft |

Small edits made alongside: one cross-reference in `TALK_SYSTEM.md` §17 (missed scenes), one row in the
files table of `story/README.md`.

No game code was changed on 2026-12-15.

---

## 2. What Drew has confirmed, and what Drew has not

**Confirmed by Drew** (also the table in `WORLD_PLAN.md` §12):

- Unnamed townsfolk are drawn art in the cast's style with the cast's animations. No character-generator
  stand-ins.
- People may come to the player, but never as a major interruption. Drew agreed to "once a day at most,
  never in a fight or mid-task".
- Scenes may be missed on the day, but a scene the player has not seen keeps a chance of happening until it
  has been seen.
- Named Awakened NPCs can be recruited to the team and get stronger, "but nothing like our player".
- More women, and all of them romanceable, with lore and stories.
- "ok we need to build it out", said after all of the above.

**Written by Claude and not individually confirmed by Drew.** Drew has read summaries of these and has not
objected, and has not said yes to each either:

- The "hold the land" loop as the spine (cold hearths, named ruins, three land states, held land in Hearth
  Power).
- The five new areas and their names: Deepwood, East Road and the Old Farms, Fen Edge, Watch Hill, the
  Lamplighters' Path. Two new places in the lore: Gullhaven and Withy Row.
- Bram's lantern as the exploring tool and a map on the house wall.
- The order of work in `WORLD_PLAN.md` §10.
- How companions grow (footing, drill, moves, breakthrough, steadiness) and the figure "about half the
  player's strength".
- The courting road (a turn at 5 hearts, courting from 6 to 9, one romantic Hearthbond, no jealousy).
- The eight new women, their names and their stories.
- Which women were left out of romance: those with a living husband (Sunny, Merriel, Agathe), Bryn,
  Thessaly, Seraphine Ault. Drew's words were "all other women".
- Forks added to three canon stories: Nell and Rusk, Odessa and Hale, Prue and Hollis.
- For dated events (a proposal, a wedding): happening on their day with a companion scene recurring until
  seen.
- Recolouring twelve drawn bodies into more unnamed townsfolk.
- Companions joining in Chapter 1, where the canon's first is Percy in Chapter 2.

**One rule Claude set and told Drew is fixed:** nobody under eighteen is a love interest (Wren is 17,
Pell 16).

---

## 3. The project in brief

Hearthmark is an HD-2D action RPG and life sim (Three.js and Vite): pixel-art characters in a lit 3D
diorama, camera fixed high to the south looking north. The player is an F-rank Awakened sent to the village
of Emberhollow.

*Updated 2026-12-16. Built since this handoff was written: Chapter 2 in full (`CHAPTER2_PLAN.md`), the talk
system's steps 3 to 6 (moods, barks and overheard exchanges, weekly routines and festivals, heart events at
3/5/7/10 with Wren, Hollis and Pell bondable), and the hero's steps 1 to 3 (`HERO_PLAN.md`: movement, Kindle,
Callings). Nothing in `WORLD_PLAN.md` has been built yet.*

- **Story in the game:** Chapters 1 and 2 (`src/data/story.js`, `src/data/ch2.js`, `src/systems/story2.js`),
  and three side requests.
- **Story on paper:** three arcs, ten chapters and a post-game in `story/`. Start with `story/README.md`.
- **Outdoor maps:** the town (90 × 82 tiles, eight districts), the Whisperwood (62 × 52), the Crimson Rift,
  and four gate dungeons. All are built in `src/world/maps.js`.
- **Walk-in interiors:** Bureau (four floors), Appraisal Office, Grand Tavern, Gate Chamber, Arcane Library,
  the player's house (see `HOUSE_PLAN.md`) with Bram's cellar, and from Chapter 2 the Combat Academy, the
  Auction House and Thessaly's tower.
- **People:** ten bondable characters (the main five, Wren, Hollis, Pell, Percy, Thessaly) and three
  villagers from Chapter 2 (Lisle, Calloway, Gaunt) have sprites, portraits and lines.
- **Played on** desktop and an iPhone 16 Pro (touch layer gated on `G.touch`).
- **Hosted** at hearthmark.techpal.store; `npm run deploy` publishes it.

---

## 4. Files worth reading

| File | What it holds |
|---|---|
| `WORLD_PLAN.md` | The plan this handoff is about |
| `story/love_interests.md` | The women, their lore and heart events |
| `story/README.md` | The canon in one page and the list of story files |
| `story/world.md` | The world, the seals, the map of Aurelith, Emberhollow building by building, the week and the festivals |
| `story/main_story.md` | The ten chapters, with what each needs built |
| `story/characters.md`, `story/townsfolk.md` | The cast: weeks, secrets, heart events, who is close to whom, the season table |
| `story/side_stories.md` | About 35 side stories, including *The Whitlock Farm*, *The Hearth Fragments*, *The Struck-through Villages* |
| `story/recruitment.md` | Keepers for every building, strays, housing, and the canon's companion rules (lines 152 to 176) |
| `story/mysteries.md` | Planted clues; the 49 Hearth Fragments (line 90) |
| `TALK_SYSTEM.md` | The talk system's spec. All six steps are built (§15) |
| `HOUSE_PLAN.md` | The house: what was decided and its build status (all nine steps built) |
| `CHAPTER2_PLAN.md`, `HERO_PLAN.md` | Chapter 2 (built) and the hero (steps 1 to 3 built) |
| `GAME_DESIGN.md` | Systems, the visual pipeline, the asset pipeline |
| `REVISIT.md` | Every shortcut and placeholder so far, by phase. Each new phase appends its own section |

---

## 5. What exists in the game today, by part of the plan

### Land, trees and stairs (`WORLD_PLAN.md` §3, §4, §9)

- `src/world/maps.js`: `MapBuilder` (line 25) and the map functions `town` (201), `forest` (478), `rift`
  (531), `gateMap` (557). A map can grow north or west through its `origin`.
- Trees: `thickets()` (93) plants solid stands and keeps a margin of one tile from paths and other must-see
  tiles. `forest()` (80) plants loose trees and keeps no margin. `treeFits()` (64) stops a canopy hiding a
  must-see tile; `stairs` is one of those tile types (`KEY_TILES`, line 22). `keepPoints()` (55) lists what
  must stay visible and reachable; stairs are not in that list.
- Stairs are real steps: `prepStairs()` in `src/world/world.js` (126) works out each flight's direction;
  `canStep()` (98) lets a flight join the ground only at its two ends.
- There are four flights outdoors: the Bureau terrace (town 22–26, 12), the stage (town 15–16, 15), and two
  in the wood (48–49, 15 climbing north; 13–14, 33 climbing south).
- `tools/checks/reach.mjs` already exists: it floods each map from its first entry and reports unreachable
  resources, spawns, entries, triggers and waypoints, and counts must-see tiles under a canopy. It uses the
  older flat step rule, not `canStep`, and does not look at stairs. `tools/checks/region.mjs` prints a
  region of the town as text.
- Districts open through `districts` on the town map and `save.town`; the Gate Quarter opens by rank.
- Nothing exists for: land states, cold hearths, named ruins, wild rifts outside the story, Hearth
  Fragments, a lantern tool, a map screen.

**Measured on 2026-12-15, in the running game with the real movement rules:**

- Every flight in the town, the wood and the rift can be climbed, and every resource in the wood can be
  reached.
- The wood's south-west flight (13–14, 33) has an oak at (12.4, 33.5) in the tile touching it, with two
  hedge bushes south of that. The flight climbs toward the camera, so its treads face away from it.
- Five open tiles in the wood cannot be reached.

### Depth (`WORLD_PLAN.md` §8)

- `src/world/relief.js` folds a drawn picture over a front, a top and a back, with a contact shadow. Its
  `RELIEF` table lists 15 pieces, all indoor furniture.
- `src/world/props.js`: `spriteProp()` (11) stands a picture up as one card. Outdoors these use it: fountain
  top, notice board, statue, ranking stele, waypoint, cart, rack, target, standard, gong, desk, urn, the
  gate arch, and every `furniture` piece with no `RELIEF` entry.
- Built as real shapes already: buildings, lamps, barrels, crates, stalls, benches, signs, fences, gates.
- Terrain: the town is one level apart from the Bureau terrace (h 2) and the stage (h 1). The wood has two
  raised areas. Water is drawn as rectangles and ellipses at h −1.

### People (`WORLD_PLAN.md` §6)

- `src/entities/npc.js` (87 lines) is the whole of it. `scheduleWaypoint()` picks a named waypoint by the
  hour; the NPC walks to it in a straight line and is moved there outright after 1.5 seconds stuck; at rest
  it drifts about a tile. `shouldBeVisible()` hides everyone outside 6:00 to 22:00, hides villagers in
  rain, and shows Sable from 16:00 to 23:00.
- NPCs are created only when the town map loads (`src/systems/game.js:102`). Sable also appears in the wood.
- `src/data/npcs.js`: `NPCS` (Mira, Garrick, Lio, Tobin, Sable) with schedules; `VILLAGERS` (Wren, Hollis,
  Pell) at one fixed waypoint each.
- Tavern regulars, the bard and the two gate wardens are props (pictures), some with `hours`.
- Sprite sheets: 11 columns by 4 rows of 80 × 120 frames (stand, three walk, attack, three idle, three
  combo). NPC sheets have 8 columns and reuse a walk pose for the attack. There is no sitting or working
  frame on any sheet.
- Talk: `src/systems/talk.js`, `memory.js`, `facts.js`, and per-person files in `src/data/talk/`. Not
  built: morning mood, floating lines, NPC-to-NPC exchanges, weekday schedules, festival days.
- Animals: only the adopted pet (`src/entities/pet.js`, 34 lines). Fireflies are particles.
- The town has a pool of eight real lamp lights (`LAMP_POOL` in `world.js`). Buildings have no lit-or-dark
  state.

### Team (`WORLD_PLAN.md` §7)

- Nothing fights beside the player. `src/systems/combat.js` is 32 lines (player hits enemy, enemy hits
  player). Enemies are in `src/entities/enemy.js`.
- The ranking stele (`game.js:284`) reads out the player's own tier and the Hearth Power the next needs.
- `hearthPower()` is at `src/systems/stats.js:108`: level, attributes, hearts, house level, facilities,
  skills and a bonus.
- The Combat Academy is a shuttered building; the trial ring beside it works (`src/systems/trials.js`).
- Gates: `src/systems/gates.js`, `src/data/gates.js`; one clearance a day each.

### Bonds and romance (`WORLD_PLAN.md` §7, `story/love_interests.md`)

- `src/systems/bonds.js`: bond points run 0 to 1000, 100 a heart, so the code allows 10 hearts.
- Each of Mira, Garrick, Lio and Tobin has one `event` at 3 hearts in `npcs.js`. Sable has none. There are
  no events at 5, 7 or 10 and no Hearthbond.
- Supper with guests exists (`src/systems/supper.js`, `src/data/talk/_supper.js`). Keepsakes exist
  (`src/data/keepsakes.js`, `src/systems/keeps.js`).

---

## 6. Art

- Drawn art comes from one ChatGPT conversation, driven in Drew's Chrome, then converted by the scripts in
  `tools/`. Characters: `tools/process_sheet.py` (a 4 × 3 pose grid, or 5 columns with an attack pose).
  Props and plants: `tools/process_flora.py`. Ground and wall textures: `tools/process_texture.py`.
- Character sheets that exist: six heroes, and Mira, Garrick, Lio, Tobin, Sable, Wren, Hollis, Pell.
- Drew said on 2026-12-14 that drawn props must read as 2.5D or 3D, not as a flat image. The house's
  furniture was asked for from the front and about 40 degrees above, and folded in `relief.js`.
- The story expansion has no voice-over; only Chapter 1's recorded lines are voiced.

---

## 7. Building and testing

```bash
npm install
npm run dev          # http://localhost:5199
npm run build
npm run lint:talk    # checks the talk files
```

- `.claude/launch.json` has one configuration, `hearthmark`, on port 5199. A dev server is usually already
  running; a second one will not start while the first holds Vite's lock.
- **Drew's own save is on `http://localhost:5199/`.** Testing has been done on `http://[::1]:5199/`, the
  same server under a different origin, which has its own save.
- In a dev build `window.HM` gives `G`, `Game`, `tp(x, z, facing)` in world coordinates, `press(code)`,
  `talkThrough()`, `cont()` (clicks Continue on the title screen) and `sleep(ms)`.
  `HM.Game.transition(mapId, entry)` changes map.
- Town coordinates in `maps.js` are local; the town's origin is (20, 18), so world x = local x + 20 and
  world z = local z + 18. `HM.tp` takes world coordinates.
- Editing a source file while the test page is loading leaves the page black with no error. Finish edits,
  wait, then reload.
- Calling `import('/src/...')` from the page's console creates a second copy of that module; the game does
  not use it.
- Phone layout is tested with `?touch=1` at 874 × 402. The desktop layout must not change.
- The camera never turns. Tall things go north of walkable ground.

---

## 8. State of the repository on 2026-12-15

- Branch `main`, three commits. The last is `84bd746`.
- The working tree has uncommitted changes that are **not** from this session: the house's art and texture
  work (`src/world/props.js`, `relief.js`, `world.js`, `interiors.js`, `src/data/rooms.js`,
  `src/art/flora_sheets.js`, `texture_sheets.js`, `textures.js`, both `tools/process_*.py`, `HOUSE_PLAN.md`,
  `REVISIT.md`, `GAME_DESIGN.md`, `story/world.md`, and new files under `art-src/`, `public/sprites/flora/`,
  `public/textures/` and `screenshots/`). More of these files appeared during the session, so another
  session was working on the house at the same time.
- Uncommitted from this session: `WORLD_PLAN.md`, `WORLD_HANDOFF.md` and `story/love_interests.md` (new);
  `TALK_SYSTEM.md` and `story/README.md` (one small edit each).
- Several of the files the house work has open are files the world plan also touches (`props.js`,
  `relief.js`, `world.js`).

---

## 9. Conventions the project already follows

- Each built phase appends its shortcuts, guesses and placeholders to `REVISIT.md`.
- Text written by Claude in the game (signs, gate plates, shop lines) is placeholder for Drew to rewrite.
- Names in `story/` are placeholders until Drew says he likes them.
- The tone rules for writing are in `story/README.md` (*Tone rules for writers*) and the line rules in
  `TALK_SYSTEM.md` §13.
- Content is data-driven: quests, items, NPCs, talk lines and map layouts live in `src/data/` and
  `src/world/maps.js`.
