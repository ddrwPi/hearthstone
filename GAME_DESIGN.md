# Hearthmark — Game Design

A small-town action RPG and life sim in an HD-2D diorama style: pixel-art characters and foliage standing in a lit 3D world, with tilt-shift depth of field and bloom. You farm, fish, cook, craft, rebuild a homestead and befriend the village. Then you take a sword into the rifts that broke the world.

Built with **Three.js + Vite**. The cast, the heroes, their portraits, the trees and bushes, the house's furniture and keepsakes and the main ground and wall textures are drawn art in `public/` (see *Asset pipeline*). Everything else is still generated in code, and so is any drawn piece whose file is missing. Music and sound are synthesised in code. Chapter 1's key lines are voiced; everything written since is text only.

---

## Running it

```bash
cd hearthmark
npm install
npm run dev        # http://localhost:5199
npm run build      # static build in dist/ (relative paths, host anywhere)
npm run lint:talk  # checks every talk line (tools/talk_lint.mjs)
npm run serve      # build, then serve it with the save-sync server (server/server.mjs)
npm run deploy     # pull and rebuild on the server (after a push)
```

The game is live at **https://hearthmark.techpal.store**. Saves go to `localStorage`; a sync code (System menu) carries a save between devices through the server. The title screen has Continue, New Game and Erase Save.

## Controls

| Key | Action |
| --- | --- |
| WASD / Arrows | Move (Shift to sprint) |
| J / Left click | Attack (3-hit combo) |
| Space | Dodge roll (invulnerable frames) |
| K / L | Use the Art in slot K / L (costs RP) |
| K + L | While Kindled: spend the Kindle on your Calling's signature |
| E / Enter | Talk, interact, gather, fish, advance dialogue |
| Q | Use quick item (Mending Draught) |
| R | Raise or lower Bram's lantern (once you carry it) |
| M | Bram's map |
| Tab / I | Menu (←/→ switch tabs) |
| Esc | Close the top window, or open System |
| Mouse wheel | Zoom camera |
| F8 | Dev server only: the talk overlay for whoever you face |

On a phone or tablet a touch layer replaces the keys: a stick, action buttons and a glowing circle for the signature (`src/ui/touch.js`, only on touchscreens; the desktop game is unchanged). Test it on the dev server with `?touch=1`.

---

## Story

### Premise
Ten years ago the sky over the kingdom of **Aurelith** cracked. Chaos poured through, and with it came **Rifts** and the monsters inside them. Some people **Awakened** with Marks of impossible strength. The **Bureau of Ascendancy** measures every Awakened on an **Assay Crystal** and ranks them from **S down to F**. Rank decides station, wealth and worth.

You Awakened three days ago with a Mark that matches no registry. The Bureau sends you to **Emberhollow**, a frontier village on the edge of the Whisperwood, and the crystal reads you as **F-rank**. Then a System window that nobody else can see opens in front of you:

> *The Assay measures what you are. The Hearth measures what you build.*

Your Mark is the **Hearthmark**. It grows from everything you build: your level and skills, but also your home, your friendships and your deeds. In this Solo-Leveling-style story the "weakest" Awakened rises by putting down roots.

### Chapter 1 — Ashes and Hearth (implemented)
1. **Registration**: Mira assesses you at the Bureau. You're Rank F, and the Hearthmark wakes.
2. **A Roof and Some Faces**: repair the ruined homestead and meet the village (Garrick, Lio, Tobin).
3. **Whispers in the Wood**: the tremors are Chaos Motes spilling from the Whisperwood. Clear them.
4. **The Crimson Rift**: track them to a rift in the north-west. **Sable**, an A-rank Ascendant, tells you to walk away. You don't.
5. **Rift Warden** boss fight, a two-phase arena battle. Sealing the rift is something "only S-ranks can do".
6. **Rank Up**: the crystal moves to E. Crystals don't move. In the capital, a Council crystal flickers.

