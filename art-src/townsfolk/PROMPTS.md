# Unnamed townsfolk, first twelve (WORLD_PLAN step 4b)

Each is one image in the style thread. Template:

> A new character pose sheet in exactly the same pixel art style, palette, outline and proportions as the
> character sheets above. One person: {DESC} Arrange 12 poses of this one person in a strict grid of
> 4 columns and 3 rows, every figure the same size, centred in its own cell, all standing on the same
> baseline. Top row: facing the viewer: standing still, then three walking poses (left foot forward, feet
> passing, right foot forward). Middle row: the same four poses seen from behind. Bottom row: the same four
> poses seen exactly from the side, facing left. Full body visible in every pose, nothing cropped. {ITEM}
> No floor, no shadows, no text, no labels, no grid lines, no border. No pink or magenta anywhere on the
> person. Background: perfectly flat solid magenta #FF00FF everywhere. Square 1:1 aspect ratio.

| id | who | DESC |
|---|---|---|
| tf_farmer | farmer | a weathered farmer in his forties, short brown beard, wide straw hat, cream linen shirt with rolled sleeves, brown leather waistcoat, patched olive trousers, muddy boots, a red neckerchief. |
| tf_farmwife | farmwife | a sturdy farm woman in her thirties, auburn hair under a pale blue headscarf, sleeves rolled, a moss-green dress with a cream apron, brown boots. |
| tf_labourer | labourer | a broad young labourer in his twenties, cropped black hair, a grey flat cap, a sleeveless brown work tunic over a dull mustard undershirt, a wide leather belt, canvas trousers, heavy boots, strong arms. |
| tf_marketwoman | market woman | a cheerful plump market woman in her fifties, rosy cheeks, greying brown hair in a bun, a dark red shawl over a cream blouse, a long brown skirt with a striped apron. A wicker basket of apples on her arm in every pose. |
| tf_oldman | old man | a stooped old man in his seventies, white beard and bushy eyebrows, a tweed flat cap, a long faded grey-blue coat, brown trousers. He leans on a wooden cane in his right hand in every pose. |
| tf_oldwoman | old woman | a small old woman in her seventies, silver hair in a bun, round spectacles, a knitted mustard shawl over a dark plum dress (deep purple-brown, not pink), black shoes. |
| tf_boy | boy | a boy of about ten, drawn shorter than an adult, scruffy sandy hair, freckles, an oversized blue tunic belted with rope, short brown trousers, grey socks, scuffed shoes, a sticking-plaster on one knee. |
| tf_girl | girl | a girl of about ten, drawn shorter than an adult, dark brown hair in two braids with yellow ribbons, a yellow-and-white checked pinafore over a white blouse, white stockings, brown shoes. |
| tf_clerk | Bureau clerk | a young woman Bureau clerk in her twenties, neat chestnut hair tied back, round spectacles, a fitted black Bureau coat with silver trim and silver buttons like the grey-haired official above, a white cravat, dark trousers, polished black boots. A leather scroll case under her left arm in every pose. |
| tf_warden | gate warden | a gate warden in his thirties, clean-shaven, a steel kettle helmet, a padded slate-grey gambeson under a black tabard trimmed in silver, leather gloves, polished boots. He holds a halberd upright in his right hand in every pose, its blade above his head. |
| tf_pedlar | pedlar | a travelling pedlar in his forties, wide-brimmed brown hat with a feather, a long patched coat in faded teal, a yellow scarf, a tall wooden-framed pack on his back hung with pots, ribbons and small bundles. |
| tf_pilgrim | pilgrim | a middle-aged woman pilgrim, a hooded undyed grey-brown wool robe with the hood down, short dark hair, a rope belt with a small brass hearth-flame charm, sandals over wool socks. A tall wooden walking staff in her right hand in every pose. |

Animal sheet (`animals.png`), 4 columns x 3 rows, small creatures each on the flat bottom edge of its cell, seen
exactly from the side facing right, as the cat, dog and rabbit sheet: sparrow standing, sparrow wings up,
sparrow wings down, grey pigeon standing; brown hen standing, brown hen pecking, rooster, yellow chick;
white duck swimming, crow standing, butterfly wings open (seen from above), butterfly wings closed.

## Processing

    python3 -I tools/process_sheet.py art-src/townsfolk/<id>_grid.png public/sprites/<id>.png
    (old woman --height 98; boy and girl --height 78; warden --height 119, for the halberd)

## Recolours (tools/recolor_sheet.py), from the processed sheets

    tf_farmer_b:   tf_farmer.png   --band '0-30/0.45/0-0.62>#3e4658' --band '350-10/0.7/0.5-1>#3f7a3a'
    tf_farmwife_b: tf_farmwife.png --band '34-60/0.3>#4a5a8a' --band '200-260/0.05>#d8c070'
    tf_warden_b:   tf_warden.png   --band '0-360/0/0-0.2>#1c2236' --band '8-30/0.18/0.72-1>#b88262'

## Redrawn (2026-12-18)

The farmer, farmwife and girl were redrawn with bigger heads as 6 x 3 posed grids, now in
`art-src/folk/tf_<id>_grid.png` (see the last section of `art-src/folk/PROMPTS.md`); their grids here are the old ones.
The two recolours above were made again from the new sheets.

