# Three-quarter walk rows for the six heroes

## Editing the Wanderer

The current source is [wanderer.aseprite](wanderer.aseprite). The image prompts below document the earlier sheets.
Each direction has a six-second idle, four walk frames, and a set of supporting poses. Keep the tags in order.
The right-facing tags contain their own copies of the drawings, so remember to update both sides of a pair.
The exporter packs repeated idle drawings into ten cells. If you change the timing or which drawings repeat,
update the matching columns in `tools/pack_wanderer.lua` and the playback times in `src/art/heroIdle.js`.

Run these from the project root. The second command uses ImageMagick 7 to read the exported pixels.

```sh
aseprite -b art-src/heroes/wanderer.aseprite --script-param out="$PWD/public/sprites" --script tools/pack_wanderer.lua
npm run check:wanderer
npm run check:weapons
```

The game builds sprint and dodge frames from the equipped standing poses. Combat uses the four painted
attack poses and adjusts the shoulders, wrist and scarf for each strike. Preview all three in the Wardrobe
with the turn buttons, especially after changing the silhouette, boot height or weapon hand.

## Original artwork

Movement is 8-way but sheets have 4 facings, so on a diagonal a hero walks sideways (a crab-walk). These rows add
two drawn three-quarter views per hero.

## Plan

- **Layout.** A hero sheet may be 8 rows tall (11 x 8 frames of 80x120, 880x960). Rows 0-3 stay as they are (down,
  up, left, right). Row 4 down-left and row 5 up-left are drawn (front and back three-quarter, facing left); row 6
  down-right and row 7 up-right are the same, mirrored. In rows 4-7 only standing, walking and idle are drawn; the
  game fills the attack, combo, sitting and working cells from the side rows.
- **Drawn facing left, not right.** The side row is drawn facing left and the right row is its mirror. Drawing the
  three-quarters facing left as well keeps the sword hip, braid and scarf on the same side as the hero turns between
  neighbouring facings: the details flip at 2 of the 8 boundaries (down to down-right, up to up-right) instead of 6.
  A grid that comes out facing right still works with `--diag-right`.
- **In the game.** Only the player, and only when the hero's sheet has the rows. Standing, walking, rolling and
  flinching pick among eight facings (45-degree slices, held about 6 degrees past each edge so a stick doesn't
  flicker). Attacks, the combo, Arts and Kindle use the four straight rows: a swing from a diagonal plays on the
  straight row the hero already faces, then the hero is back on the diagonal. Turning right round on a diagonal
  passes through the front three-quarter pose. The creator's Turn buttons go round all eight. People, the team and
  monsters keep four rows. A hero without the rows plays exactly as before.

## Steps for each hero

1. In the style thread, attach `art-src/heroes/ref/<id>.png` (the hero's current stand and walk frames; remake one
   with `python3 -I tools/process_sheet.py public/sprites/<id>.png art-src/heroes/ref/<id>.png --ref`) and paste the
   hero's prompt below.
2. Save the result as `art-src/heroes/<id>_diag.png`.
3. Fold it in: `python3 -I tools/process_sheet.py art-src/heroes/<id>_diag.png public/sprites/<id>.png --diag-into public/sprites/<id>.png --debug /tmp/<id>`.
   It keeps the sheet's own rows, matches the hero's height and palette, and writes `/tmp/<id>/diag.png`: the eight
   facings in turning order, to check. Running it again replaces rows 4-7.
4. Reload the game and use Turn in the creator.

If a figure comes out straight side-on or straight front-on, ask again with "turned exactly halfway". If the grid
does not have 8 separate figures, the script falls back to cutting an even 4 x 2 grid.

## Prompts

Each one is the same apart from the sentence about the hero.

### hero (Wanderer)