### Chapter 2 — Embers in the Wall (implemented)
Opens on the first morning from Spring 8 once Chapter 1 is done; the quests come on the story clock, so a late player gets the same spacing (`src/systems/chapters.js`, quests in `src/data/story.js`, scenes in `src/data/ch2.js`, run time in `src/systems/story2.js`).
1. **Word from the Capital**: the High Assessor is coming to audit Mira.
2. **What Bram Kept** (any time once the house is a Timber House): the hatch opens on the cellar. Bram's lantern plays his last night in the house as it was; Bram Oakes was the Keeper of this house and the Warden you killed. Tell Tobin; he keeps the lantern a day on his bench, gives it back and names the cat Soot. The chessboard comes home.
3. **The Gale-day Coach**: Corvina Lisle, Percy Lyle and Commander Calloway arrive at the new coach stop; Lisle audits Mira and re-assays you.
4. **Lessons Have Begun**: Calloway opens the Combat Academy and watches you fight a trial; Garrick will not teach.
5. **A Fair Price**: Guildmaster Gaunt opens the Auction House and offers to buy your Mark. He buys finds and chaos shards at 60%.
6. **Cold Spots**: fires go out by themselves, windows go dark, frost in the plaza stops Rune Power coming back; the Festival Grounds sink into a pit with a rift over it, and Lisle shuts the Leisure District.
7. **An Empty Grate**: the tower's ward cracks and Thessaly Wynd, with the lantern in your hands, tells you what Keepers were.

### Cast
| Character | Role | Hook |
| --- | --- | --- |
| **Mira Ashdown** | Bureau Assessor | Kind but by-the-book. She's the first to notice your rank shouldn't be able to change. |
| **Garrick Vane** | Blacksmith | Gruff. Was B-rank until the rift at Kestrel Ford tore his Mark out, and the Council struck his name from the registry. |
| **Lio Fen** | Herbalist | Studies how Chaos changes plants. Senses your Mark "soaking into" places. |
| **Old Tobin** | Provisioner | Remembers when the valley was all farms. "Rank didn't put bread on tables. Turnips did." |
| **Sable** | A-Rank Ascendant | Cold, overworked rift-hunter. Rival first, maybe ally later. |
| **Wren Ashby** | Town gossip, 17 | First with the news. Kin only. Bondable. |
| **Hollis Brand** | Bureau porter, F-rank | Big, jolly, carries a shield he shouldn't. Bondable. |
| **Pell Crane** | Keeper of the board, 16, they/them | Unmarked daydreamer by the fountain. Kin only. Bondable. |
| Townsfolk in town from the start (`WORLD_PLAN.md` step 4e) | Linnet, Goldie, Calder, Nell, Maddy, Odessa, Rusk, Agathe, Bastian, Jory, Marten, Sully, Hale, the Whitlocks | Drawn, with homes, weeks and talk, and most have a favour to ask (`story/townsfolk.md`). The first six are bondable; the rest are villagers with no hearts. |
| **Jessamy Thorpe**, **Rhea Voss** | D-rank gate warden, C-rank hunter (`WORLD_PLAN.md` step 4f) | They fight beside you. Bondable. |
| **Percy Lyle** | D-Rank Ascendant (Chapter 2) | Sent to watch you. Pompous, frightened of horses, kind underneath. Bondable. |
| **Thessaly Wynd** | The Enchanter (Chapter 2) | Seventy-two, rude, throws things. Knows what a Keeper is. Bondable. |
| **Ysra Calloway** | Commander (Chapter 2) | Opens the Combat Academy. Bondable since step 4g. |
| Corvina Lisle, Marcellus Gaunt | High Assessor, Guildmaster (Chapter 2) | Villagers you can talk to; no hearts. |

Every bondable has **heart events at 3, 5, 7 and 10 hearts** (`src/data/talk/_events.js`), plus gift tastes that you learn as you give gifts. The ones the story so far can tell are written; the rest wait, locked, for the chapter that tells them, and a bond waits there with them. The 10-heart Hearthbond is written for the eleven women on the romance road (step 4g: the turn at 5, courting, the vow, moving in; `WORLD_PLAN.md` §7) and still locked for everyone else. The full cast, thirty-odd townsfolk and every bondable's heart events are in `story/`.

### Where it goes next
The story canon is in `story/` (start with `story/README.md`). In short: three main arcs, then an open-ended post-game.

| Arc | Chapters | Villain | Climax |
| --- | --- | --- | --- |
| **I — Ashes and Hearth** | 1–3, Spring Y1 | Guildmaster Gaunt and the Gilded Compact | Kindling, Spring 27 |
| **II — The Ranking Gate** | 4–7, Summer–Winter Y1 | Rook Halloran, the Hand | Hearthnight siege, Winter 29 |
| **III — The Hollow Crown** | 8–10, Spring–Summer Y2 | Primarch Orren Vesper | Highfire, Summer 13 Y2 |
| **The Reclamation** | open-ended | — | A Return each season |

Side stories run alongside (`story/side_stories.md`), and `story/expansion.md` covers adding later arcs.

---

## Systems

