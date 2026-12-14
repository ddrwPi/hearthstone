# Hearthmark — Game Design

A small-town action RPG and life sim in an HD-2D diorama style: pixel-art characters and foliage standing in a lit 3D world, with tilt-shift depth of field and bloom. You farm, fish, cook, craft, rebuild a homestead and befriend the village. Then you take a sword into the rifts that broke the world.

Built with **Three.js + Vite**. All art, music and sound are generated procedurally in code today, so the game runs with no asset files. Every part has a hook for real assets (see *Asset pipeline*).

---

## Running it

```bash
cd hearthmark
npm install
npm run dev        # http://localhost:5199
npm run build      # static build in dist/ (relative paths, host anywhere)
```

Saves go to `localStorage`. The title screen has Continue, New Game and Erase Save.

## Controls

| Key | Action |
| --- | --- |
| WASD / Arrows | Move (Shift to sprint) |
| J / Left click | Attack (3-hit combo) |
| Space | Dodge roll (invulnerable frames) |
| K / L | Use the Art in slot K / L (costs RP) |
| E / Enter | Talk, interact, gather, fish, advance dialogue |
| Q | Use quick item (Mending Draught) |
| Tab / I | Menu (←/→ switch tabs) |
| Esc | Close the top window, or open System |
| Mouse wheel | Zoom camera |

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

### Cast
| Character | Role | Hook |
| --- | --- | --- |
| **Mira Ashdown** | Bureau Assessor | Kind but by-the-book. She's the first to notice your rank shouldn't be able to change. |
| **Garrick Vane** | Blacksmith | Gruff. Was B-rank until the rift at Kestrel Ford tore his Mark out, and the Council struck his name from the registry. |
| **Lio Fen** | Herbalist | Studies how Chaos changes plants. Senses your Mark "soaking into" places. |
| **Old Tobin** | Provisioner | Remembers when the valley was all farms. "Rank didn't put bread on tables. Turnips did." |
| **Sable** | A-Rank Ascendant | Cold, overworked rift-hunter. Rival first, maybe ally later. |
| Villagers | Wren, Hollis, Pell… | Ambient barks about ranks, tremors and life in the village. |