```
Generate the image now (no questions). The attached picture is the walk sheet of one character from this game: top row seen from the front, middle row from behind, bottom row from the side facing left; in each row, standing, then three walking poses (left foot forward, feet passing, right foot forward). Draw the same character walking on a diagonal, as a new pose sheet: exactly the same person, same face, hair, clothes, colours, sword and proportions, every detail on the same side of the body as in the attached picture, in exactly the same pixel art style, palette and outline as the attached sheet and the character sheets earlier in this chat. This is the Wanderer: spiky chestnut-brown hair, blue eyes, a long red scarf wound round the neck with its ends streaming behind, a navy-blue coat with gold trim and cream cuffs, brown leather belts and gloves, a short sword at the left hip, dark trousers, brown boots. Arrange 8 poses in a strict grid of 4 columns and 2 rows, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. Columns, left to right: standing still; then the same three walking poses as the attached sheet (left foot forward, feet passing, right foot forward), arms swinging opposite to the legs. Top row: three-quarter front view, turned exactly halfway between facing the viewer and facing left, walking towards the viewer and to the left; we see the face and chest and the character's left side, with the sword hip towards us. Bottom row: three-quarter back view, turned exactly halfway between facing away and facing left, walking away from the viewer and to the left; we see the back and the character's left side, the face hidden. Seen from the same high game camera as the attached sheet, about 40 degrees above the ground: the top of the head and shoulders show a little, and the feet stand on a ground plane seen from above, so a stride runs diagonally across the picture, the forward foot lower and to the left of the back foot in the top row, higher and to the left in the bottom row. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

### hero_frost (Sentinel)

```
Generate the image now (no questions). The attached picture is the walk sheet of one character from this game: top row seen from the front, middle row from behind, bottom row from the side facing left; in each row, standing, then three walking poses (left foot forward, feet passing, right foot forward). Draw the same character walking on a diagonal, as a new pose sheet: exactly the same person, same face, hair, clothes, colours, sword and proportions, every detail on the same side of the body as in the attached picture, in exactly the same pixel art style, palette and outline as the attached sheet and the character sheets earlier in this chat. This is the Sentinel: chin-length silver-white hair, pale grey-blue eyes, a long cream-white scarf with one end hanging down, a slate-teal long coat with white trim and silver buttons, black belts, a sword at the left hip, dark grey trousers, dark boots. Arrange 8 poses in a strict grid of 4 columns and 2 rows, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. Columns, left to right: standing still; then the same three walking poses as the attached sheet (left foot forward, feet passing, right foot forward), arms swinging opposite to the legs. Top row: three-quarter front view, turned exactly halfway between facing the viewer and facing left, walking towards the viewer and to the left; we see the face and chest and the character's left side, with the sword hip towards us. Bottom row: three-quarter back view, turned exactly halfway between facing away and facing left, walking away from the viewer and to the left; we see the back and the character's left side, the face hidden. Seen from the same high game camera as the attached sheet, about 40 degrees above the ground: the top of the head and shoulders show a little, and the feet stand on a ground plane seen from above, so a stride runs diagonally across the picture, the forward foot lower and to the left of the back foot in the top row, higher and to the left in the bottom row. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

### hero_ranger (Ranger)