### Character progression
- **Level & stats**: STR, VIT, INT, AGI drive ATK, DEF, MATK, HP, RP, crit and speed. Every stat rises on level-up.
- **Skills (10)**: Swordplay, Arcana, Endurance, Athletics, Foraging, Fishing, Gardening, Cooking, Crafting and Charm. Each levels **by use** (Rune Factory style) and feeds a stat.
- **Traits**: pick one at character creation (Iron Will, Silver Tongue, Green Thumb, Night Owl, Swift, Scholar). More are earned in play: **Rift-Touched** (seal a rift), **Beloved** (5 hearts with anyone), **Homemaker** (Timber House) and **Angler** (Fishing Lv 5).
- **Callings** (`HERO_PLAN.md`, steps 1–3 built): the ways of the Seven Keepers, which only the Hearthmark can learn. You wear one at a time. A Calling ranks 1–10 by doing its kind of thing: Arts at ranks 1, 3, 5 and 8, passives at 2, 4, 6 and 9, and a signature spent from a full Kindle. Each Art upgrades twice, and each upgrade is a fork between two. Some ranks are lessons that wait on something in the world. Only **Ember** (the Watch) is playable: Rift Slash, Ember Bolt, Watch-fire and Ember Riposte, the signature Beacon, and lessons taught by your own hearth (a Mended Cottage for rank 4, a Timber House for rank 8). The other six are listed in the hearth's Calling panel, each with the person who may one day teach it (`src/data/callings.js`). Old saves start at Ember rank = level, up to 5.
- **Arts**: active skills slotted to K/L. Ember's four come with its ranks; **Hearth Ward** (level 5) and **Cyclone** (level 7) belong to no Calling.
- **Kindle** (`src/systems/kindle.js`): a meter that fills when you fight cleanly (blows, finishers, close dodges, kills) and empties when you are hit. Half full, motes drift off you; full, you are Kindled, with the Calling's light round you and its signature ready. A close dodge and the last foe of a fight slow time for a moment (a switch in System → Graphics turns it off). Kindle is not saved.
- **Equipment**: weapon, armor and accessory, bought at the forge or crafted. Relics drop unidentified and are appraised in the Artisan District.
- **Appearance**: the creator asks for a name and one of six drawn heroes (`src/data/heroes.js`); the portrait is cut from the chosen hero's sheet. Drawn heroes look the same whatever armour is equipped. Saves from before the hero picker keep their generated look, where body armour still changes the outfit cut (Hound-hide Vest gives a vest, Iron Mail gives plate with pauldrons).

### Hearth Power & Rank
**Hearth Power** = Level + Attributes + Bonds + Home + Skills + Deeds + Held land (`WORLD_PLAN.md` step 2). The Assay panel at the Bureau shows the breakdown. Story gates plus power thresholds unlock rank-ups: F 0, E 150, D 320, C 560, B 900, A 1400, S 2200. Once Chapter 2 has begun, each rank also waits for its chapter (D after Chapter 3, C after 4, B after 5, A after 6, S after 7; `Game.rankWaits`), as `story/main_story.md` asks. The HUD rank badge recolours per rank.

### Base progression (the homestead, east of the plaza)
The house is Bram's house, upgraded in place and built round its hearth. The build plan is `HOUSE_PLAN.md` and all nine of its steps are built; the shortcuts taken are in `REVISIT.md`.

