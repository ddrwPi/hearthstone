# Handoff: the house

Written 2026-12-12 for a new session about the player's home in Hearthmark.

**What Drew wants from that session, in their own words:** "flesh it out and make it as seamless and purposely
integrated into the story and game as much as possible that it feels fun and not just some random feature."

**How to use this document.** It is context only: what the house is in the game today, what the project's
own files say about it, and how the project is built and tested. It deliberately contains no proposals, no
recommendations and no list of decisions to make. Drew wants the new session to work out together with them what the
house should become, starting from a clean slate. Nothing about the house's future has been decided or
agreed.

---

## 1. The project in brief

Hearthmark is an HD-2D action RPG and life sim (Three.js and Vite): pixel-art characters standing in a lit 3D
diorama, with a fixed camera high to the south looking north. The player is an F-rank Awakened sent to the
village of Emberhollow, where they farm, fish, cook, craft, fight in rifts and gates, befriend the villagers
and rebuild a homestead.

Where the game stands:

- **Story in the game:** Chapter 1 only (quests `q_register`, `q_home`, `q_faces`, `q_tremor`, `q_rift`, and
  three side quests), in `src/data/story.js`.
- **Story on paper:** a full three-arc, ten-chapter story bible in `story/`, plus a post-game. Start with
  `story/README.md`.
- **Town:** all eight districts round the Grand Plaza now exist (Market, Bureau, Gate Quarter, Artisan,
  Combat, Residential, Leisure, Gardens). Most open through paid town projects; the Gate Quarter opens at
  rank E.
- **Walk-in interiors:** Bureau (four floors), Appraisal Office, Grand Tavern, Gate Chamber, Arcane Library.
- **Known shortcuts and placeholders** for everything built so far are listed by phase in `REVISIT.md`.

---

## 2. Files worth reading

| File | What it holds |
|---|---|
| `story/README.md` | The canon in one page, the list of files in `story/`, and open story decisions. |
| `story/world.md` | The world, the Hearth, the seals, and a table of every place in Emberhollow (line 120 is the homestead). |
| `story/main_story.md` | The ten chapters and the post-game. |
| `story/characters.md`, `story/townsfolk.md` | The cast, their weeks and their heart events. |
| `story/side_stories.md` | Side stories, including the Ash Quarter kids and Soot the cat. |
| `story/recruitment.md` | Who runs each building, and housing for townsfolk (lines 135-148). |
| `story/mysteries.md` | Planted clues and how the System's voice changes by chapter. |
| `GAME_DESIGN.md` | The game design as written, including base progression (lines 86-97). |
| `TALK_SYSTEM.md` | The conversation system's spec. |
| `REVISIT.md` | Shortcuts, guesses and placeholders. The Phase 9 section covers the Residential District and the house. |
| `src/systems/base.js` | The whole home system today, 152 lines. |
| `src/world/interiors.js` | How walk-in rooms are built. |

Drew also wrote a district design document early on. Its housing section is quoted in full in section 5.

---

## 3. The house in the game today

**Where.** East of the plaza in the town map. The house is not placed in the map file: `Base.mount()` builds
it at `m.slots.house` (`src/world/maps.js:296`; town-local x 40, z 27, 5 wide, 4 deep). The yard round it
holds the other slots: Home Board, shipping bin, workbench, kitchen, chest, training dummy, nine garden beds
and two lanterns. The Residential District is next door to the east, fenced off from the yard.

**Four tiers** (`HOUSE_LEVELS`, `src/systems/base.js:13`):

| Level | Name | Cost | What changes |
|---|---|---|---|
| 0 | Ruined Homestead | — | Broken walls. The door prompt reads "Bedroll". |
| 1 | Mended Cottage | 10 Timber, 5 Fieldstone | Roof and chimney. Unlocks facilities. Three garden beds. |
| 2 | Timber House | 30 Timber, 20 Fieldstone, 3 Iron Ore, 600 gold | Two storeys. Six beds. Grants the Homemaker trait. |
| 3 | Hearth Manor | 60 Timber, 40 Fieldstone, 10 Iron Ore, 3 Chaos Shards, 2,000 gold | Banners and a red roof. Nine beds. |

**Seven facilities** (`FACILITIES`, `base.js:19`), built from the Home Board, all standing outdoors in the
yard: Workbench, Hearth Kitchen, Garden Beds, Shipping Bin, Storage Chest, Training Dummy, Hearth Lanterns.

**What the house gives the player:**

- Max HP by level: +0 / 10 / 25 / 45. Max RP: +0 / 5 / 12 / 25 (`homeBonus`, `src/systems/stats.js:57`).
- The Homemaker trait at level 2: +10% max HP and RP (`stats.js:84`).
- Hearth Power: 20 per house level and 5 per facility (`stats.js:101`). Hearth Power is what unlocks
  rank-ups at the Bureau.
- Sleeping and saving. The door opens a three-choice prompt (Sleep until morning, Save the game, Never mind)
  after one narrator line (`houseMenu()`, `src/systems/game.js:374`).