```
Generate the image now (no questions). The attached picture is the walk sheet of one character from this game: top row seen from the front, middle row from behind, bottom row from the side facing left; in each row, standing, then three walking poses (left foot forward, feet passing, right foot forward). Draw the same character walking on a diagonal, as a new pose sheet: exactly the same person, same face, hair, clothes, colours, sword and proportions, every detail on the same side of the body as in the attached picture, in exactly the same pixel art style, palette and outline as the attached sheet and the character sheets earlier in this chat. This is the Ranger: a young woman with long dark brown hair in a thick braid, warm brown eyes, an olive-green hooded cloak with a gold leaf border, a brown leather jerkin, bracers and belts, a small satchel at the back of her belt, a sword at the left hip, olive trousers, brown boots. Arrange 8 poses in a strict grid of 4 columns and 2 rows, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. Columns, left to right: standing still; then the same three walking poses as the attached sheet (left foot forward, feet passing, right foot forward), arms swinging opposite to the legs. Top row: three-quarter front view, turned exactly halfway between facing the viewer and facing left, walking towards the viewer and to the left; we see the face and chest and the character's left side, with the sword hip towards us. Bottom row: three-quarter back view, turned exactly halfway between facing away and facing left, walking away from the viewer and to the left; we see the back and the character's left side, the face hidden. Seen from the same high game camera as the attached sheet, about 40 degrees above the ground: the top of the head and shoulders show a little, and the feet stand on a ground plane seen from above, so a stride runs diagonally across the picture, the forward foot lower and to the left of the back foot in the top row, higher and to the left in the bottom row. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

### hero_ember (Firebrand)

```
Generate the image now (no questions). The attached picture is the walk sheet of one character from this game: top row seen from the front, middle row from behind, bottom row from the side facing left; in each row, standing, then three walking poses (left foot forward, feet passing, right foot forward). Draw the same character walking on a diagonal, as a new pose sheet: exactly the same person, same face, hair, clothes, colours, sword and proportions, every detail on the same side of the body as in the attached picture, in exactly the same pixel art style, palette and outline as the attached sheet and the character sheets earlier in this chat. This is the Firebrand: a young man with warm brown skin, curly black hair and a wide grin, a rust-orange sleeveless tunic over a cream shirt with rolled sleeves, a saffron-yellow sash, leather bracers, a sword at the left hip, dark trousers, tan boots. Arrange 8 poses in a strict grid of 4 columns and 2 rows, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. Columns, left to right: standing still; then the same three walking poses as the attached sheet (left foot forward, feet passing, right foot forward), arms swinging opposite to the legs. Top row: three-quarter front view, turned exactly halfway between facing the viewer and facing left, walking towards the viewer and to the left; we see the face and chest and the character's left side, with the sword hip towards us. Bottom row: three-quarter back view, turned exactly halfway between facing away and facing left, walking away from the viewer and to the left; we see the back and the character's left side, the face hidden. Seen from the same high game camera as the attached sheet, about 40 degrees above the ground: the top of the head and shoulders show a little, and the feet stand on a ground plane seen from above, so a stride runs diagonally across the picture, the forward foot lower and to the left of the back foot in the top row, higher and to the left in the bottom row. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

### hero_duelist (Duelist)

```
Generate the image now (no questions). The attached picture is the walk sheet of one character from this game: top row seen from the front, middle row from behind, bottom row from the side facing left; in each row, standing, then three walking poses (left foot forward, feet passing, right foot forward). Draw the same character walking on a diagonal, as a new pose sheet: exactly the same person, same face, hair, clothes, colours, sword and proportions, every detail on the same side of the body as in the attached picture, in exactly the same pixel art style, palette and outline as the attached sheet and the character sheets earlier in this chat. This is the Duelist: long golden-blond hair tied back in a low ponytail with a black ribbon bow, a crimson long coat with gold trim and a white lace cravat, black gloves, cream breeches, a sword at the left hip, tall dark boots. Arrange 8 poses in a strict grid of 4 columns and 2 rows, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. Columns, left to right: standing still; then the same three walking poses as the attached sheet (left foot forward, feet passing, right foot forward), arms swinging opposite to the legs. Top row: three-quarter front view, turned exactly halfway between facing the viewer and facing left, walking towards the viewer and to the left; we see the face and chest and the character's left side, with the sword hip towards us. Bottom row: three-quarter back view, turned exactly halfway between facing away and facing left, walking away from the viewer and to the left; we see the back and the character's left side, the face hidden. Seen from the same high game camera as the attached sheet, about 40 degrees above the ground: the top of the head and shoulders show a little, and the feet stand on a ground plane seen from above, so a stride runs diagonally across the picture, the forward foot lower and to the left of the back foot in the top row, higher and to the left in the bottom row. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

### hero_rose (Dreamer)

```
Generate the image now (no questions). The attached picture is the walk sheet of one character from this game: top row seen from the front, middle row from behind, bottom row from the side facing left; in each row, standing, then three walking poses (left foot forward, feet passing, right foot forward). Draw the same character walking on a diagonal, as a new pose sheet: exactly the same person, same face, hair, clothes, colours, sword and proportions, every detail on the same side of the body as in the attached picture, in exactly the same pixel art style, palette and outline as the attached sheet and the character sheets earlier in this chat. This is the Dreamer: a girl with long wavy rose-pink hair in two loose bunches tied with pale blue ribbons, blue eyes, a powder-blue capelet with gold embroidery over a cream blouse with puffed sleeves, a blue skirt over a white frilled petticoat, a sword at the left hip, brown boots; her hair is soft rose-pink, never magenta. Arrange 8 poses in a strict grid of 4 columns and 2 rows, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. Columns, left to right: standing still; then the same three walking poses as the attached sheet (left foot forward, feet passing, right foot forward), arms swinging opposite to the legs. Top row: three-quarter front view, turned exactly halfway between facing the viewer and facing left, walking towards the viewer and to the left; we see the face and chest and the character's left side, with the sword hip towards us. Bottom row: three-quarter back view, turned exactly halfway between facing away and facing left, walking away from the viewer and to the left; we see the back and the character's left side, the face hidden. Seen from the same high game camera as the attached sheet, about 40 degrees above the ground: the top of the head and shoulders show a little, and the feet stand on a ground plane seen from above, so a stride runs diagonally across the picture, the forward foot lower and to the left of the back foot in the top row, higher and to the left in the bottom row. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