- **House levels**: Ruined Homestead → Mended Cottage → Timber House → Hearth Manor. Each upgrade costs materials (and gold from the Timber House on), adds garden beds and feeds Hearth Power.
- **Rooms**: every level is a room you walk into. The ruin is four broken walls and a bedroll, open to the weather. The Cottage is one room. The Timber House has a loft, where the bed goes. The Manor has a great room and two bedrooms upstairs, one made up for a guest. The same things are in the same places at every level: the hearth and Bram's chair to the west, the table in the middle, the door to the south. The bed, the Storage Chest and a cellar hatch (it opens in Chapter 2, at the Timber House, on Bram's cellar) are indoors.
- **The hearth**: cold in the ruin, then a bigger and brighter fire at each level. After dark it is the light of the house. Once the Hearth Kitchen is fitted you cook at it. A night in a mended house gives what a night at the Inn gives (max HP +10% and move speed +5% for the day), free. **Hearth Ward** grows with the house: it heals 30 / 35 / 40 / 45% and lasts 4 / 4.5 / 5 / 5.5 seconds by level. Each morning you wake at home the System gives one line about the hearth.
- **The Warden's Core**: with the core in your pack, the hearth offers a choice. Lay it in the fire (permanent: the fire turns gold, a night at home also gives max RP +10%, a black cat takes to sleeping by the fire, and the Riftsteel Blade can never be made), or keep it to forge the blade. The choice is saved as `save.home.core`; it changes the line before Bram's last words in Chapter 2, and Soot is named there.
- **Supper**: before six, anyone at 3 hearts or more can be asked to supper. Guests wait at the homestead gate from six and sit at the table when you come in (two seats at the Cottage, three at the Timber House, four at the Manor). You serve one cooked dish, a portion for each person. One guest is a private evening (60 bond points, and a scene chosen by hearts); several are company (30 points each, and scenes between the guests). Each guest reacts to the dish by their gift tastes. The dish's ATK or DEF bonus lasts all of the next day, and with company max RP is +10% that day too. The town hears about it. Tobin invites himself to the first one. You can also eat alone.
- **Keepsakes**: seventeen things that come to stay in the house, each in its own fixed spot with a look-at line. Ten are brought by guests to their first supper (one from each of the ten bondables of Chapters 1 and 2; the nine bondable since bring nothing yet); the other seven are earned out in the world (sealing the rift, a rank, the trials, a first gate, a moon koi, five appraised finds, a pet). The list is `src/data/keepsakes.js`.
- **Room styles**: a style is a floor, a wall, a rug and a wall hanging for every room. "As Bram Left It" is the default; "Whitewash and Rush Matting" and "Oak Panelling and Red Wool" are made once at the Workbench and switched on the Home Board. Looks only.
- **Facilities**: Workbench (crafting), Hearth Kitchen (fitted to the hearth indoors; cooking), Garden Beds, Shipping Bin, Storage Chest (60 slots, indoors), Training Dummy, Hearth Lanterns (Timber House on).
- Build everything from the **Home Board** next to the house. It has two tabs: Homestead (upgrades and facilities) and Rooms (styles).

### Relationships
Talk daily and give gifts (loved, liked, neutral or disliked). Hearts raise Hearth Power, unlock heart events and can earn the Beloved trait. The Bonds tab tracks the gift reactions you've learned and how many of each person's heart stories you've seen. From 3 hearts you can also ask someone to supper at your house (see the homestead, above); a dish they taste there is learned the same way.

**The talk system** (`TALK_SYSTEM.md`, all six steps built) is what makes the town feel lived in. Every conversation goes through one selector over what the person knows and feels today; the lines are data in `src/data/talk/`.
- **Their own stories.** Each person has beats that move on whether or not you visit. Some have a window, and if you miss it you hear about it afterwards, in the past tense. Birthdays, and the date of the lapsed Seedfair, come round every year.
- **News and gossip.** People react to what you do (a rank, a dice win, a supper, a fall in a gate) once they've heard. Those who saw it know the same day; the rest hear after a delay that depends on who they talk to.
- **Moods.** Each morning everyone wakes bright, fine, low or busy, by their temper, the weather and what happened lately. It shows only in what they say.
- **Out loud.** People say things as you walk past, and two who stand together talk to each other (the fountain regulars at 20:00, the Moon-day lanterns).
- **The week.** Everyone has a weekly routine: the Sun-day market, the Root-day Soakers, Hearth-day chess on Tobin's porch, Star-day stories. Festival days change it (`src/data/calendar.js`; Harvest Weigh, Lanternfall and Quiet Day are held, the rest wait to be brought back). At most one big piece of news reaches the town a day.
- **Heart events** at 3, 5, 7 and 10 hearts (`src/data/talk/_events.js`). The ones Chapters 1 and 2 can tell are written; the rest are locked and name their chapter, and the 10-heart Hearthbond is written for the eleven women on the romance road (step 4g) and locked for everyone else.

The lines written since Chapter 1 are text only. `npm run lint:talk` checks them all, spoilers included.

### Life sim
- **Time**: 1 real second = 1.5 game minutes, so a 6 AM–2 AM day lasts about 13 real minutes. Day/night lighting, weather, and shop hours. Staying out past 2 AM makes you pass out.
- **Farming**: plant, water, wait, harvest. Rain waters the crops for you.
- **Fishing**: a timing mini-game. Catches depend on time of day, Fishing level and the Angler trait.
- **Gathering**: trees, rocks, ore, herbs and berries respawn daily.
- **Cooking & crafting**: recipes use gathered and bought ingredients. You cook at the hearth in your house and craft at the Workbench in the yard.
- **Shipping bin**: sells overnight, with a morning report.
- **Bounty board**: three daily jobs (hunt, gather, deliver) for gold, XP and Hearth Power.
- **Around town**: the bakery and the pedlar's cart; the tavern (menu, a true rumour a day, the Three Embers dice table; shut with the Leisure District from the middle of Chapter 2 until Chapter 3 ends); the Inn (wake rested) and the Bathhouse (full recovery); a pet from the Animal Shelter that walks with you; a blessing a day at the Sanctuary altar and a skill studied a day at the Arcane Library; appraisal and salvage in the Artisan District; the Auction House buys finds and chaos shards (Chapter 2).

