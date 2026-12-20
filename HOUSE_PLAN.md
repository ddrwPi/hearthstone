# Build plan: the house

Written 2026-12-13. **Built so far:** step 1, the rooms; step 2, the hearth; step 3, Bram's things; step 4, the
supper engine; step 5, the supper writing (all 2026-12-13); step 6, keepsakes; step 7, room styles (both 2026-12-14). Their
shortcuts are in `REVISIT.md`. Step 8, art, is done (2026-12-15): all four sheets (Home furniture, Home dressing, Keepsakes 1, Keepsakes 2 and styles) and
the four textures are drawn and in the rooms, with the way drawn pieces are given depth (`src/world/relief.js`).
Step 9, paperwork, is done (2026-12-15): the base section of `GAME_DESIGN.md`, the supper note in `TALK_SYSTEM.md`,
the house in `story/world.md`, and a gathered house section at the head of the house notes in `REVISIT.md`.
All nine steps are built. The design they build is in section 1; the code they
touch was read on 2026-12-13 and is named throughout.

## 1. What was decided

- It is **Bram's house**: the four existing tiers, upgraded in place, with a room you can walk into from day one.
- The room is built round **the hearth**. Cooking, sleeping, saving and storage move indoors.
- **Supper** is the one new thing to do, and it changes with who you invite. One guest is a private evening
  and they notice. Several guests are company and talk to each other.
- **Decorating** is keepsakes in fixed spots plus whole-room styles. Nothing is placed tile by tile.
- **The seal's strength** is shown by the fire and the System, and it strengthens Hearth Ward.
- **First build** is everything Chapter 1 can carry. The cellar hatch is there but shut.

Two things the canon holds back until Chapter 2, which this build must not give away
(`story/mysteries.md:21-23`): that the Warden was Bram, and that the house keeps the Ember seal. So in this
build the System talks about "the hearth" and its strength, never "the Ember seal", and nothing names the
Warden.

## 2. The rooms

Each tier is its own fixed map, so `tools/checks/reach.mjs` covers all of them. Furniture keeps the same
places from tier to tier: the hearth and Bram's chair on the west side, the table in the middle, the door at
the bottom. Each upgrade adds room to the east and then upstairs.

| Tier | Maps | Size | What is in it |
|---|---|---|---|
| Ruined Homestead | `home_0` | 9 × 6 | Same floor plan as the cottage, broken. Cold grate, bedroll, Bram's chair under a fallen beam, rubble, grass coming through the boards. Open to the sky: daylight, night and rain all come in. |
| Mended Cottage | `home_1` | 9 × 6 | Lit hearth, Bram's chair, bed, chest, table for you and two guests, mantel and windowsill for keepsakes, cellar hatch. |
| Timber House | `home_2`, `home_2_up` | 11 × 7, loft 8 × 5 | Table for three guests, a shelf for keepsakes, pet basket by the fire, stairs. The bed moves up to the loft. |
| Hearth Manor | `home_3`, `home_3_up` | 13 × 8, upstairs 11 × 6 | Great hearth with a wide mantel, long table for four guests, display case, banner. Upstairs: your bedroom and a made-up guest room with nobody in it yet. |

The cottage, as a sketch (north at the top, the camera looks in from the south):

```
   1  2  3  4  5  6  7  8  9
1  .  H  H  C  .  s  .  B  B      H hearth and mantel   C Bram's chair
2  .  .  .  .  .  .  .  B  B      s windowsill          B bed
3  .  .  .  .  T  T  .  .  .      T table and stools    K chest
4  X  .  .  .  T  T  .  .  K      X cellar hatch (shut)
5  .  .  .  .  .  .  .  .  .
6  .  .  .  .  .  .  .  .  .
            door (4-5)
```

What each thing does:

- **Door.** The house's door in the yard takes you in. Leaving puts you at the town entry `home`.
- **Bed (bedroll in the ruin).** Sleep until morning, save, never mind: today's door menu, moved here. You wake
  beside it, including after collapsing or being carried home.
- **Hearth.** Cooking, once the Hearth Kitchen is built at the Home Board. The yard oven goes; the facility,
  its cost and its Hearth Power stay. Before that the hearth is a fire you can warm up at.
