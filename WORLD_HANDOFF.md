# Handoff: the world, the people in it, the team and the love interests

Written 2026-12-15 for a new session that will start building what was planned that day. §5 and §8 were
brought up to date on 2026-12-17, after steps 0 to 4g and the audit, and §1, §3 to §6 and §8 again on
2026-12-18, after the town's re-lay, the movement work and the townsfolk fix.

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
7. (2026-12-17, after an audit of story, scripts and code) "yex, fix them and make sure to update the notes."

**How to use this document.** It is context: what was planned, what Drew has and has not confirmed, what
exists in the game today, and how the project is built and tested. It adds no proposals of its own. The
plan itself is in two other files, listed next.

---

## 1. The two documents this session produced

| File | What it is | State |
|---|---|---|
| `WORLD_PLAN.md` (project root) | The plan: 12 sections. Land and the "hold the land" loop (2 to 5), a living world and NPCs (6), the Awakened team and love interests as systems (7), depth (8), walkability (9), an order of work (10), open choices (11), a table of what Drew decided (12) | Draft. Steps 0 to 4g of §10 are built (2026-12-16 and 17) |
| `story/love_interests.md` | 24 romanceable women: rules, roster, full lore for eight new women, courting notes for the canon six, heart events for ten townsfolk who had no hearts | Draft. Listed in `story/README.md` as a draft. 23 women since the trim of 2026-12-17 (`story/roster_trim.md`) |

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
- The courting road (a turn at 5 hearts, courting from 6 to 9, one romantic Hearthbond, no jealousy). *Built in
  step 4g; Drew settled three points on 2026-12-17 (`WORLD_PLAN.md` §12).*
- The eight new women, their names and their stories.
- Which women were left out of romance: those with a living husband (Sunny, Merriel, Agathe), Bryn,
  Thessaly, Seraphine Ault. Drew's words were "all other women".
- Forks added to three canon stories: Nell and Rusk, Odessa and Hale, Prue and Hollis. *Drew approved Nell's and
  Odessa's on 2026-12-17; both are built.*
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
Callings). Of `WORLD_PLAN.md`, steps 0 to 4g were built on 2026-12-16 and 17 (§5). On 2026-12-17 the player
gained diagonal movement and a four-frame walk, with three-quarter rows for the Wanderer and the Sentinel.*

- **Story in the game:** Chapters 1 and 2 (`src/data/story.js`, `src/data/ch2.js`, `src/systems/story2.js`),
  three side requests, *The Ember Knight's Name* and eleven favours.
- **Story on paper:** three arcs, ten chapters and a post-game in `story/`. Start with `story/README.md`.
- **Outdoor maps:** the town (90 × 82 tiles, eight districts), the Whisperwood (62 × 52), the Deepwood
  (56 × 44), the Crimson Rift, and four gate dungeons. All are built in `src/world/maps.js`.
- **Walk-in interiors:** Bureau (four floors), Appraisal Office, Grand Tavern, Gate Chamber, Arcane Library,
  the player's house (see `HOUSE_PLAN.md`) with Bram's cellar, and from Chapter 2 the Combat Academy, the
  Auction House and Thessaly's tower.
- **People:** 19 bondable characters and 13 villagers have sprites, portraits and lines; 16 unnamed
  townsfolk walk the town (§5).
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
| `story/mysteries.md` | Planted clues; the 49 Hearth Fragments (line 92) |
| `TALK_SYSTEM.md` | The talk system's spec. All six steps are built (§15) |
| `HOUSE_PLAN.md` | The house: what was decided and its build status (all nine steps built) |
| `CHAPTER2_PLAN.md`, `HERO_PLAN.md` | Chapter 2 (built) and the hero (steps 1 to 3 built) |
| `GAME_DESIGN.md` | Systems, the visual pipeline, the asset pipeline |
| `REVISIT.md` | Every shortcut and placeholder so far, by phase. Each new phase appends its own section |

---

## 5. What exists in the game today, by part of the plan