### Combat
Real-time action: a 3-hit sword combo (each hit has its own poses: a quick coil into a close cut, a wide swing back the other way, then a longer wind-up into an overhead finisher; timings live in `COMBO` in `src/art/characters.js`), dodge roll with i-frames, Arts on cooldowns with an RP cost, burning, hitstop, knockback, damage numbers and crits. What the blows and Arts look like is under *Skill effects* in the visual pipeline. Movement eases in and out, leans into a sprint and settles on a stop. Kindle and the Calling's signature sit on top (see *Character progression*). Enemies are Chaos Mote, Rift Hound, Thornling and Rift Wisp, with a named guardian at each wild rift and Old Brindle in the Deepwood. Jessamy and Rhea can fight beside you, with three moves each and simple orders (`src/systems/team.js`, `WORLD_PLAN.md` step 4f). The **Rift Warden** boss has telegraphed slams and sweeps, enrages at low HP and summons Motes. Five **trials** in the Combat District send waves at you for a purse, and four **gates** (E, D, C, B) in the Gate Quarter are once-a-day dungeons with a guardian and a chest. If you fall, a hunter carries you home and you lose 10% of your gold; fall in a gate and you wake at the Hospital.

### World
- **Emberhollow**: a Grand Plaza with the Bureau to the north and seven districts round it, each opened by a town project you pay for (the Gate Quarter opens at Rank E instead): Market, Combat, Artisan, Leisure, Gate Quarter, Gardens and Sanctuary, and Residential. Walk-in interiors: the Bureau's four floors, the Appraisal Office, the tavern, the Gate Chamber, the Arcane Library, and from Chapter 2 the Combat Academy, the Auction House and Thessaly's tower. Your house is east of the plaza, with a room for every tier and Bram's cellar under the Timber House. The shortcuts and what's still empty are in `REVISIT.md`.
- **The Whisperwood**: a forest with roaming monsters, gatherables and the rift clearing.
- **The Deepwood**: old forest west of the Whisperwood, from Rank E (`WORLD_PLAN.md` step 3). Both woods are land to hold: thin, kept or held (`src/systems/land.js`).
- **The Crimson Rift**: a floating chaos island with the boss arena.
- **The gates**: four fixed island chains, one per rank (`src/data/gates.js`).

---

## Visual pipeline (HD-2D)
- Perspective camera (fov 30) looking down at the diorama. **Tilt-shift DoF** blurs above and below a focus band, with **UnrealBloom**, ACES tone mapping and a colour grade pass with flash and fade.
- Characters and foliage are **billboarded pixel sprites** using Lambert lighting, so they take the sun, lamps and shadows like 3D objects. Terrain and foliage use 16 px per world unit; characters use 72 px per unit, so a person stands about 1.5 units tall (around 80% of a doorway) with a much finer pixel grain, like HD-2D sprites. Character textures blend when drawn smaller than 1:1 so their thin outlines don't flicker. Foliage is instanced and sways in the wind.
- Human sprites follow a chunky JRPG style in the vein of Octopath Traveler's overworld sprites: about three heads tall, with big hair silhouettes, anime eyes with a white glint, and cel shading from a top-left light. A finishing pass adds a thin lit edge and core shadow to every form, strand lines in the hair and fold lines in cloth.
- **Sprite palette rules** (all applied by `ramp()` in `src/art/characters.js`, so any `look` colour works): colours are graded slightly moodier so sunlight and bloom don't wash them out; each material gets hue-shifted tones (warm highlight, rich midtone, cool purple-navy shadow); outlines are never black. The outer line is tinted by the material it wraps (espresso around warm colours, indigo around cool ones), relaxes to a lighter ink along lit top-left edges, and lines inside the figure use that lighter ink too.
- Loose pieces (scarf tails, capes, mantles, ponytails, satchels) follow one `sway` value: they swing with the stride and drift while the character breathes in the idle frames.
- Geometry is built in code: tile-height terrain, timber-frame buildings and props.
- **Occluder dither**: anything between the camera and the player dissolves in a Bayer pattern so you never lose your character.
- Time-of-day lighting, fog, fireflies, lamps that light at dusk, and per-area moods (forest canopy, rift violet).
- DoF and bloom can be turned off in Menu → System for slower machines.

