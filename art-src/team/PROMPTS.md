# The team (WORLD_PLAN step 4f): companions who fight

Each is three images in the style thread: the 6 x 3 pose sheet (as `art-src/folk/PROMPTS.md`), a 5 x 3 attack grid
(standing ready, wind-up, thrust, wide sweep, overhead; rows front, back, side facing left), then the portrait. Their
looks are mine, from `story/love_interests.md`: placeholders for Drew.

## Processing

    python3 -I tools/process_sheet.py art-src/team/jessamy_grid.png /tmp/jessamy_posed.png --posed --height 109
    python3 -I tools/process_sheet.py art-src/team/jessamy_combo.png public/sprites/jessamy.png --combo-into /tmp/jessamy_posed.png --height 108
    python3 -I tools/process_sheet.py art-src/team/rhea_grid.png /tmp/rhea_posed.png --posed --height 116
    python3 -I tools/process_sheet.py art-src/team/rhea_combo.png public/sprites/rhea.png --combo-into /tmp/rhea_posed.png --height 114
    portraits: art-src/team/<id>_portrait.png, scaled to 512 x 512 as public/portraits/<id>.png

The packer measures height to the weapon tip. From crown to boots, Jessamy stands about 93–98 pixels tall
and Rhea about 104 pixels. The sheet has 13 frames. Thrust goes in column 4, wind-up / sweep / overhead in
8-10, sitting and working in 11-12. Wide poses are trimmed to the 80-pixel frame around the head.

## Looks

| id | DESC |
|---|---|
| jessamy | Jessamy Thorpe, a gate warden of twenty-six, a tall straight-backed young woman with light olive skin, dark brown hair cut in a precise chin-length bob, sharp grey eyes and strong brows, a black tabard trimmed in silver like the gate wardens above over a steel-grey padded gambeson, one polished steel pauldron on her left shoulder, leather gloves, a small old brass lantern hanging at her belt, dark trousers, very polished black boots, holding a long halberd (a tall wooden shaft with a steel axe-blade and spike) taller than she is. Working pose: standing at attention with the halberd planted upright beside her. |
| rhea | Rhea Voss, a rift-hunter of twenty-seven, a lean wiry woman with sun-darkened skin and a few freckles, salt-bleached sandy-brown hair cropped short at the sides and longer on top, tired dark brown eyes, a faded sea-green hooded hunter's coat over a brown leather jerkin, a belt of small pouches and a battered account book, worn brown trousers and boots, holding a long hunting lance (a plain wooden shaft with a leaf-shaped steel blade) taller than she is. Working pose: writing in her account book, the lance leaning on her shoulder. |

## How the batch went (2026-12-17)
- Jessamy's first portrait gave her long wavy hair; asked again for the jaw-length bob.
- Rhea's pose sheet, attack poses and portrait came right first time. The attack prompt used lance wording: wind-up low, long thrust, wide sweep, downward stab.

## Jessamy's portrait redrawn (2026-12-18)

Drew found her portrait off the cast's style: realistic, with small narrow eyes and a long face, where the first
cast have large anime eyes and soft faces. Redrawn in a new chat with four pictures attached (`ref/`, 1024 px): her
old portrait for who she is, then Mira, Sable and the hero's portraits "ONLY for their art style". The prompt named
what was wrong ("too realistic and mature, with small narrow eyes, a long face and a heavy jaw"), described the
style (large, bright anime eyes with detailed irises, a soft youthful face, fine lineart, painterly cel shading,
rim light, deep royal-blue gradient), asked that "all four portraits look drawn by the same artist", gave her look
from the table above, and ended "head and shoulders, three-quarter view, the head large in the frame ... Generate it
once; no compositing afterwards". Right first time. Her pose sheet is unchanged.

## Rhea, Hale, Abe, Sunny and Calloway's portraits redrawn (2026-12-18)

Drew asked for the other five with the same realistic look. Same method, one new chat each: the old portrait
(1024 px: `ref/rhea.png`, `art-src/folk/ref/<id>_portrait.png`, `art-src/ch2/ref/calloway_portrait.png`) plus three
first-cast portraits "ONLY for their art style" (`ref/style_<id>.png`), and Jessamy's prompt with "and her head is
too small in the frame" added to what was wrong. Style pictures: Mira, Sable, hero for Rhea; hero, Hollis, Mira for
Hale; hero, Hollis, Garrick for Abe; Mira, Wren, Sable for Sunny; Sable, Mira, Garrick for Calloway. Looks from the
tables here and in `art-src/folk/PROMPTS.md`; Calloway's was written from her old portrait (broad-shouldered, tan-brown
skin, dark brown hair in a low bun, a thin scar on one cheek, steel breastplate with a crest over a crimson
high-collared tunic, crimson cape pinned with a round brooch). Abe's and Calloway's prompts added that they are
thirty-four and forty-four and may look a little weathered, "but drawn the anime way".

All five right first time. Abe and Calloway came out looking younger than their ages. Pressing Return while the
four attachments are still uploading does not send; it went through a few seconds later on its own for Calloway.
Sources replaced in place: `rhea_portrait.png`, `art-src/folk/{hale,abe,sunny}_portrait.png`,
`art-src/ch2/portraits/calloway.png`. Pose sheets unchanged.

## Rhea's sprite proportions (2026-12-21)

Redrew the pose and combat grids with the built-in image generator. Used `art-src/heroes/ref/hero.png` for
proportions and `public/portraits/rhea.png` for her face and hair. The standing figure is about three heads tall,
with the hair as wide as the shoulders. Kept the ledger pose and used a shorter stride and foreshortened spear
in combat so her boots and blade fit inside the frame. The portrait is unchanged.

## Jessamy's sprite proportions (2026-12-22)

Redrew both grids with the built-in image generator. Used Rhea's grids for scale and Jessamy's portrait for
her face and bob. In the guard pose she holds the halberd beside her face. The thrust and sweep use a
foreshortened shaft to keep the axe blade inside the 80-pixel frame. After comparing her front and side views
with the Wanderer on level ground, reduced both packing heights by 10 pixels. The portrait is unchanged.
