# Planting, watering, chopping and mining

Each hero has three source images in this folder. Each image contains four rows of four full-body drawings. Rows follow the order in the title. Columns progress from the starting stance to full reach or impact. Hands and tools are part of each drawing. The game adds water, seeds and impact particles at playback time.

## Rebuild the game sheets

Run from the project root with Node and ImageMagick 7 installed.

```sh
node tools/pack_work.mjs hero hero_frost hero_ranger hero_ember hero_duelist hero_rose --report
npm run check:work
```

The packer removes the magenta background, aligns the boots and matches the standing height to the walk sprites. It writes one transparent 800 × 2016 PNG per hero to `public/sprites/work/`. Each 200 × 168 cell has its origin at the bottom center. Each action uses three consecutive rows facing down, up and left. The right view mirrors the left. For a single pose adjustment, use the one-based column number in `pack.json`. See the header of `tools/pack_work.mjs` for the available settings.

Playback timing and particle origins live in `src/entities/work.js`. Planting and watering release particles during the third drawing. Chopping and mining land in the fourth. The hero returns to standing through earlier poses. Check the reach in the game camera, especially on the back view where the torso can hide the target.

## Image prompts

The built-in image generator used the walk references in `art-src/heroes/ref/`. The Wanderer uses `hero.png`. The two rear-view corrections use the preceding output as the input.

### Wanderer, left

```text
Create a production-ready pixel art animation sprite sheet. The attached magenta walk sheet is the exact original character reference. Reproduce THIS same character's face, silhouette, hair, clothing, belts, boots, colors, proportions, height, same fine pixel-art clusters and dark outlined pixel style exactly. New full-body action drawings in a precise, square, evenly spaced grid of FOUR columns and FOUR rows (16 individual full-body sprites, equal square cells). Each row is a different action. All 16 sprites are strict LEFT-FACING SIDE PROFILE like the bottom row of the reference, facing screen LEFT. All targets to the LEFT. Nose points left. Show the entire length of the swing. Draw each pose separately and naturally. Hands curl around handles. Same fixed high game camera, lighting and scale as the walk sheet. Keep the feet firmly planted on the same baseline and let the knees bend with the action. FULL character including hair, hands and entire tool in each cell surrounded by a clear magenta gutter. Columns read left to right in time, use a different pose in EACH column.
TOP ROW: PLANTING. 1 standing holding a tiny tan seed bag at belt, 2 bending knees taking seeds from the pouch, 3 low kneel reaching an open hand far down to sow, 4 pat the ground by hand in a low crouch.
SECOND ROW: WATERING. Same small teal metal watering can with a long spout and round brass rose, held in BOTH HANDS in every frame. 1 carry level by hip, 2 raise can out in front, 3 lean and tip forward, 4 fully tilted with spout pointing DOWN toward soil. No water drawn.
THIRD ROW: CHOPPING. A woodcutter's AXE with a single broad silver blade and long oak handle gripped with both hands in every frame. 1 hold axe upright in front, 2 load it high back over shoulder behind head, 3 fast downward swing diagonal, 4 crouch leaning into impact axe blade extended well forward at knee height, shaft nearly horizontal.
BOTTOM ROW: MINING. Same PICKAXE with two long pointed curved steel tips on a brown shaft gripped with both hands in EVERY frame. 1 pickaxe at waist, 2 hoist fully overhead, 3 forward downswing, 4 bend deeply and bury pick point low in front near the ground.
No targets or props on the ground, no rock, no tree, no farm, no dirt, no drops, no effects or shadows, no grid lines, no letters or numbers, no marks. No unsheathed sword. EXACTLY sixteen fully separated figures with ample negative space. Solid flat hot MAGENTA #ff00ff background everywhere, no magenta on character. Square canvas.
```

### Wanderer, front