### Skill effects
Blows, Arts, shots in flight and the Calling's lights are all made one way (`src/world/vfx.js` is the toolkit; `src/entities/skillfx.js` has one function per skill, with every colour in `PAL` at the top).
- **Shapes in the world.** An effect is a few simple meshes standing in the diorama: a flat arc, a strip, an open tube, a dome, a ball, a teardrop, a disc on the ground. Seen from the tilted camera they have depth, which a card facing the camera does not.
- **One shader for all of them.** Two samples of a tiling noise texture scroll across the mesh and are multiplied by a mask that gives the shape (a crescent, a ring, a streak, a rim). The effect is then **eroded**: a threshold rises over its life and eats it away into streaks and flakes, so nothing simply fades out. What is left is coloured by a three-step ramp: a deep edge, a saturated body and a white core.
- **The core feeds the bloom.** Only the core is written brighter than white, and it is kept small. Most of the body covers what is behind it instead of adding light to it, which is what keeps the colour on sunlit stone and grass.
- **Sparks** are quads drawn back along their own velocity, so a fast one is a streak and a slow one a dot.
- **Light.** Two point lights wait dark in every map and are lent to effects, so a bolt lights the ground it crosses and a burst lights the sprites round it. The number of lights never changes mid-fight, so nothing stalls.
- **Hit-stop holds effects too.** They run on the game clock, so a cut hangs in the air for the same beat the blow does.
- **What each one is.**
  - *Sword combo*: a streaked blue crescent with a white edge, swept flat in front of the hero and leaning to one side. The second hit sweeps the other way; the finisher is wider and sends a ring across the ground.
  - *Rift Slash*: a blade of light dragged behind the dash, copies of the hero left where he passed, a jagged violet crack along the ground that outlasts the rest, and a wide cut where the dash ends.
  - *Ember Bolt*: a burning teardrop with a white core, sparks shed behind it and a light travelling with it; a flash at the hand, and a burst of fire with a ground ring where it lands.
  - *Hearth Ward*: a circle of marks opens underfoot, a column of light goes up through it and a gold dome closes over the hero. The circle and the dome stay for as long as the ward holds, and flare when it turns a blow.
  - *Cyclone*: two blades of wind chasing each other in a wide flat ring, inside thin streaks of rising air.
  - *A blow landing*: a star of light and sparks thrown the way the blow was going; a critical adds a ring and a flash of light. The colour is the Art's own.
  - *The dodge* leaves a few pale copies of the hero behind.
  - *Enemy shots* are the same teardrop as Ember Bolt in the enemy's colour.
  - Watch-fire, Ember Riposte, Beacon, burning ground and the Kindle light are built from the same pieces.
- **Making a new one.** Layer it the way the others are: a shaped body of noise, a thin white line or core inside it, a mark on the ground, sparks, a light. Then turn `gain` (overall brightness), `hot` (how far past white the core goes), `occlude` (how much it covers what is behind) and the erosion timing until it reads at midday, which is the hardest light for it.
- Enemy deaths, the Warden's ground warnings, level-up and healing still use the older round particles (`src/world/particles.js`). Open questions, including that none of this has been seen on the phone, are in `REVISIT.md` under *Skill effects*.

---

## Asset pipeline (drawn art over a procedural fallback)

Everything has a procedural version in code, and drawn art replaces it piece by piece with no engine changes: if a drawn file is missing, the game falls back to the generated one. The drawn art so far comes from one image-generation chat and is processed by the scripts in `tools/` (needs Pillow). Drawn props must read as solid objects seen from above at an angle, not flat cards.

### Portraits
Add `portrait: 'portraits/mira.png'` to an NPC in `src/data/npcs.js`. `portraitURL()` uses it instead of the generated pixel bust. Put the files in `public/portraits/`. Use relative paths so the build works from any folder. Everyone with a name in the game so far has one: the main five, Wren, Hollis, Pell, the heroes, Bram, the Chapter 2 arrivals, the coachman, the seventeen townsfolk of `WORLD_PLAN.md` step 4e, Jessamy and Rhea.