*Rewritten on 2026-12-17, after steps 0 to 4g and the audit fixes; line numbers and the re-lay, movement and
townsfolk notes checked on 2026-12-18. What each step built is in `WORLD_PLAN.md` §10 ("Step N as built", "Audit
fixes"); its shortcuts are in `REVISIT.md`. The 2026-12-17 audit is in `AUDIT_2026-12-17.md`.*

### Land, trees and stairs (`WORLD_PLAN.md` §3, §4, §9)

- `src/world/maps.js`: `roofAt()` (30) and `shadowOf()` (36), `KEY_TILES` (52), `MapBuilder` (55) with
  `hedge()` (165), `keepPoints()` (196), `markKeep()` (197), `treeFits()` (212), `forest()` (228) and
  `thickets()` (243); the map functions `town` (370), `forest` (717, the Whisperwood), `deepwood` (811), `rift`
  (863) and `gateMap` (889).
- Stairs: `src/world/steps.js` holds the stair apron and lane rules (step 0). `prepStairs()` (147) and
  `canStep()` (111) are in `src/world/world.js`.
- `tools/checks/maps.mjs` checks every map (flights, aprons, unreachable tiles, and since 2026-12-17 any street,
  stair, door step or routine spot hidden behind a building) and runs before every build (`npm run check:maps`).
  All 27 maps pass. `tools/checks/reach.mjs` was removed in step 0.
- The town was re-laid on 2026-12-17 so no building hides a street (`WORLD_PLAN.md` §9 rule 6): the Fen
  Apothecary, the Market District, Pell's and Mira's houses and two district gates moved, roofs whose ridge runs
  along the street got dormers, and ground in a building's shadow is hedged or shut.
- Land: `src/data/land.js` (`AREAS`: the Whisperwood and the Deepwood) and `src/systems/land.js`. An area is
  thin, kept (hearth lit) or held (rift closed and every name read). Names on trees can only be read by Bram's
  lantern, a Chapter 2 reward, so in Chapter 1 an area reaches kept at most. Held land is the seventh line of
  Hearth Power (`src/systems/stats.js`, `hearthPower()` at 113). Bram's map is `src/ui/landmap.js`.
- Districts open through `districts` on the town map and `save.town`. Chapter 2 opens the Combat District,
  the Market and, since the audit, the Leisure District (at `q2_coach`) if the town has not.

### Depth (`WORLD_PLAN.md` §8)

- `src/world/relief.js` folds a drawn picture over a front, a top and a back, with a contact shadow. Step 0
  folded the outdoor props (notice board, stele, desk and the rest) as well as the furniture.

### People (`WORLD_PLAN.md` §6)

- `src/data/npcs.js`: `NPCS` holds the 19 bondable people (the main five, Wren, Hollis, Pell, Percy, Thessaly,
  Linnet, Goldie, Calder, Jessamy, Rhea, and Odessa, Nell, Maddy and Calloway since step 4g). `VILLAGERS` holds
  13 with lines and no hearts (Lisle, Gaunt, Rusk, Agathe, Bastian, Jory, Marten, Sully, Hale and the four
  Whitlocks). `src/data/townsfolk.js` holds 16 unnamed townsfolk drawn from 15 sheets.
- Whereabouts: `src/systems/whereabouts.js` (`Where.now`), routines in `src/systems/life.js`
  (`Life.schedule`, cached per whole hour), people indoors and on the land maps, benches and work poses
  (`src/data/spots.js`), scenes (`src/systems/scenes.js`), favours and the post, visitors and company on the
  road (`src/systems/outings.js`).
- Walking (2026-12-18, this branch): people keep apart, a stuck walker never jumps while on screen, and someone
  behind a shut district gate passes it like a door (`src/world/room.js`; `keepApart`, `unstick` and `viaGate`
  in `src/entities/npc.js`).
- Talk: all six steps of `TALK_SYSTEM.md`. Kill news (`systems/memory.js`) is only the Rift Warden.

### Team (`WORLD_PLAN.md` §7)

- `src/systems/team.js` and `src/data/team.js`: Jessamy (from 3 hearts) and Rhea (after her rift) fight
  beside you with health, moves and orders. A fall rests her at home for two days; her health lasts the day
  across maps; tiredness after a fight with no supper. The plaza stele opens the Roll of Ascendants
  (`src/ui/panels.js`); the four invented rivals were cut by the trim on 2026-12-17.
- Not built: drill, breakthroughs, companion gear, two companions at once.

### Bonds and romance (`WORLD_PLAN.md` §7, `story/love_interests.md`)

- `src/systems/bonds.js`: 0 to 1000 points, 100 a heart. Heart events at 3, 5, 7 and 10 for the bondable
  people are in `src/data/talk/_events.js`, later chapters locked.
- `src/systems/romance.js` (step 4g): the turn at 5, courting (walking out, supper for two, fairs, a keepsake),
  the vow at 10, moving in. Each woman's events and courting lines are in `src/data/talk/hearts/<id>.js`.
- `story/love_interests.md` lists 23 romanceable women after the trim (`story/roster_trim.md`, approved
  2026-12-17); 11 are on the road in the game (Mira, Lio, Sable, Linnet, Goldie, Jessamy, Rhea, Odessa, Nell,
  Maddy, Calloway).

### Chapter 2 and the new women

Chapter 2 (`CHAPTER2_PLAN.md`) was built without the women in `story/love_interests.md`. Since the audit,
Jessamy has three Chapter 2 lines (the coach, Lisle's order with the keys, the cold); step 4g gave her more,
and a 7-heart variant for while the Leisure District is shut. No item is given.

---

## 6. Art

- Drawn art comes from one ChatGPT conversation, driven in Drew's Chrome, then converted by the scripts in
  `tools/`. Characters: `tools/process_sheet.py` (a 4 × 3 pose grid, or 5 columns with an attack pose).
  Props and plants: `tools/process_flora.py`. Ground and wall textures: `tools/process_texture.py`.
- Character sheets that exist: six heroes; the 34 named people in `public/sprites` (the cast, the 17 townsfolk
  of step 4e, Jessamy and Rhea, Bram and the coachman); 15 unnamed townsfolk sheets (`tf_*`). The Wanderer's
  and the Sentinel's sheets have three-quarter rows (8 rows); the Wanderer's also has a drawn walk for each
  facing (19 columns), of which the game plays four frames. Prompts are in `art-src/heroes/PROMPTS.md`.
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
  not use it. Import the exact URL the page loaded (with its `?t=` stamp, from `performance` entries) to reach
  the game's own copy.
- Phone layout is tested with `?touch=1` at 874 × 402. The desktop layout must not change.
- The camera never turns. Tall things go north of walkable ground.

---

## 8. State of the repository on 2026-12-18

- Commits on `main` since this handoff was written: `62e6d85` (world plan steps 0 to 4f, the audit fixes and
  notes), `b5db36a` (step 4g and the roster trim), `862c975` (the town re-laid), `60c87a3` (diagonal movement),
  `968a323` and `3cb7516` (the hero's three-quarter rows and four-frame walk), joined in `1913a8b`. `main` is now
  at `8107a63`, which adds `0f9ce73` (roofs keep their colour at night) and `cdaae60` (Rusk and Hale redrawn).
- Branch `claude/npc-collision-issues-aaee0d` adds `be709bb` (the townsfolk fix), a merge of `main` at `1913a8b`
  (`2250fab`) and this review of the notes, uncommitted. It is not merged into `main` and does not have `0f9ce73`
  or `cdaae60`.

---

## 9. Conventions the project already follows

- Each built phase appends its shortcuts, guesses and placeholders to `REVISIT.md`.
- Text written by Claude in the game (signs, gate plates, shop lines) is placeholder for Drew to rewrite.
- Names in `story/` are placeholders until Drew says he likes them.
- The tone rules for writing are in `story/README.md` (*Tone rules for writers*) and the line rules in
  `TALK_SYSTEM.md` §13.
- Content is data-driven: quests, items, NPCs, talk lines and map layouts live in `src/data/` and
  `src/world/maps.js`.