```text
Draw one square production GAME SPRITE SHEET, 4 rows x 4 columns. The attached walk sprite sheet is the exact IDENTITY and PIXEL STYLE reference. Same hair and clothing, overall body height, youth, armor, scarf and details, subtle pixel clusters and thin dark outlines as that original. All 16 new little figures MUST face TOWARD THE VIEWER, as in the TOP ROW of the attached image. Show the face AND CHEST, both eyes. Working on a target below them in the picture, facing south. A little three-quarter front toward screen left is ideal. Same elevated RPG camera throughout. Keep all 16 figures a consistent size, full body from hair to soles AND entire tool visible, ample clear gutters. NO GRID LINES. Flat solid hot magenta #ff00ff background. Exactly four equally spaced sprites per row. Rows are distinct activities, NOT different characters. The same tool throughout a row, the two hands grip naturally, shoulders lead and knees bend. Columns are 4 different key poses in time from left to right.
ROW 1 PLANTING: (1) stand holding small tan seed pouch (2) squat reaching into pouch (3) kneel reaching an open hand to sow (4) crouch deeply to pat the ground with hand.
ROW 2 WATERING: two hands holding a small teal metal watering can with a long spout and brass rose. (1) hold level at hip (2) raise it in front (3) tilt can forward (4) tip can down fully and bend to pour. No drops.
ROW 3 CHOPPING: two hands gripping a long wooden handle with single broad steel hatchet blade. (1) carry axe forward (2) load it back high above shoulder (3) swing forward (4) bury the axe blade low in front at knee height with torso leaning forward.
ROW 4 MINING: heavy pickaxe with curved steel crossbar and two pointed ends. (1) carry pick upright in both hands (2) lift overhead (3) forward downswing (4) bend deeply and strike the ground in front with one tip of the pickaxe.
No walking, no drawn sword, no targets, no water effects, no rocks, no stump, no ground, no shadows, no words or numbers or marks. 16 separate isolated pixel art poses, consistent game sprite scale. Never cut off the tool. Square composition.
```

### Wanderer, back

```text
Draw one square production GAME SPRITE SHEET, 4 rows x 4 columns. The attached walk sprite sheet is the exact IDENTITY and PIXEL STYLE reference. Same hair and clothing, overall body height, youth, armor, scarf and details, subtle pixel clusters and thin dark outlines as that original. All 16 new little figures MUST face AWAY FROM US, looking NORTH at a target above them in the picture, as in the MIDDLE ROW of the reference. Show the BACK of hair and clothes in EVERY sprite, with the tool visible poking out on the left side. A little three-quarter rear toward the left is ideal. Same elevated RPG camera throughout. Keep all 16 figures a consistent size, full body from hair to soles AND entire tool visible, ample clear gutters. NO GRID LINES. Flat solid hot magenta #ff00ff background. Exactly four equally spaced sprites per row. Rows are distinct activities, NOT different characters. The same tool throughout a row, the two hands grip naturally, shoulders lead and knees bend. Columns are 4 different key poses in time from left to right.
ROW 1 PLANTING: (1) stand holding small tan seed pouch (2) squat reaching into pouch (3) kneel reaching an open hand to sow (4) crouch deeply to pat the ground with hand.
ROW 2 WATERING: two hands holding a small teal metal watering can with a long spout and brass rose. (1) hold level at hip (2) raise it in front (3) tilt can forward (4) tip can down fully and bend to pour. No drops.
ROW 3 CHOPPING: two hands gripping a long wooden handle with single broad steel hatchet blade. (1) carry axe forward (2) load it back high above shoulder (3) swing forward (4) bury the axe blade low in front at knee height with torso leaning forward.
ROW 4 MINING: heavy pickaxe with curved steel crossbar and two pointed ends. (1) carry pick upright in both hands (2) lift overhead (3) forward downswing (4) bend deeply and strike the ground in front with one tip of the pickaxe.
No walking, no drawn sword, no targets, no water effects, no rocks, no stump, no ground, no shadows, no words or numbers or marks. 16 separate isolated pixel art poses, consistent game sprite scale. Never cut off the tool. Square composition.
```

### Back view, reach

