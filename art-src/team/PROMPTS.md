# The team (WORLD_PLAN step 4f): companions who fight

Each is three images in the style thread: the 6 x 3 pose sheet (as `art-src/folk/PROMPTS.md`), a 5 x 3 attack grid
(standing ready, wind-up, thrust, wide sweep, overhead; rows front, back, side facing left), then the portrait. Their
looks are mine, from `story/love_interests.md`: placeholders for Drew.

## Processing

    python3 -I tools/process_sheet.py art-src/team/<id>_grid.png /tmp/<id>_posed.png --posed --height 128
    python3 -I tools/process_sheet.py art-src/team/<id>_combo.png public/sprites/<id>.png --combo-into /tmp/<id>_posed.png --height 128
    portraits: art-src/team/<id>_portrait.png, scaled to 512 x 512 as public/portraits/<id>.png

`--height 128` because the weapon stands above the head and counts in the height; the body then comes out as tall
as the cast. The sheet is the full 13 frames: thrust in column 4, wind-up / sweep / overhead in 8-10, sitting and
working in 11-12. Wide poses are trimmed to the 80-pixel frame round the head, so a long weapon's tip is cut.

## Looks

| id | DESC |
|---|---|
| jessamy | Jessamy Thorpe, a gate warden of twenty-six, a tall straight-backed young woman with light olive skin, dark brown hair cut in a precise chin-length bob, sharp grey eyes and strong brows, a black tabard trimmed in silver like the gate wardens above over a steel-grey padded gambeson, one polished steel pauldron on her left shoulder, leather gloves, a small old brass lantern hanging at her belt, dark trousers, very polished black boots, holding a long halberd (a tall wooden shaft with a steel axe-blade and spike) taller than she is. Working pose: standing at attention with the halberd planted upright beside her. |
| rhea | Rhea Voss, a rift-hunter of twenty-seven, a lean wiry woman with sun-darkened skin and a few freckles, salt-bleached sandy-brown hair cropped short at the sides and longer on top, tired dark brown eyes, a faded sea-green hooded hunter's coat over a brown leather jerkin, a belt of small pouches and a battered account book, worn brown trousers and boots, holding a long hunting lance (a plain wooden shaft with a leaf-shaped steel blade) taller than she is. Working pose: writing in her account book, the lance leaning on her shoulder. |

## How the batch went (2026-12-17)
- Jessamy's first portrait gave her long wavy hair; asked again for the jaw-length bob.
- Rhea's pose sheet, attack poses and portrait came right first time. The attack prompt used lance wording: wind-up low, long thrust, wide sweep, downward stab.