## Eight-frame walks

**The game plays four of the eight** (frames 1, 3, 5 and 7: step, passing, other step, passing), JRPG fashion, each
held about 150 ms. Frames 2, 4, 6 and 8 are folded in but unused. What matters in a grid is therefore that frames 1
and 5 lead with opposite legs and arms, and that 3 and 7 have the feet together.

The four-frame walk (left step, passing, right step, standing) changes about 8 times a second and looks choppy
next to the smooth movement. An eight-frame walk adds a down and an up pose after each step. It is drawn one
facing at a time as a 4x2 grid and folded into sheet columns 11-18 (the sheet becomes 19 columns, 1520 px wide):

`python3 -I tools/process_sheet.py art-src/heroes/<id>_walk8_<facing>.png public/sprites/<id>.png --walk8-into public/sprites/<id>.png --facing <down|up|left|downleft|upleft> --debug /tmp/<id>_walk8`

`left` also fills right (mirrored), `downleft` fills down-right, `upleft` fills up-right. Rows without one keep the
four-frame walk. For the side view the tool scales the walk to the row's own walk frames and stands every frame on the row's baseline. For the front, back and diagonals, where the feet step up and down the picture, it keeps each figure where it sits in its grid cell (the grid draws the body steady), sizes the passing steps (3 and 7) like the standing frame and stands them on the baseline; a stride that would reach below the frame is lifted just enough to fit. Standing every frame on its lowest pixel there made the body bounce by up to 8 px. `--debug` writes `walk.gif`, the old and new walk side by side at walking pace. Done so far:
the Wanderer, all five drawn facings (`hero_walk8_left.png`, `_down`, `_up`, `_downleft`, `_upleft`), which with
the mirrored rows covers all eight.

The other facings attach two pictures: the facing's own reference (`ref/hero.png` for front and back,
`ref/hero_diag.png` for the diagonals, the three-quarter rows cut from the sheet at 4x) and the approved side walk as
a motion guide (`ref/hero_walk8_side.png`, its eight frames at 4x on magenta). ChatGPT's usual misses, and the
sentences that fix them (all in the prompts below):
- the second row drawn as a mirror image, so the sword and scarf jump sides: "never draw any frame as a mirror image
  of another", and say which side of the picture the sword is on;
- the second row a copy of the first, so the same arm stays forward and he limps: spell out which foot and which
  arm lead in each row;
- a crouch on the "weight onto it" frames (6-7 px): "only two or three pixels lower than the passing frames".
- on the diagonals, every frame the same split stance (frame 8 a copy of frame 1, the rows copies of each other), so
  he twitches in place: ask for the side walk "turned, frame for frame" (the diagonal prompts below), and check that
  the leg width opens and closes like the side walk's.
Check each folded row: head tops (`getbbox()[1]`) should move 1-4 px; the width of the bottom 30 rows (the legs) should open on frames 1 and 5 and close on 3 and 7 (side walk: 63, 35, 34, 58, 63, 36, 34, 61); no frame should be nearly the same as the next or as the one four later.

### hero (Wanderer), side

Third try. The first asked for "down" and "up" poses and came back bouncing (a crouch on every step, the head moving
9 px, a raised fist); the second asked for a level body and came back stiff (short steps, arms pinned, head moving
1 px). This one asks for the middle: the head moves 3 px and the feet are 53 to 59 px apart at each step.