Mira, Garrick, Lio and Tobin each have a **3-heart story event** (Sable's is written in `story/characters.md` but not built), plus gift tastes that you learn as you give gifts. The full cast, thirty-odd townsfolk and every bondable's heart events are in `story/`.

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
- **Arts**: active skills unlocked by level and slotted to K/L. Rift Slash, Ember Bolt, Hearth Ward and Cyclone.
- **Equipment**: weapon, armor and accessory, bought at the forge or crafted.
- **Appearance**: the creator asks for a name and one of six drawn heroes (`src/data/heroes.js`); the portrait is cut from the chosen hero's sheet. Drawn heroes look the same whatever armour is equipped. Saves from before the hero picker keep their generated look, where body armour still changes the outfit cut (Hound-hide Vest gives a vest, Iron Mail gives plate with pauldrons).

### Hearth Power & Rank
**Hearth Power** = Level + Attributes + Bonds + Home + Skills + Deeds. The Assay panel at the Bureau shows the breakdown. Story gates plus power thresholds unlock rank-ups: F 0, E 150, D 320, C 560, B 900, A 1400, S 2200. The HUD rank badge recolours per rank.

### Base progression (the homestead, east of the plaza)
- **House levels**: Ruined Homestead → Mended Cottage → Timber House → Hearth Manor. Each costs wood, stone, iron and gold, adds garden beds and feeds Hearth Power.
- **Facilities**: Workbench (crafting), Kitchen (cooking), Garden beds, Shipping Bin, Storage Chest (60 slots), Training Dummy, Lanterns.
- Build everything from the **Home Board** next to the house.

### Relationships
Talk daily and give gifts (loved, liked, neutral or disliked). Hearts raise Hearth Power, unlock story events and can earn the Beloved trait. The Bonds tab tracks the gift reactions you've learned.

**In progress:** the talk system that makes NPCs react to what you do, gossip, keep their own story going between visits and talk to each other. The build spec is `TALK_SYSTEM.md`. Step 1, the engine, is built: every conversation goes through it, and each person's lines live in `src/data/talk/`. Step 2 is built too: the main five, Wren, Hollis and Pell have their own news, birthdays, reactions and opinions through Chapter 1 and the weeks after.

### Life sim
- **Time**: 1 real second = 1.5 game minutes, so a 6 AM–2 AM day lasts about 13 real minutes. Day/night lighting, weather, and shop hours. Staying out past 2 AM makes you pass out.
- **Farming**: plant, water, wait, harvest. Rain waters the crops for you.
- **Fishing**: a timing mini-game. Catches depend on time of day, Fishing level and the Angler trait.
- **Gathering**: trees, rocks, ore, herbs and berries respawn daily.
- **Cooking & crafting**: recipes use gathered and bought ingredients.
- **Shipping bin**: sells overnight, with a morning report.
- **Bounty board**: three daily jobs (hunt, gather, deliver) for gold, XP and Hearth Power.

### Combat
Real-time action: a 3-hit sword combo (each hit has its own poses: a quick coil into a close cut, a wide swing back the other way, then a longer wind-up into an overhead finisher; timings live in `COMBO` in `src/art/characters.js`), dodge roll with i-frames, Arts on cooldowns with an RP cost, hitstop, knockback, damage numbers and crits. Enemies are Chaos Mote, Rift Hound, Thornling and Rift Wisp. The **Rift Warden** boss has telegraphed slams and sweeps, enrages at low HP and summons Motes. If you fall, a hunter carries you home and you lose 10% of your gold.

### World
- **Emberhollow**: the town, plaza, shops, Bureau, pond and your homestead.
- **The Whisperwood**: a forest with roaming monsters, gatherables and the rift clearing.
- **The Crimson Rift**: a floating chaos island with the boss arena.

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

---

## Asset pipeline (swap procedural → real assets)

The game ships fully procedural. Each hook below lets you drop in generated assets with no engine changes.

### Portraits (ChatGPT Images / Higgsfield / Midjourney)
Add `portrait: 'portraits/mira.png'` to an NPC in `src/data/npcs.js`. `portraitURL()` uses it instead of the generated pixel bust. Put the files in `public/portraits/`. Use relative paths so the build works from any folder.
*Prompt tip:* "HD-2D JRPG character portrait, bust, painterly anime, soft rim light, transparent background, 512×512", plus the character's look and personality from the cast table.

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

Open **`/sprite-lab.html`** on the dev server to see every character's full sheet and portrait. Add `?focus=0,1&cols=0,4&rows=0,2&z=8` for close-ups of chosen characters, frames and directions. **Drawn sheets.** The cast and the default hero use drawn art instead of the generator: a look with `sheet: 'mira'` loads `public/sprites/mira.png`, a PNG in the same layout as a generated sheet (11 columns × 4 rows of 80×120 frames, 880×480). An 8-column sheet (640×480, no combo poses) also loads; its single attack frame is reused for the three combo columns, which is how the NPC sheets work. Sheets are preloaded at startup by `preloadSheets()`; if a file is missing or the wrong size, that character falls back to the generator, so the rest of the `look` is still worth keeping. The current sheets were generated as 4×3 pose grids (front, back and side rows; stand and three walk poses, plus an attack pose for the hero) on a flat magenta background, then keyed, scaled to about 106 px tall, palette-reduced and packed into the game layout; idle frames are the standing pose with the upper body lowered a pixel, the right-facing row is the left row mirrored, and NPC attack frames reuse a walk pose. The character creator is a picker over the drawn heroes listed in `src/data/heroes.js`. Drawn characters do not change with equipped armour. To add or replace one, generate a pose grid in the same style and run `python3 tools/process_sheet.py <grid.png> public/sprites/<id>.png` (add `--cols 5` when the grid has an attack column; needs Pillow), then set `sheet: '<id>'` on the look. Combo poses are a second grid per hero (columns: stand, wind-up, wide slash, overhead finisher; same three rows) merged in with `python3 tools/process_sheet.py <combo-grid.png> public/sprites/<id>.png --attack-into <8-column sheet.png>`. Monsters work the same way through `monsterSheet(kind)` in `src/art/sprites.js`. Trees, bushes, rocks and so on are single canvases from the `*Sprite()` functions and can be replaced the same way.

### Voice acting (ElevenLabs)
Dialogue lines accept an optional third element: `['mira', 'Rank... F.', 'vo/mira_assess_04.mp3']` (files in `public/vo/`). Or set one resolver for everything:
```js
// e.g. in main.js after createUI()
G.ui.dialogue.voiceResolver = (speaker, text) => VO_INDEX[`${speaker}:${text}`] ?? null;
```
A clip plays when the line appears and stops when the next line appears. While a voice is playing, the typing blip is muted. A good workflow is to export every line from `src/data/story.js` and `npcs.js` to CSV, batch it through ElevenLabs with one voice per character, and build `VO_INDEX` from the CSV.

### Music & SFX (Suno, ElevenLabs Music / SFX, Udio)
`src/core/audio.js` synthesises ambient tracks per area (town day/night, forest, rift, boss) and all SFX. To use recorded tracks, swap `Audio.music(name)` to stream a file with `Audio.playFile(url)` and a looping `<audio>` element.

---

## Code map
```
src/core/       engine (renderer, post FX, camera), input, audio, global state
src/art/        procedural pixel art: characters, monsters, foliage, icons, textures
src/world/      maps (layout data), world builder, buildings, props, particles, shared shaders
src/entities/   actor base, player, NPCs, enemies (incl. boss), effects
src/systems/    game orchestrator, time/weather, stats/ranks, combat, inventory, quests, bonds, base, save
src/data/       items, recipes, shops, NPCs & gifts, quests, scenes, bounties
src/ui/         HUD, dialogue, panels (shops/craft/build/fishing/assay), menu, title & creator
```
Content is data-driven. You can add a quest, scene, item, recipe or NPC by editing the files in `src/data/` without touching engine code.

## Roadmap ideas
- Chapters 2–3 (Arc I) need no new outdoor maps, only the vault under the Auction House. Arc II brings the capital. More rifts with rank-gated difficulty.
- Seasons with crop rotation, festivals (the calendar is in `story/world.md`) and seasonal bounties.
- The **Hearthbond** at 10 hearts (romantic or sworn kin; see `story/README.md`), with the partner moving into the Manor.
- A dungeon floor generator for repeatable rifts.
- Mobile and touch controls, gamepad support.
- Swap in generated portraits and VO for the main cast first: they deliver the most for the effort.