- **Chest.** The Storage Chest facility, indoors by the door. Its yard spot is freed.
- **Table.** Where supper is served (section 4).
- **Bram's chair.** A look-at with lines that change as Chapter 1 goes on. It stays in every tier and every
  room style.
- **Cellar hatch.** Look only: swollen shut. Chapter 2 opens it.
- **Workbench, shipping bin, garden beds, training dummy, lanterns, Home Board.** Stay in the yard as they are.
- **Pets.** Your pet comes in with you in the house (it still waits outside everywhere else).

## 3. The hearth and the seal

- **The fire.** Cold grate in the ruin; a small fire, a full fire and the great hearth for the three built
  tiers, each brighter and lighting more of the room.
- **Firelight at night.** The house gets its own evening light: dim and blue after dark, with the fire and
  lamps doing the work. Every other interior stays evenly lit.
- **Rest.** A night in the ruin gives nothing. A night in the mended house gives what the Inn gives today
  (max HP +10%, move speed +5% for the day), free. The Inn stays worth 60 gold until the house is mended.
- **Hearth Ward.** Heals 30 / 35 / 40 / 45% and lasts 4 / 4.5 / 5 / 5.5 seconds by house level. Its
  description shows the current numbers.
- **The System in the morning.** After a night at home it gives one line about the hearth, in Chapter 1's
  register (Bureau words, capitals). About ten lines, picked by house level and by what happened the day
  before (supper held, the core laid in the fire, a new keepsake).
- **The Warden's Core.** With the core in your pack and the rift sealed, the hearth offers a choice: lay it in
  the fire, or keep it to forge. The System says what it is without naming anyone (an anchor; a person held it;
  they have finished holding). Laying it in is permanent, removes the Riftsteel Blade from reach, turns the
  fire a deeper gold, adds max RP +10% to the home rest bonus and brings Soot indoors. Forging stays as it is
  today. The choice is saved as `home.core` for Chapter 2.
- **Soot.** A black cat on the house roof on some days once the house is mended; on those days the sign at
  the shut cottage says the sill is empty. If the core is in the hearth she sleeps by the fire instead. She
  can be looked at, not petted or picked up (the Soakers have a bet on that).

## 4. Supper

