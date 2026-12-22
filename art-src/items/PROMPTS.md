# Hearthmark inventory art

Generated with the built-in image generator on transparent backgrounds. Each prompt combines the shared direction below and the section for its sheet. Run `sh tools/pack_items.sh` from the repository root with ImageMagick 7 to rebuild the 96 px icons in `public/sprites/items/`. Sheet order maps to the item IDs in that script.

## Shared direction

Use case: stylized-concept.
Asset type: a single production-ready sprite atlas of original inventory item icons for Hearthmark, an HD-2D storybook fantasy action JRPG.
A perfectly SQUARE canvas, transparent PNG. Draw EXACTLY SIXTEEN distinct individual item icons arranged on an invisible regular grid of FOUR equal columns by FOUR equal rows. Centers at 12.5%, 37.5%, 62.5%, 87.5% of both width and height. All sixteen cells occupied. One isolated emblem per square cell on true transparent alpha. Center each, equal optical size, each uses about 76 percent of its square. Keep every item fully contained, all the way to pommels and tips. Leave generous clear transparent gutters. Nothing crossing cells and no cut-off edges.
Art direction: masterful hand-painted late 1990s Japanese RPG pixel art, crisp chunky pixel shapes at about 40x40 logical pixels per icon, confident ink-dark indigo contour, a tiny bright ivory specular, large saturated jewel-tone facets, rich hand-clustered shadows. Warm antique gold accents, directional light from upper left. Intentional stepped edges, exquisite but bold like a tiny illustrated spellbook. High contrast on a dark midnight blue game UI. Each shape and color must read even at 32 pixels. No scene, no dark backing plates, NO drawn squares, borders, badges or circles surrounding the icons. No lettering, numbers, captions, UI, guides or watermark. No gradients fading to black, no atmospheric smudge. Limited controlled glints, bold graphic silhouettes. No ground shadows, no people or hands. Give each item character. Consistent masterful RPG art.

## armory.png

An armorer's inventory. Each weapon in the top two rows must be a single complete weapon, pommel LOWER LEFT, tip UPPER RIGHT, same 45 degree diagonal. Give blades real width and visibly different silhouettes, handles and materials, from worn iron to legendary. Keep all points inside cells. The armor is empty, front-facing, no head or body. The last icon is a shield boss.
ROW 1 left to right, four different swords:
1. Rusty Shortsword. Stumpy, pitted, heavily orange-rusted brown steel sword with a chipped edge, battered straight dark brown guard and a leather grip. Little of the silver left.
2. Honed Shortsword. The same short, slightly worn sword after sharpening: warm pewter blade with a bright polished silver bevel, simple brown bronze straight crossguard, brown leather grip. No rust.
3. Iron Sword. Sturdy long broad, tapering cold silver-gray knight's sword, defined central fuller, swept dark iron quillons and navy blue wrapped grip. Austere and solid.
4. Fangsteel Sword. Ivory and charcoal sawtoothed greatsword with prominent hooked white fang-shaped quillons, dark wrapped grip, violet eye-gem. Clearly made from monster fangs.
ROW 2 left to right:
1. Riftsteel Blade. Dramatic jagged blade of deep purple and black obsidian, vivid neon magenta vein down its glowing center, aggressive violet claw hilt. No wisps.
2. Moonoak Staff. Slim twisted brown oak wooden mage staff cradling a big pale icy blue glowing moonstone between curved golden-tipped branches. Clearly a staff.
3. Duellist's Edge. Bright narrow ice-silver rapier, elaborate curling golden bowl guard, turquoise jewel and a small sky-blue ribbon.
4. Dawnbrand. Legendary radiant broad golden sword with an ivory white center line, gold winged sunburst hilt, hot red jewel and tiny sun glint, unmistakably premium.
ROW 3 left to right:
1. Old Guard Sabre. Sleek curved single-edged polished silver cavalry saber with a gleaming brass D-shaped basket guard and forest green grip, lower left to upper right.
2. Unearthed sabre. An aged, dark patinated tarnished bronze curved saber with broken guard, tied with a prominent trailing scarlet archaeological tag and frayed red cloth strips. Lower left to upper right. It is a battered story artifact.
3. Traveler's Garb. Simple soft blue short-sleeved medieval traveling tunic with ivory lace-up collar and brown belt, no armor, no cloak.
4. Hound-hide Vest. Rugged warm chestnut brown leather sleeveless vest with cream fur trim on shoulders, diagonal strap and two brass buckles.
ROW 4 left to right:
1. Iron Mail. Heavy cold bluish silver steel cuirass with big layered pauldrons and dark chainmail visible beneath, no gold. Solid plate silhouette.
2. Scale Coat. Weathered sea-green oxidized bronze overlapping scales sewn in rows over brown leather coat with bronze trim. Distinct scalloped pattern.
3. Warding Mantle. Elegant indigo-purple hooded open cloak with pale periwinkle lining, gold edging and a big blue jeweled clasp. Hollow hood, no face, no torso.
4. Heart of the Aegis. A round gold and dark bronze raised circular shield boss with four prongs and a large eye-catching faceted turquoise aquamarine centerpiece. Legendary protective medallion, no chain.