### Trees, bushes, furniture and keepsakes
`tools/process_flora.py` cuts a generated sheet into sprites in `public/sprites/flora/` and writes their measured shapes to `src/art/flora_sheets.js` (its docstring has the exact command for every sheet so far). House furniture and keepsakes go through the same script. `src/world/relief.js` then wraps a drawn piece over the planes it really has (a front, a top, legs) so it takes light and shadow like a solid thing.

### Textures
`tools/process_texture.py` turns a seamless image into `public/textures/<key>.png` and records it in `src/art/texture_sheets.js`. Drawn so far: the plaza, cobble, stone, three floors and three walls.

### Character & monster sprites (PixelLab, Retro Diffusion, Aseprite)
Characters use an **80×120 frame grid with 11 columns** (stand, walk1, walk2, walk3, attack, idle1, idle2, idle3, wind-up, wide slash, finisher) **× 4 rows** (down, up, left, right), drawn at 72 px per world unit. Shapes are authored in a 40×60 design space and painted at `RES` = 2 fine pixels per unit; everything below the hips is stretched by `LEG` for longer legs. Walking plays `WALK_FRAMES` (1, 2, 3, 0) and standing still plays `IDLE_FRAMES` (0, 5, 6, 7), a slow breath. See `src/art/characters.js` (`FRAME_W`, `FRAME_H`, `COLS`, `ROWS`, `CHAR_PPU`). The generator paints each frame from shapes, so a character is just a `look`:

| Field | Values |
| --- | --- |
| `hairStyle` | spiky, short, swept, wild, long, ponytail, bob, buns, topknot, bald |
| `cut` | tunic, coat, robe, vest, dress, armor, apron |
| `eyeStyle` | round, soft (lashes), sharp (narrow, with brows), old (closed) |
| `build` | normal, broad, slim |
| colours | `skin`, `hair`, `eyes`, `outfit`, `accent` (trim), `inner` (shirt), `pants`, `boots`, `belt`, `gloves` |
| gear | `acc` / `extra` with `accColor`, or `gear: [['flower', '#ff7ab0'], ['pack', '#a07040']]`. Kinds: scarf, cape, mantle (half-cloak over one shoulder), headband, shield, pack, satchel (strap and hip bag), hat, circlet, flower, beard. |
| `blush` | `true` adds cheek blush |

Open **`/sprite-lab.html`** on the dev server to see every character's full sheet and portrait. Add `?focus=0,1&cols=0,4&rows=0,2&z=8` for close-ups of chosen characters, frames and directions. **Drawn sheets.** The cast and the default hero use drawn art instead of the generator: a look with `sheet: 'mira'` loads `public/sprites/mira.png`, a PNG in the same layout as a generated sheet (11 columns × 4 rows of 80×120 frames, 880×480). An 8-column sheet (640×480, no combo poses) also loads; its single attack frame is reused for the three combo columns, which is how the NPC sheets work. Most NPC sheets are now 10 columns (800×480): the 8 plus a sitting and a working pose (`--poses-into`, `WORLD_PLAN.md` step 4d); Jessamy's and Rhea's are 13, with their weapon poses. Sheets are preloaded at startup by `preloadSheets()`; if a file is missing or the wrong size, that character falls back to the generator, so the rest of the `look` is still worth keeping. The current sheets were generated as 4×3 pose grids (front, back and side rows; stand and three walk poses, plus an attack pose for the hero) on a flat magenta background, then keyed, scaled to about 106 px tall, palette-reduced and packed into the game layout; idle frames are the standing pose with the upper body lowered a pixel, the right-facing row is the left row mirrored, and NPC attack frames reuse a walk pose. The character creator is a picker over the drawn heroes listed in `src/data/heroes.js`. Drawn characters do not change with equipped armour. To add or replace one, generate a pose grid in the same style and run `python3 tools/process_sheet.py <grid.png> public/sprites/<id>.png` (add `--cols 5` when the grid has an attack column; needs Pillow), then set `sheet: '<id>'` on the look. Combo poses are a second grid per hero (columns: stand, wind-up, wide slash, overhead finisher; same three rows) merged in with `python3 tools/process_sheet.py <combo-grid.png> public/sprites/<id>.png --attack-into <8-column sheet.png>`. A hero's sheet may also be 8 rows tall (880×960) with three-quarter rows for walking on a diagonal: rows 4–7 are down-left and up-left (drawn, facing left) and down-right and up-right (mirrored); the player then stands, walks and rolls in eight facings and attacks on the four straight rows. The Wanderer's and the Sentinel's sheets have these rows. The Wanderer's sheet is also 19 columns wide (1520×960): after its 11, a drawn eight-frame walk per row, of which the game plays frames 1, 3, 5 and 7 as its four-frame walk (`--walk8-into`). Plan, prompts, reference pictures and the `--diag-into` command are in `art-src/heroes/PROMPTS.md`. Monsters work the same way through `monsterSheet(kind)` in `src/art/sprites.js`. Trees, bushes, rocks and so on are single canvases from the `*Sprite()` functions and can be replaced the same way.