**The house has no interior.** The player cannot walk into it.

**Save data:** `save.home = { level, built, beds, chest, shipping }` (`src/systems/save.js:24`).

**Wiring:**

- `Base.upgradeHouse()` emits a `build` event with `{ id: 'house' }`. The main quest `q_home`, "Hearth and
  Home" (`src/data/story.js:104`), completes on the first repair.
- `Base.mount()` runs only in the town map (`game.js:98`). `Base.refresh()` tears the yard down and rebuilds
  it after every change.
- `sleep(exhausted, { at, rested })` is at `game.js:403`. `at` is the town entry the player wakes at
  (`'home'` by default); `rested` marks a night at the Inn.
- Garden beds, the shipping bin and the daily rollover are in `Base.bedAction` and `Base.newDay`.

**Neighbouring features that touch the house:**

- **Adventurer's Inn** (Residential District): 60 gold for the night. The player wakes there at 6 am "well
  rested", with max HP +10% and move speed +5% until they next sleep (`save.rested`). Sleeping at home gives
  no such bonus.
- **Bathhouse:** 30 gold, one hour, full HP and RP; the first bath each day adds bond points with a random
  cast member.
- **Animal Shelter:** a cat, dog or rabbit for 120 gold each. One follows the player (`save.pets`,
  `src/entities/pet.js`). Pets are not spawned inside interior maps (`game.js:114`).
- **Two shut cottages** in the Residential District with placeholder signs. One reads "TO LET".
- **Other recovery in town:** the Hospital (fee), the Sanctuary (free RP), the plaza fountain (once a day).
- **Warden's Core:** a key item from the Chapter 1 boss (`src/data/items.js:13`). Its only use in the game is
  the Riftsteel Blade recipe (`items.js:102`).

---

## 4. What the story files say about the house

Listed as written, with where to find each. Apart from the Chapter 1 lines, none of this is in the game.

1. The homestead was **Bram Oakes's**. He was the last Ember Keeper, a widower and Tobin's chess partner.
   Ten years before the game he took his lantern, told his cat to mind the house, walked into the
   Whisperwood and anchored the Ember seal with himself. The Rift Warden of Chapter 1 is Bram
   (`story/history.md:121`, `story/characters.md:244`).
2. "Repairing it relit the Ember seal's hearth, which is why you could close the Crimson Rift." "Your house
   keeps the Ember seal now. Its level is the seal's strength." (`story/main_story.md:57-59`)
3. The System calls the player "Host", which "means the keeper of a house" (`story/README.md:56`).
4. The Hearth is "the force of belonging: people, homes, names, shared meals", strongest at an actual fire
   people sit around (`story/README.md:49`, `story/world.md:17`).
5. Tobin paid the Bureau tax on Bram's ruin for ten years so it could not be sold, and fed Bram's cat
   (`story/characters.md:126`).
6. Chapter 2: "Clearing the homestead cellar (tied to a house upgrade) turns up a Keeper's lantern." Holding
   it replays Bram's last night, and the player has to tell Tobin (`story/main_story.md:70`).
7. Bram's chair in the homestead is listed as a planted clue (`story/mysteries.md:21`).
8. The Warden's Core is Bram's anchor. The story makes it a choice: forge it into the blade, or lay it in
   your hearth. The choice changes his last words in Chapter 2 and is carried into every ending
   (`story/main_story.md:60`, `:230`).
9. Soot, Bram's cat, has waited ten years on the sill of the cottage TO LET "for a house worth living in".
   On certain days she follows the player home and sits on the roof; if the core is in the hearth she sleeps
   by the fire. In Chapter 8 she chooses Sable's cottage (`story/side_stories.md:418-424`).
10. Chapter 2: hearths go out by themselves across town. The System's sample line for that chapter is
    "Hearth temperature falling. Cause: absence." (`story/main_story.md:71`, `story/mysteries.md:76`)
11. Chapter 10: the player collects embers door to door for the finale. "Your house at its highest level"
    gives one (`story/main_story.md:200`, `story/side_stories.md:533`).
12. After the story, Hearthbond partners "move into the Manor". Whether the player can have children is left
    open (`story/main_story.md:322`, `story/README.md:83`).
13. Before the game, the player was fixing up a burned-out house in the capital so three street kids, Nib,
    Tansy and Pim, had somewhere dry to sleep. The Hearthmark woke on its front steps. The kids reappear in
    Chapter 4 and move west in the post-game (`story/characters.md:12`, `story/side_stories.md:384-389`).
14. Housing for townsfolk is its own system on paper: every resident needs a bed, new houses are town
    projects through a Real Estate Office run by Marigold Vance after Chapter 7, and a Companion Lodge is run
    by Hollis (`story/recruitment.md:56-57`, `:135-148`).
15. The post-game keeps "the house" among the systems that carry on (`story/main_story.md:263`).

---

## 5. What Drew's district design document says about housing

Quoted from the Residential District section:

> Player Residence — Housing customization, storage and trophy displays
> Adventurer's Inn — Temporary accommodation and rested buffs
> Companion Lodge — House, manage and interact with recruited companions
> Real Estate Office — Purchase larger houses and properties
> Bathhouse — Relaxation, recovery and social encounters
> NPC Residences — Personal quests, visits and relationship progression
> Animal Shelter — Adopt pets and animal companions
>
> I would make housing a long-term aspirational system.
>
> Starter Room: Bed, chest and a small desk.
> Private Cottage: Furniture, garden and pet area.
> Ascendant Estate: Multiple rooms, trophy gallery and private training area.
> Legendary Manor: Private forge, servants, vault and companion quarters.

From its "town should grow alongside the player" table: "Small rented room → Private house → Legendary
estate".

Elsewhere in the same document: a Furniture Store in the Market ("Purchase decorations for player housing")
and a Carpenter's Workshop in the Artisan District ("Craft furniture and construction materials").

Of these, the Inn, Bathhouse and Animal Shelter are built. The Companion Lodge, Real Estate Office, NPC
residences, Furniture Store and Carpenter's Workshop are not.

---

## 6. Differences between the three sources

Stated as facts only.

- **Tier names.** The game and the story files use Ruined Homestead, Mended Cottage, Timber House and Hearth
  Manor. Drew's design document uses Starter Room, Private Cottage, Ascendant Estate and Legendary Manor.
- **Where the player starts.** The game and story start the player in Bram's ruin. The design document starts
  them in a small rented room.
- **How the house grows.** In the game it is upgraded in place from the Home Board. The design document has a
  Real Estate Office for buying larger houses. The story files give that office the job of housing other
  residents.
- **House level and the seal.** The story says the house's level is the Ember seal's strength. In the game
  the level affects only HP, RP, garden beds and Hearth Power.
- **Home and the Inn.** A night at the Inn gives a bonus; a night at home does not.
- **The hearth.** The story's hearth is the fire in the house. The game's "Hearth Kitchen" is a yard
  facility, and the house has no fire the player can reach.
- **Chapters.** Items 6 and 8 to 13 in section 4 belong to chapters that exist only on paper.

---

## 7. How the project is built and tested

**Interiors.** `src/world/interiors.js` has helpers `room(id, w, d, { floor, wall })`,
`door(m, x, to, entry)`, `flight(m, x, z, dir, to, entry)` for stairs, `finish(m, name)` and
`piece(m, art, x, z, opts)` for furniture; rooms are registered in `INTERIORS` at the bottom. Interior maps
are `kind: 'interior', indoor: true` and use the indoor lighting preset in `src/systems/time.js`. A map
building enters a room through `enter: { map, entry }`. Every existing room has one fixed layout.

**Props.** The generic `furniture` prop (`src/world/props.js`) takes `art`, a sprite name from
`public/sprites/flora/`, and options `use: { kind, name, label, dx, dz, r }`, `read`, `glow`, `light`,
`hours`, `hidden` and `solid`. Each `use.kind` is handled in the interact code in `src/systems/game.js`.
Indoor sprites that already exist include `hearth`, `armchair`, `bookshelf`, `chest`, `desk`, `counter`,
`displaycase`, `curioshelf` and `kennel`.

**Art.** Sprites and textures come from one chat in Drew's ChatGPT account, driven through Chrome: a 4×2
sheet on flat magenta, saved to `art-src/`, then cut with `tools/process_flora.py` (or
`tools/process_texture.py` for textures). The memory note `art-pipeline-chatgpt.md` has the steps. New story
text is text-only; there is no voice-over for anything past Chapter 1.

**Camera.** Anything tall hides the ground north of it by about 1.35 tiles per unit of height, so tall things
go north of walkable ground and walkable ground is never left directly north of something tall.

**Checks.**

```bash
node tools/checks/reach.mjs "$PWD/src/world/maps.js"
```

Prints unreachable points per map. All three lists are currently empty.

```bash
node tools/checks/region.mjs "$PWD/src/world/maps.js" 34 48 24 40
```

Prints a region of the town as a tile grid (x0 x1 z0 z1, town-local). These numbers show the homestead yard.

```bash
npx vite build
```

**Testing.** The dev server is the `hearthmark` config in `.claude/launch.json`, port 5199. Drew's own save
is on `http://localhost:5199/`. All testing so far has been on `http://[::1]:5199/`, which keeps a separate
throwaway save. The debug handle is `window.HM`: `HM.cont()` continues the save, `HM.tp(x, z)` teleports in
world coordinates, `HM.G.save` is the save, `HM.G.ui.closeAll()` closes panels (Escape with nothing open
opens the pause menu). Editing a source file reloads the page. Every check so far used teleports and
hand-set values; nothing has been played through with the keyboard.

**Working rules Drew has set.**

- Say what the next step is before doing it.
- Record shortcuts, guesses and placeholders in `REVISIT.md`.
- The project is not a git repository. Nothing is committed unless Drew asks.