## treasures.png

Jewelry, excavated finds, gold and medicines arranged in exact reading order. Tiny consumable bottles must differ in shape and hue.
ROW 1 left to right, four accessories:
1. Ember Ring. Thick gold finger ring seen at three-quarter angle, chunky faceted fiery orange-red ruby, little carved flame prongs on each side of the setting, visible finger opening.
2. Swiftwind Charm. A curved mint turquoise feather charm with windswept pale tips and a fine gold clasp on a short loop. Graceful and light.
3. Seer's Band. Sleek polished silver ring, large luminous cloudy cobalt-blue oval sapphire in silver crescent prongs. Finger opening visible.
4. Hearth Locket. A plump heart-shaped rose-pink enamel gold pendant on a short looping gold necklace, tiny gold star motif.
ROW 2 left to right, four ancient finds:
1. Corroded Trinket. Worn lopsided bronze hoop earring, dull sage-green verdigris crust and a chipped green dangling bead. Rusted and inexpensive.
2. Unidentified Relic. Strange, squat and lumpy battered gray-brown clay artifact partly caked in dirt and stone, dull ancient relief spiral and two worn tarnished bands around it. Its identity is obscured.
3. Rift-scarred Relic. Similar squat angular dark amethyst rock artifact enclosed in two weathered brass bands, split by very bright violet glowing fissures. Patches of fractured black-purple rock.
4. Gilded Idol. Little ornate solid yellow-gold seated household deity figurine with a tiny pointed crown, large kind closed eyes and folded arms on a small plinth. Ancient golden statuette.
ROW 3 left to right:
1. Old Kingdom Coin. ONE single large antique reddish-bronze coin face-on with a crown relief at center and a little teal tarnish around the edges. No text.
2. Glazed Shard. A single irregular curved triangular shard from a cream ceramic jar painted with a rich royal blue floral swirl and blue trim. Ragged broken edge, not a gem.
3. Currency. A short stack of round bright yellow-gold coins with a loose shining gold coin leaning at front, embossed diamond motif and one tiny glint. Looks valuable.
4. Mending Draught. A humble SMALL ROUND glass bottle 2/3 filled with cherry red liquid, narrow glass neck and simple brown cork. Bright white reflection. No gold, no label.
ROW 4 left to right, four corked glass potion bottles:
1. Rune Tonic. A simple small tapered triangular glass flask of rich clear sapphire blue liquid with a tan cork and two white glints.
2. Strong Draught. A hefty wide heart-shaped glass flask of deep scarlet liquid with a conspicuous ornate gold neck collar and gold stopper. Much fancier than the red bottle above it.
3. Steadier. A stout angular square glass bottle with honey-yellow contents, dark bronze reinforced corners, small cork, bold simple shield ornament on its front. No text.
4. Night-eye Tonic. An elegant teardrop glass bottle with violet liquid, crescent moon gold filigree on the front, a long neck with dark stopper and a star sparkle.

## supplies.png

Crafting materials, monster loot, heirlooms and ingredients. Natural, charming collectible objects placed in exact reading order.
ROW 1 left to right, four raw materials:
1. Timber. A tied bundle of three short cut warm brown logs, diagonally stacked, rugged bark around bright honey-colored end grain with tree rings, rope around middle.
2. Fieldstone. A little pile of chunky matte cool gray angular stone blocks, one big rock with two small ones at foot, silver facets, no gems.
3. Iron Ore. A big rough charcoal-gray lump of ore split by bold metallic rust-orange coppery veins. Much darker than the plain stone, jagged warm seams, no glow.
4. Chaos Shard. A single sharp elongated purple amethyst splinter of broken sky with a hot magenta inner edge and one white glint, points diagonally up right.
ROW 2 left to right:
1. Mendleaf. A fresh medicinal sprig of three big simple, serrated, emerald-green leaves with lime center veins and pale cut stem. Distinct leaf silhouette.
2. Thornbud. A compact fierce closed chartreuse lime bud covered with long ivory spikes and two dark green spiky leaves, small gnarled stem below.
3. Moonpetal. A single open ethereal icy sky-blue lily, five or six bright delicate petals shaded blue, pale gold center, two dark teal leaves and a glint. Front-facing blossom.
4. Mote Gel. A glossy translucent jellylike puddle of bright lavender-purple slime with one raised gooey peak, bright bubbles and a droplet. No face, no jar.
ROW 3 left to right:
1. Rift Fang. Large sharp curved ivory wolf canine with a jagged dark violet root and a thin amethyst vein. Tapered tooth, no cord.
2. Warden's Core. Brilliant fuchsia faceted diamond-shaped beating crystal heart encased between four pointed blackened violet iron claws. Fiery pink cracks, radiant center. Sinister.
3. Bram's Lantern. An antique blackened bronze hanging lantern with a hooped handle above a bright amber glowing glass chamber, polished brass edges. Tall, instantly identifiable.
4. Bram's Chessboard. Miniature wooden chessboard box at a three-quarter angle, contrasting checkerboard of cream and dark oak squares, one distinct upright ivory knight chess piece. Light slip of paper sticking from side. No writing visible.
ROW 4 left to right:
1. Wild Berry. A small lush cluster of plump scarlet and crimson berries with two bright green leaves. Glossy round fruit.
2. Flour. A plump open cream cloth sack of fine white flour, spilling a little white powder, one golden wheat ear against the side. No writing.
3. Egg. One whole unbroken warm ivory hen's egg with a few subtle light umber freckles near its base, lilac shaded side and soft cream highlight. No nest.
4. Honey. A squat hexagonal glass jar of translucent golden honey, puffy cream cloth lid, brown twine and a wooden honey dipper dripping thick honey leaning diagonally across the front.