```
Generate the image now (no questions). The last two walk cycles in this chat both missed. The first bounced and crouched on every step with the fist raised, which looked goofy. The second is stiff: short shuffling steps, the arms pinned to the sides, the body rigid. Draw a third one in between: a natural, easy, brisk walk with life in it. The attached picture is the walk sheet of the same character: top row seen from the front, middle row from behind, bottom row from the side facing left. Draw the character's side-view walk as a smooth eight-frame walk cycle: exactly the same person, same face, hair, clothes, colours, sword and proportions, facing left exactly like the bottom row of the attached picture, every detail on the same side of the body, in exactly the same pixel art style, palette and outline as the attached sheet. This is the Wanderer: spiky chestnut-brown hair, blue eyes, a long red scarf wound round the neck with its ends streaming behind, a navy-blue coat with gold trim and cream cuffs, brown leather belts and gloves, a short sword at the left hip, dark trousers, brown boots. Arrange 8 poses in a strict grid of 4 columns and 2 rows, read left to right with the top row first, every figure drawn at the same scale as the attached sheet, centred in its own cell, all on the same baseline. How he moves: a confident, brisk stride; on the two contact frames the feet are well apart, heel to toe about half his height; the knees bend naturally and the passing foot lifts clearly off the ground; the body rises and falls gently, about three pixels at this size, lowest just after each contact and highest at passing, never a crouch; the torso leans very slightly forward and stays loose, the shoulders turning a little with the arms; the arms swing freely and opposite to the legs, elbows slightly bent, the hands swinging from in front of the hip to behind it, loosely closed, never raised above the waist; the scarf ends trail and flutter with the motion. The eight frames are one full walk cycle, evenly spaced in time: 1 contact: left heel down in front, right foot behind on its toes, right arm forward; 2 the weight rolls onto the left foot, body a little lower; 3 passing: the right leg swings past the left, right foot lifted, body at its highest, arms passing the hips; 4 the right leg reaches forward, the left heel lifts; 5 contact: right heel down in front, left foot behind on its toes, left arm forward; 6 the weight rolls onto the right foot, body a little lower; 7 passing: the left leg swings past the right, left foot lifted, body at its highest; 8 the left leg reaches forward, the right heel lifts. Side view facing left, seen from the same high game camera as the attached sheet, about 40 degrees above the ground. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no numbers, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

For a new hero or facing, drop the opening sentences about the last two cycles.

For another hero, swap the "This is the Wanderer: ..." sentence for theirs (from the prompts above).

### hero (Wanderer), front

Attach `ref/hero.png` and `ref/hero_walk8_side.png`. The first grid came back with its second row mirrored and needed
the second message below.

```
Generate the image now (no questions). Two pictures are attached. The first is the walk sheet of the Wanderer: top row seen from the front, middle row from behind, bottom row from the side facing left. The second is his side-view eight-frame walk cycle that we are keeping (read left to right, top row first): a brisk, natural walk with a gentle bob of about three pixels, a wide confident stride, a slight forward lean and loose arms swinging below the waist. Now draw the same walk seen from the FRONT, walking towards the viewer, as a smooth eight-frame walk cycle: exactly the same person, same face, hair, clothes, colours, sword and proportions as the top row of the first picture, every detail on the same side of the body, in exactly the same pixel art style, palette and outline. This is the Wanderer: [description]. Arrange 8 poses in a strict grid of 4 columns and 2 rows, read left to right with the top row first, every figure drawn at the same scale as the first picture, centred in its own cell, all on the same baseline. Same timing and feel as the side walk: on the contact frames one foot is clearly forward (lower in the picture, seen from the high camera) and the other back (higher, on its toes), the feet about hip-width apart side to side; the passing foot lifts clearly; the body rises and falls about three pixels, lowest just after each contact, highest at passing, never a crouch; the shoulders turn a little; the arms swing forward and back opposite to the legs, hands below the waist, never raised; the scarf ends flutter behind his shoulders. The eight frames, evenly spaced in time: 1 contact: his left foot forward, right foot back, right arm forward; 2 the weight rolls onto the left foot, body a little lower; 3 passing: the right leg swings past the left, right foot lifted, body at its highest; 4 the right foot reaches forward; 5 contact: right foot forward, left foot back, left arm forward; 6 the weight rolls onto the right foot; 7 passing: the left leg swings past the right, left foot lifted; 8 the left foot reaches forward. Seen from the same high game camera as the first picture, about 40 degrees above the ground. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no numbers, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