### Voice acting (ElevenLabs)
Dialogue lines accept an optional third element: `['mira', 'Rank... F.', 'vo/mira_assess_04.mp3']` (files in `public/vo/`). Or set one resolver for everything:
```js
// e.g. in main.js after createUI()
G.ui.dialogue.voiceResolver = (speaker, text) => VO_INDEX[`${speaker}:${text}`] ?? null;
```
A clip plays when the line appears and stops when the next line appears. While a voice is playing, the typing blip is muted. Chapter 1's narration, System lines, key cast lines and the 3-heart scenes of Mira, Garrick, Lio and Tobin are voiced with ElevenLabs: the cast is in `VOICE_CAST.md`, the clips are in `public/vo/`, and `node tools/build_vo_index.mjs` rebuilds `src/data/vo_index.js` from them. Never change the text of a voiced line. Everything written after Chapter 1 is text only for now.

### Music & SFX (Suno, ElevenLabs Music / SFX, Udio)
`src/core/audio.js` synthesises ambient tracks per area (town day/night, forest, rift, boss) and all SFX. To use recorded tracks, swap `Audio.music(name)` to stream a file with `Audio.playFile(url)` and a looping `<audio>` element.

---

## Code map
```
src/core/       engine (renderer, post FX, camera), input, audio, global state
src/art/        pixel art: the character generator, monsters, foliage, icons, textures, and the tables of drawn sheets (flora_sheets, texture_sheets)
src/world/      maps (layout data), interiors (incl. the house's rooms), world builder, buildings, props, relief (drawn furniture given depth), particles, vfx (the skill-effect shader, sparks and effect lights), shared shaders
src/entities/   actor base, player, NPCs, enemies (incl. boss), pets, fire, the Kindle aura, skill effects
src/systems/    game orchestrator, time/weather, stats/ranks, combat, Callings and Kindle, inventory, quests, chapters (the story clock), staged scenes (stage), Chapter 2's run time (story2), bonds, talk, memory, facts, life (moods, routines, festivals), voices (barks and exchanges), base, supper, keepsakes, trials, gates, tavern, save, cloud sync
src/data/       items, recipes, shops, NPCs & gifts & weekly routines, quests, scenes (Chapter 2's in ch2), bounties, Callings, the calendar, gates, talk lines (talk/, heart events in talk/_events.js), the house's words (hearth), keepsakes, room styles (rooms), the voice index
src/ui/         HUD, dialogue, panels (shops/craft/build/fishing/assay), menu, title & creator, touch controls, sync, the dev talk overlay
server/         the static server and the save-sync API for the hosted game
tools/          art processing (process_sheet, process_flora, process_texture), talk_lint, build_vo_index, checks/
```
Content is data-driven. You can add a quest, scene, item, recipe, NPC or line of talk by editing the files in `src/data/` without touching engine code.

## Plans and where things stand
- **`REVISIT.md`**: every shortcut, guess and placeholder, by build phase. Open items are `[ ]`.
- **Chapter 3** (the end of Arc I) needs no new outdoor maps, only the vault under the Auction House. When a chapter is built, its talk lines and its locked heart events (`_events.js`) are written with it.
- **`WORLD_PLAN.md`**: the land outside town, the RPG loop, unnamed townsfolk, a team of Awakened and the love interests (`story/love_interests.md`). Steps 0 to 4g of its order of work are built (2026-12-16 and 17); step 5, the East Road, is the next in that order. Drew's decisions so far are in its last section; the rest is a proposal.
- **`HERO_PLAN.md`**: steps 1–3 are built; the rest (looks in layers, a wardrobe and barber, new drawn frames, the other Callings) is not agreed yet.
- **The Hearthbond** at 10 hearts: decided 2026-12-17 for romance (one romantic Hearthbond; she moves in once the house has room). What a kin vow does for the rest of the cast is still open.
- Festivals other than Harvest Weigh, Lanternfall and Quiet Day wait for the Board side story. Seasons with crop rotation and seasonal bounties are not built.
- A dungeon floor generator for repeatable rifts; gamepad support.