## pantry.png

Fishing catches, seeds and delicious tavern food. Make each recognizable by a different shape. Exact reading order:
ROW 1 left to right, three live fish and a grilled one:
1. Silver Minnow. A sleek small slender whole silvery fish facing up right, gray-blue back and white belly, forked tail and bead eye. No water.
2. Ember Trout. A bigger stocky whole arched trout leaping up right, burnt orange-red shimmering scales, dark spots on back, creamy belly and fiery orange fins. No water.
3. Moon Koi. An elegant pearly white koi arcing gracefully, with a golden crescent marking on head, long flowing pale blue fins and a beautiful flowing split tail. Japanese ornamental fish. No water.
4. Grilled Fish. One browned whole roasted fish on a wooden skewer pointing upper right, three distinct diagonal char marks, yellow lemon wedge. No plate.
ROW 2 left to right, garden:
1. Turnip. One plump white round turnip with a violet blush at its shoulders, thin curved root tip, bushy green leaves sticking up. No packaging.
2. Turnip Seeds. A small folded kraft-paper seed packet with purple stripe, clear painted emblem of a tiny white and purple turnip on the front, three dark round seeds spilled beside it, NO letters.
3. Mendleaf Seeds. A folded green seed packet bearing a big bright lime leaf emblem on the front and a few pale oval seeds spilled beside it. Distinct green, NO writing.
4. Moonpetal Bulb. A single bare pale lavender-blue flower bulb with layers of icy blue papery skin, curved tiny turquoise shoot emerging and cream root tendrils below. No packet.
ROW 3 left to right, bakery:
1. Honey Cake. A tall triangular slice of golden sponge layer cake with two cream layers, amber honey dripping down and a small honeycomb garnish on top.
2. Hearth Pie. A whole round warm berry pie seen three-quarter view with golden lattice pastry top over brilliant red berry filling and a fluted crust. No plate.
3. Hearth Loaf. A plump golden-brown oval crusty bread loaf with three diagonal ivory slashes and flour dust on its top. No filling.
4. Berry Jam. Squat glass jar of dark ruby-red preserves, red and white gingham cloth cap tied with twine, bright scarlet berries tucked at base. No writing.
ROW 4 left to right:
1. Turnip Stew. A wide earthy dark red-brown ceramic bowl of thick creamy golden stew with big white turnip wedges, a few carrot chunks and chopped green herbs floating on top.
2. Mendleaf Tea. Delicate pale jade porcelain teacup with a handle, filled with spring green tea with one bright leaf floating, one curl of white steam.
3. Hollow Ale. A stout classic dark wooden tankard with two silver hoops and angular handle, amber ale and abundant white froth spilling over its lip.
4. Spiced Cider. A warm red copper mug with an orange slice on the rim, dark cinnamon stick and star anise in reddish apple cider, a pale curl of steam. No froth.

## gear.png

Use the shared direction for an armourer's counter. Empty clothing, short shadows in the folds, no wearer. Each glove and boot is a single object in three-quarter view. Face the chest pieces forward and show the three capes from behind. The pouch and brooch are unused atlas cells.

1. Winged gold circlet with a turquoise stone, silver helm with temple wings, moss ranger hood, quilted green riding tunic.
2. Ivory linen hand wraps with turquoise ties, studded chestnut glove, steel gauntlet, crimson shawl with a white fur collar.
3. Brown riding boot, silver greave, charcoal boot with white fur trim, small belt pouch.
4. Gold-edged green riding cloak, violet silk cape with embroidery, crimson royal cape with a gold sun, gold star brooch.