```
Generate the image now (no questions). Redo that front-view walk cycle: in its bottom row he is drawn as a mirror image, so the sword and the scarf tail jump to the other side halfway through the walk. In all eight frames he must look exactly like the top row of the attached picture: the sword at his left hip, which is on the viewer's right, and the scarf tail hanging on the viewer's right. The bottom row is the same walk on the other foot (his right foot forward, left arm forward), not a mirrored copy of the top row. Keep everything else as before: [the rest of the first message, from "the same person, style, palette and outline"].
```

### hero (Wanderer), back

Attach `ref/hero.png` and `ref/hero_walk8_side.png`. Right first time: the front prompt with "seen from BEHIND,
walking away from the viewer", "as the middle row of the first picture", the description from behind ("the scarf ends
hanging down his back", "a short sword at his left hip, which from behind is on the viewer's left"), and "In all eight
frames the sword stays on the viewer's left and the scarf hangs down the middle of his back: never draw any frame as a
mirror image of another." On the contact frames the front foot is "higher in the picture" and the back foot "lower,
on its toes, the sole of the boot showing a little".

### hero (Wanderer), front three-quarter (down-left)

Attach `ref/hero_diag.png` and `ref/hero_walk8_side.png`. The first two tries drew every frame as the same split
stance; this one, which turns the side walk frame for frame, works (ChatGPT made two sheets; the first is kept).

```
Generate the image now (no questions). Two pictures are attached. The first shows the Wanderer in three-quarter view: top row facing down-left (towards the viewer and to the left), bottom row facing up-left (away from the viewer and to the left); in each row the first figure stands and the other three walk. The second is his side-view eight-frame walk cycle that we are keeping (read left to right, top row first). Draw the down-left walk by turning the side walk, frame for frame: each of the eight frames copies the leg and arm positions of the matching frame of the side walk exactly (which leg is in front, how far apart the feet are, which foot is lifted, which arm is forward), only turned so that he faces down-left like the top row of the first picture. So: frames 1 and 5 are wide strides, the front foot lower-left and the back foot upper-right on its toes, with opposite legs in front (in frame 1 the leg nearer the viewer is in front, in frame 5 the leg farther from the viewer is in front); frames 3 and 7 are passing poses with the feet together under his body, one leg straight and the other foot lifted just off the ground beside it, almost like the standing figure; frames 2, 4, 6 and 8 are in between, the feet about half as far apart as in frames 1 and 5. Frame 8 must clearly differ from frame 1, and the bottom row from the top row. The arms swing opposite to the legs as in the side walk, hands below the waist, never raised. The head rises and falls only two or three pixels, never a crouch; every figure the same size. Exactly the same person as the top row of the first picture: same face, hair, clothes, colours, sword and trailing scarf on the same side as there, in the same pixel art style, palette and outline; never draw any frame as a mirror image of another. This is the Wanderer: [description]. Arrange 8 poses in a strict grid of 4 columns and 2 rows, read left to right with the top row first, every figure drawn at the same scale as the first picture, centred in its own cell, all on the same baseline. Seen from the same high game camera as the first picture, about 40 degrees above the ground. Full body visible in every pose, nothing cropped. No floor, no shadows, no text, no labels, no numbers, no grid lines, no border. No magenta on the person. Background: perfectly flat solid magenta #FF00FF everywhere. Landscape 3:2 aspect ratio.
```

### hero (Wanderer), back three-quarter (up-left)

Attach `ref/hero_diag.png` and `ref/hero_walk8_side.png`. The same prompt with "facing up-left like the bottom row of
the first picture", "the front foot upper-left and the back foot lower-right on its toes with the sole of the boot
showing a little", "Exactly the same person as the bottom row" and the description from behind. Right first time
this way (three earlier tries crouched or twitched).

For a new hero, put the redo sentences into the first message for each facing.