```text
Revise this 4x4 BACK VIEW action sprite sheet for a high-camera, top-down JRPG. It is essential that he works on the space north of himself, AWAY FROM US, ABOVE HIM in the image, NOT to his left or at his feet. Keep the same hair, clothes, color palette, rear view, scale and style, 16 separate full-body pixel art figures in the same grid, feet on the same baselines. Keep the first two columns. Redraw the third and fourth columns so he faces DIRECTLY NORTH and ALL targets are HIGHER ON THE PAGE than his belt. We see his full back, back of head, and trailing scarf. Arms are foreshortened. Beyond his LEFT shoulder the active hand or tool extends away from us into the distance, in the UPPER LEFT of his cell. Draw all tools and hands reaching ABOVE and just left of his head in the picture, not pointing horizontally left and especially not toward the bottom of the picture. Each tool must have both hands wrapped around the handle where appropriate. Row 1 he kneels and scatters seeds onto the space in front of him, his outstretched hand APPEARS BESIDE HIS FACE above his shoulder in this perspective. Row 2 he raises and tips the same watering can with the brass spout high beside his head pointing upper left toward his crop in the distance. Row 3 winds up then chops with a broad single bit steel axe, with the axe blade at the end of the action IN THE TOP HALF OF EACH CELL at the upper left of his head, using foreshortened shaft that passes over his shoulder and out of view in front of him. Row 4 he hoists and strikes with a double-pointed pickaxe, pick head visible ABOVE the left shoulder in the final frame. The backs of the heroes and their boots all face us. Character bends forward away from viewer in the fourth column. No targets, no effects, no water, no ground, no shadow. Solid flat #ff00ff magenta background. Keep all tools separated from neighboring sprites by generous clear space. Square canvas.
```

### Back view, grip and contact

```text
Correct a finished back-facing 4×4 sprite atlas. The first 2 columns where he is getting ready are perfect. Keep them. Keep 4 rows and 4 columns and character height and square magenta background. Fix only the last two columns. The target of his action is just BEYOND his head, mostly hidden by the back of his head. Heavy foreshortening. He is bending forward AWAY FROM US, HIS HEAD BOWED FORWARD, looking toward the ground, not at the sky. His elbows should be slightly lower. In row 1 (planting) he is NOT waving toward the sky. He is crouching and scattering seeds onto the ground, his open palm extending toward the upper left, level with his far shoulder, NOT above his head. End with him kneeling with his hand on the ground IN FRONT OF HIM (obscured by his torso). In row 2 tilt the silver watering can forward so its slim spout points left and slightly DOWN, not up. Its brass rose appears right next to his ear in the picture. Show him bending and tipping the can, no water. In rows 3 and 4 the HEIGHT of the tools in the picture is good, but move the tool heads to the RIGHT a little so they slightly overlap the back of his head. Axe and pickaxe should come into contact with an invisible target directly north just beyond his head. The wood axe blade and pickaxe point turn down and make contact just LEFT of the hero's EAR in the final column, with the hero leaning forward. Always facing AWAY FROM CAMERA in all poses. Same pixel art quality. No effects, no scene, no writing, only the 16 game sprites on solid magenta #ff00ff.
```

### Remaining heroes

For each of `hero_frost`, `hero_ranger`, `hero_ember`, `hero_duelist` and `hero_rose`, use the completed Wanderer sheet for the same direction as the first reference and that hero's walk sheet as the second. Replace `{direction}` with `LEFT IN SIDE PROFILE`, `TOWARD US SHOWING THEIR FACE AND CHEST` or `AWAY FROM US SHOWING THEIR BACK`.

```text
Redraw the first attached 4 by 4 pixel-art GAME ACTION SHEET replacing only the character with the exact character from the second attached WALK REFERENCE. Preserve every one of the 16 poses, matching each individual frame, camera angle, gesture, facing, hand placement, tool and tool direction, pixel scale, spacing, and solid #FF00FF magenta background of the FIRST image. Use ONLY the hair, face, body, colors, costume and boots from the SECOND image in its exact pixel art style. All figures face {direction}. No walking. Row 1 plant seeds from pouch. Row 2 water with metal watering can. Row 3 chop with broad-bladed axe. Row 4 mine with double pointed pickaxe. Both hands wrap around tools. No drops, effects, targets or words. Four rows and four columns, full bodies and complete tools in every cell, no clipping or overlap. Square sheet.
```