**Inviting.** Once the house is mended, the conversation menu for anyone at 3 hearts or more gains "Come to
supper tonight?" until 18:00. They answer in character. They can say no: a weekday routine from
`story/townsfolk.md` (Tobin's chess on Hearth-day), or a `busy` mood. Seats: two guests at the Cottage, three
at the Timber House, four at the Manor.

**The evening.** From 18:00 the guests leave their usual places and wait at the homestead gate (the
`homestead_gate` waypoint is already in the map). When you go in, they are inside at their seats. They wait
until 21:00.

**Serving.** Using the table opens the item picker for cooked dishes. It takes one portion for each person at
the table, you included. You can also eat supper alone.

**What plays.**

1. Each guest reacts to the dish from their gift tastes (loved, liked, neutral, disliked). The Bonds tab
   learns the taste, as it does for gifts.
2. With **one guest**: they notice it is only them, and you get one of their private scenes, chosen by hearts
   (3-4, 5-6, 7 and up). Anyone the canon marks kin-only (Tobin, and anyone under eighteen or spoken for) gets
   family warmth, not romance.
3. With **two or more**: scenes between the guests, written for each pair. Three or four guests play two pair
   scenes. Some pairs are easy company and some are awkward.
4. The clock moves on two hours and the guests go home.

**What it gives.**

| | Alone | One guest | Two or more |
|---|---|---|---|
| Bond points | none | 60 with that guest | 30 with each guest |
| Dish taste | none | +20 loved, +10 liked, −10 disliked | the same, each guest |
| Next day | the dish's effect lasts all day | that, and max RP +10% | that, and max RP +10% |

For comparison, talking to someone is 15 points a day and a loved gift is 80. One supper a day.

**The first time each person comes**, they bring something, and it stays (section 5).

**The next day.** Supper is added to the town's news (`src/systems/memory.js`), with the guests as
witnesses. Everyone else hears by gossip and has a line about it.

**If you don't turn up**, the guests go home at 21:00. Each has a wry line about it the next day. No bond
points are lost.

**Tobin comes first.** The first evening after the Hearth Kitchen is built, Tobin is at the gate with a
turnip, uninvited, whatever your hearts with him. That supper teaches the whole thing. He will not sit in
Bram's chair.

**Who can come in this build:** Mira, Garrick, Lio, Tobin, and Sable once Chapter 1 is done. Wren, Hollis and
Pell join when the talk system makes them bondable.

**Writing, text only** (about 350 lines, close to the size of talk step 2), in a new
`src/data/talk/_supper.js` checked by `tools/talk_lint.mjs`:

| What | How much |
|---|---|
| Accepting and declining an invitation | 4 lines each person |
| Arriving, noticing they are the only guest, four dish reactions | 6 lines each person |
| Private evenings | 3 scenes each person, 5 to 7 lines |
| Pair scenes | 2 for each of the 10 pairs, 4 to 6 lines |
| Tobin's first supper | 1 scene |
| Being stood up; the town's reactions the next day | 3 lines each person |

## 5. Keepsakes and room styles

**Keepsakes.** Each one has a fixed spot, a small drawing and a look-at line saying where it came from. They
appear by themselves when earned. A keepsake whose spot does not exist yet (the shelf, the display case)
waits and appears when the house reaches that tier.

| Keepsake | Earned by | Spot |
|---|---|---|
| Jar of pickled turnips | Tobin's first supper | Mantel |
| Potted moonpetal, grown in your own soil | Lio's first supper | Windowsill |
| Fire irons | Garrick's first supper | Beside the hearth |
| Reading lamp | Mira's first supper | Table by the bed (it gives light) |
| A whetstone she has not asked for back | Sable's first supper | Mantel |
| Cinder from the Crimson Rift | Sealing the rift | Mantel |
| Rank certificate | Reaching rank E | Wall |
| Trial pennant | Clearing all five trials | Wall |
| Gate token | First gate cleared | Wall peg |
| Mounted koi | Catching a koi | Wall |
| Curio shelf | Five finds identified at the Appraisal Office | Shelf (Timber House) |
| Pet basket | Owning a pet | By the fire (Timber House) |
| Pocket Ascendant Code | Percy's first supper (Chapter 2) | Mantel |
| Knitted tea cosy | Thessaly's first supper (Chapter 2) | Mantel |
| Old Kingdom coin, stood on its edge | Wren's first supper | Mantel |
| Mended jug | Hollis's first supper | Windowsill |
| Drawing of the house, with smoke | Pell's first supper | Wall |

**Room styles.** A style is a floor, a wall, a rug and a wall hanging, applied to every room of the house.

| Style | How you get it |
|---|---|
| As Bram left it (bare boards, plaster) | The default |
| Whitewash and rush matting | Workbench: 12 Fieldstone, 6 Timber |
| Oak panelling and red wool | Workbench: 25 Timber, 4 Iron Ore, 300 gold |

You switch between the styles you own on a new "Rooms" tab of the Home Board. When the Furniture Store and
Carpenter's Workshop are built, they sell further styles and the workbench recipes can move there.

## 6. New art

Through the ChatGPT pipeline (`tools/process_flora.py`, `tools/process_texture.py`), in the existing style
thread. Everything is built first with the plain wooden-box fallback the `furniture` prop already has, so
the code can be tested before any art exists. Already drawn and reused: `hearth`, `armchair`, `table`,
`chest`, `bookshelf`, `curioshelf`, `displaycase`, `desk`, `kennel`.

| Sheet (4 × 2) | Sprites |
|---|---|
| Home furniture | Bed, bedroll, Bram's chair, supper table with stools, long table, cold grate, great hearth with mantel, cellar hatch |
| Home dressing | Rubble, fallen beam, washstand, wardrobe, guest bed, pet basket, Soot sitting, Soot asleep |
| Keepsakes 1 | Turnip jar, potted moonpetal, fire irons, reading lamp, whetstone, rift cinder, rank certificate, mounted koi |
| Keepsakes 2 and styles | Trial pennant, gate token, rush mat, red wool rug, plain hanging, red hanging, table laid for supper, windowsill |

Textures, one image each: whitewashed wall, oak-panelled wall, pale scrubbed boards, dark oak boards.

That is 32 sprites and 4 textures. The pipeline runs in Drew's ChatGPT account through Chrome, so each batch
is asked for before it is generated.

## 7. Build order

Each step ends with something that can be walked through on the test save at `http://[::1]:5199/`, with
`reach.mjs` clean and `npx vite build` passing.

1. **The rooms.** The six maps in `src/world/interiors.js`. The house door enters the map for the current
   tier (`Base.mount`, `game.js` interact). Bed with sleep and save; waking indoors (`sleep()`, fainting,
   collapsing). Chest indoors. Pets allowed in. A prop can be shown or hidden by a test on the save
   (`World.buildProps`, alongside the existing `hours` test). The ruin as an interior that is not `indoor`
   (sky light, rain). New save fields with defaults for old saves.
2. **The hearth.** Cooking at the hearth and the yard oven removed. The fire for each tier. Evening light for
   the house in `Time.apply`. The home rest bonus. Hearth Ward scaling (`player.js:189`, `ARTS` in
   `stats.js`). The System's morning lines.
3. **Bram's things.** The chair and its lines, the cellar hatch, the Warden's Core choice, Soot on the roof
   and by the fire.
4. **Supper, the engine.** The invitation in `Bonds.menu`. Guests leaving their schedule for the gate
   (`npc.js`) and standing at their seats indoors (NPCs are spawned only in town today; `loadMap` learns to
   place guests in the house). Serving at the table, tastes, bond points, next-day effects, the `supper` news
   kind, being stood up, Tobin's first visit.
5. **Supper, the writing.** `src/data/talk/_supper.js`, the next-day lines in each person's talk file, the
   lint script taught the new file.
6. **Keepsakes.** The list, their spots per tier, what grants each, their look-at lines.
7. **Room styles.** Two tile types for the house whose textures follow the chosen style (`TOP` and `SIDE` in
   `world.js`), rugs and hangings, the two recipes, the "Rooms" tab in `panels.build()`.
8. **Art.** The four sheets and four textures, replacing the fallbacks.
9. **Paperwork.** A house section in `REVISIT.md` listing every shortcut and guess; the base section of
   `GAME_DESIGN.md`; a note in `TALK_SYSTEM.md` on supper; `story/world.md` where the game now says more than
   the bible does.

Save fields added to `save.home`: `style`, `styles`, `keeps`, `core`, `supper` (today's invitations and
whether it was served), `hosted` (who has come before). Old saves get defaults on load.

## 8. Choices I made that you may want to change

- **Guests per tier:** two, three, four. You have not confirmed these.
- **The chest is indoors only.** Every visit to it is a short fade in and out. Keeping a second chest in the
  yard would avoid that.
- **One portion per person at the table.** A supper for four guests needs five dishes.
- **Standing a guest up costs nothing** but a line the next day.
- **Tobin invites himself** to the first supper, below the 3-heart rule.
- **The core choice comes before you learn whose it was.** The canon wants someone to say what the core is
  first; in Chapter 1 only the System can, and it cannot name him. The alternative is to hold the choice
  until Chapter 2 is built.
- **Laying the core in the hearth costs the Riftsteel Blade**, the best weapon the workbench makes today
  (*since 2026-12-18 Garrick forges it, as the last step of his ladder*),
  for a max RP bonus and Soot.
- **Home rest equals the Inn**, so the Inn stops being useful to you after the first repair. That fits the
  story (the Inn is for people without a home yet) but it is a change.
- **Not in this build:** partners moving in; more styles and the two shops that sell them. *(Built since:
  the cellar and Bram's lantern with Chapter 2, 2026-12-15; Tobin's 5-heart event at Bram's chessboard, with
  talk system step 6, 2026-12-16; a Hearthbond partner moving in from the Timber House on, with world plan step
  4g, 2026-12-17.)*
- **All numbers** (bond points, bonuses, costs) are first guesses to tune in play.
