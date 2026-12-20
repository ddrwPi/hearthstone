# The hero: plan

Drew, 2026-12-16: make our own character feel more alive. What he wears should develop and change; a
vocation to master that decides which skills he has and how they upgrade, each with its own theme; armour
that changes his look; aura farming and haircuts; more fluid movement.

This is a proposal. Drew agreed to build steps 1 to 3 (section 11); the rest is not yet agreed, and section 10
lists what still needs his call. Steps 1 to 3 were built on 2026-12-16; their caveats are in `REVISIT.md`.
Outside these steps, on 2026-12-17: diagonal movement, three-quarter walk rows for the Wanderer and the Sentinel,
and a four-frame walk (a step, passing, the other step, passing, each held about 150 ms at a walk), with new drawn frames
for the Wanderer; an eight-frame walk was tried and dropped (`REVISIT.md`, "Diagonal movement" to "Eight-frame
walk").

## 1. Where it stands

*As drafted on 2026-12-16, before steps 1 to 3 and the movement work. Since then the player eases in and out of
a walk and moves on diagonals, the Wanderer and the Sentinel face eight ways (their sheets are 8 rows tall), and
the hero grows through the Callings. Armour still changes nothing you can see.*

- **One drawn sheet, one look.** The hero is a drawn sheet in `public/sprites/hero*.png`: 11 columns by 4
  rows of 80×120 frames (stand, three walk, attack, three idle, wind-up, wide slash, finisher; down, up,
  left, and right mirrored from left). Equipping armour changes nothing you can see: `playerLook()` passes
  the armour's colour and cut, but only the old generator uses them, and drawn sheets ignore them
  (GAME_DESIGN.md says so).
- **Six heroes in the creator**, six different people, each with one outfit for the whole game.
- **Movement is snappy rather than fluid.** Full speed on the first frame and a dead stop on release. The
  walk is 4 frames on a timer, so feet slide when speed changes. Sprint plays the same walk faster. The
  dodge roll is the walk frame squashed. Idle frames are the standing pose lowered a pixel. Arts reuse the
  attack frame. Facing snaps between four directions.
- **Growth is generic.** A level, ten use-based skills (Swordplay, Arcana…), six starting traits, and four
  Arts that unlock by level (Rift Slash 1, Ember Bolt 3, Hearth Ward 5, Cyclone 7) into two slots (*Hearth
  Ward has since come from the hearth's first fire, `HOOK_PLAN.md`*). Everyone
  who plays gets the same fighter.
- **The canon already has the vocations.** `story/characters.md` has the Seven of the Greying, one Keeper
  per seal, and gives each of the main five a seal: Mira *Hearth*, Garrick *Sun*, Lio *Root*, Tobin *Moon*,
  Sable *Gale*. Four Keepers' relics are already items: Dawnbrand, the Warding Mantle, the Seer's Band and
  the Heart of the Aegis. The days of the week are named for the Seven. The Seven speak through the
  System from Chapter 4.

## 2. The idea: Callings

Every other Mark in Aurelith is one thing. A B-rank is a B-rank with one way of fighting for life. The
Hearthmark is the first since Aurel's that can **learn the Keepers' ways**, because its power is not Grey
but company. Each way is a **Calling**: a style of fighting, a set of Arts, a dodge of its own, a weapon,
a garb, an aura colour, and a teacher in town who knew that seal's people.

That gives the hero a growth nobody else has (which section 7 of `WORLD_PLAN.md` needs: companions grow
"nothing like" you), ties power to bonds the way the canon wants, and changes what he looks like as he
grows.

| Calling | Keeper | Teacher | Weapon | How it fights | Its dodge | Aura |
|---|---|---|---|---|---|---|
| **Ember**, the Watch | Dame Elswyth Hollis | Yours from the start (your house keeps the Ember seal) | Sword and small shield | Holds a line, sets things burning | A roll that leaves a short trail of fire | Ember orange |
| **Root**, the Herb-wife's | Mother Bryony | Lio | Sickle and staff | Patient: binds, poisons, heals ground, outlasts | A brace: plant your feet, block, thorns answer the hit | Moss green |
| **Gale**, the Weather-reader's | Aldwin Skylark | Sable | Twin curved blades | Fast, many small cuts, reads the next blow | A blink-step; dodge at the last instant and time slows | Pale wind-white |
| **Sun**, the Dawn | Solenne of Sunsford | Garrick | Greatsword | Slow, heavy, charged blows that break guards | A shoulder charge | Gold |
| **Moon**, the Lamplighter's | Ilse the Lamplighter | Tobin | Lantern and ferry-pole | From a distance: light that bounces, pulls and reveals; stronger at night | A fade: step through foes | Silver-blue |
| **Star** | Seren | Nobody: it is found | Open | Distance: every star is a hearth seen from far away | Open | White-violet |
| **Hearth**, the Host | Aurel | Mira | Whatever you carry | Holds a second Calling at once; makes company stronger | Your main Calling's | Warm gold |

The first three are where the story already is (Ember at home, Lio and Sable in Chapter 1). Sun and Moon
come with their seals. Star and Hearth are late: Hearth is the capstone, Star is a mystery left for Arc III.

**Hearth Ward stays with you in every Calling.** It is the Mark's own Art and already grows with the house.

## 3. How a Calling works

- **You wear one at a time** and change it at your own hearth (the house again matters for fighting).
- **Calling rank 1–10, raised by doing its thing.** Same use-based idea as the skills: Ember from
  finishers and holding ground, Root from foraging, gardening and outlasting, Gale from close dodges, Sun
  from charged hits, Moon from fighting at night and fishing by lantern. Nothing to grind in a menu.
- **The teacher holds the gates.** Ranks 4 and 8 need a lesson, and a lesson needs hearts (3, then 6) with
  that Calling's teacher. A short scene each: Lio in the clinic garden, Sable on the ridge. Power through
  people is the Hearthmark's whole argument; this makes you feel it.
- **What a rank gives.** Arts at ranks 1, 3, 5 and 8; passives at 2, 4, 6 and 9 (Ember: *finishers set foes
  alight*; Gale: *a close dodge refunds RP*; Root: *standing still slowly heals*). The **signature** works from
  rank 1 and comes into its full form at 10.
- **Every Art upgrades twice, and each upgrade is a fork.** Ember Bolt → *Split* (three smaller bolts) or
  *Brand* (leaves burning ground); then a second fork. One point per rank pays for them. A new choice can be
  made anywhere; changing one needs your hearth. Two people playing the same Calling end up with different heroes.
- **Mastery leaves something behind.** Rank 10 gives the Calling's **mastered garb** (its Keeper's
  regalia: Bryony's mantle is the Warding Mantle) and one **echo**: a passive you keep in every Calling
  afterwards.
- **The Calling's day.** On Ember-day the Ember Calling ranks up a little faster, and so on. The week
  already has the names.
- **The existing Arts move in.** Rift Slash and Ember Bolt become Ember's first two. Cyclone stays an Art of no
  Calling until Gale is built, then becomes Gale's. Old saves start in Ember at a rank matched to their level
  (at most 5), keeping everything unlocked.
- **Ember's lessons are the house:** a Mended Cottage for rank 4, a Timber House for rank 8.
- **Two Art slots stay.** The phone has room for two Art buttons, and two plus a signature is enough.

## 4. Kindle: the aura

Aura farming wants a reason to look good and a reward for it. **Kindle** is a meter that fills when you
fight cleanly and shows on the hero, not only on the HUD.

- **Fills** on hits landed without being hit, close dodges, finishers and kills. **Drains** when you are hit
  and slowly out of a fight.
- **Half full:** faint motes in your Calling's colour drift off you.
- **Full, Kindled:** a rim of Calling-coloured light on the sprite, motes rising, a glow on the ground under
  you, footprints that leave something (embers, leaves, frost-white, light). A short music sting.
- **Spend it** on the Calling's signature: both Art keys together on desktop (K+L); on the phone a glowing
  circle appears above the Art buttons.
- **Presence moments.** The last foe of a fight falls → a breath of slow motion, the camera leans in, the
  hero flicks his blade and sheathes it, and the aura settles. A boss falls → a victory pose. A close dodge →
  a flash and half a second of slow time (Gale makes this its whole game).
- **Rank shows.** As your rank climbs, the resting aura gets a touch brighter. Everyone called you F.
- **People notice.** The talk system already keeps facts and memory. A new haircut, a new garb, a new
  Calling or a mastered one become facts, and townsfolk remark on them once: Mira on the haircut, Garrick on
  the armour he did not make, Lio when you take up her grandmother's way. Cheap to write, and it is the part
  that makes him feel like someone who lives there.
- **Epithets.** Deeds earn names (*Ember-Kept*, *Who Walked the Howling*). You choose one to wear under
  your name; some NPCs use it.

## 5. What he wears

The look is built in layers, so the number of drawings stays sane:

| Layer | What it is | How it changes |
|---|---|---|
| **Garb** | The whole drawn sheet: body, clothes, armour, and the Calling's weapon | A new drawn sheet per garb |
| **Dye** | The garb's cloth and trim colours | Recoloured in code from a colour map per sheet (the sheets are already cut down to about 48 colours, so this is clean) |
| **Hair** | A drawn hair layer laid over the head, frame by frame | One small drawing per haircut; any colour |
| **Headwear** | Hood, circlet, helm, hat; a helm hides the hair | Same as hair |
| **Aura** | Kindle, rank, the Calling's motes | Code only |

- **Armour changes the look, but not every piece needs its own drawing.** Each armour item names a garb and
  a dye. Most share a garb in a new colour; a few important sets (Iron Mail, the Keepers' regalia, a
  legendary set or two) have their own.
- **Wardrobe.** The wardrobe in your bedroom (already furniture in the upstairs bedrooms) lists every garb, dye, hair
  and headwear you have unlocked. What you wear can differ from what you have equipped, so you never trade
  your look for numbers. One switch: "show my armour".
- **Barber.** A chair at the Bathhouse in the Residential District: haircuts and hair colour. More cuts come
  later as people suggest them (Sable cuts hers with a knife and offers).
- **Clothes come from people and from the story**, so his look tells his story: the F-rank's travelling
  clothes and red scarf at the start; the Watch's colours after Chapter 1's seal, taken from Elswyth's
  statue; pieces Garrick forges; Prue's coats and dyes when she comes back in Chapter 3; something of Bram's
  from the cellar in Chapter 2; each Keeper's regalia at mastery.

**The hair layer is the risky part.** For hair to be a layer, every garb has to be drawn with the hair cut
short, so any haircut can cover it, and the hero's spiky brown hair becomes haircut number one. Getting
ChatGPT to draw a hair-only sheet that sits right on every frame, attack poses included, is not proven.
So the first look step is a test: one garb with cropped hair plus two haircuts, placed by a head position
found automatically in each frame. If it does not hold up, haircuts become whole redrawn sheets, fewer of
them, made only for the garb you are wearing.

## 6. Moving well

**Code only, no new art:**

- **Weight.** About a tenth of a second to reach full speed and a little less to stop, with a planted frame
  and a small settle on stopping.
- **No sliding feet.** The walk advances by distance moved, not by a timer, so slowing down slows the steps.
- **Bob and lean.** A pixel of bob on each footfall; lean into the run when sprinting, a small lean back on
  a hard stop, a flinch away from a hit.
- **Turning.** Reversing direction passes through the side frame for a moment; a skid and a puff of dust
  on a sharp turn at a sprint.
- **The roll gets a body.** A crouch before, a stretch along the roll, a squash and a dust ring on landing.
- **Breathing.** A slow, even sway on the standing frame instead of stepping through four frames at 2.5 a
  second.

**New frames, drawn:** a proper run (four frames, leaning, separate from the walk); a roll (three); a hurt
frame; a casting pose for Arts; two idle fidgets (rolling a shoulder, checking the blade) after a few
seconds still; the flick-and-sheathe and a victory pose for Kindle's presence moments. That takes the sheet
from 11 columns to about 24. The engine already reads any number of columns.

## 7. The art, counted

Each garb is about five ChatGPT pictures in the existing style thread: the pose grid and combo grid it
has today, plus three for the new frames (run; roll, hurt and cast; fidgets, sheathe and victory). Each
haircut or headwear is one. Everything goes through `tools/process_sheet.py`, which needs to learn the new
grids, the cropped-hair head positions and the colour map.

| For | Pictures |
|---|---|
| New frames for the hero you have now | 3 |
| The hair test: one garb with cropped hair, two haircuts | about 7 |
| Ember garb and its mastered garb | about 10 |
| Each later Calling, garb and mastered garb | about 10 |
| Two or three armour sets with their own look | about 5 each |
| Each further haircut or headwear | 1 |

**All of this is for one hero.** Six heroes would be six times the drawing. The plan draws for the hero
you play; the other five in the creator keep the one outfit they have.

## 8. Phone

Everything new needs a touch answer and must leave the desktop as it is (`src/ui/touch.js`, gated on `G.touch`): the Calling tree,
the wardrobe and the barber are tap panels; the signature fires from the glowing Art button; slow motion
and camera moves are the same on both.

## 9. Order of work

Each step leaves the game better on its own, as the other plans do.

| Step | What | Size |
|---|---|---|
| **1. Moving well** *(built 2026-12-16)* | Section 6's code-only list | Small–medium. No art |
| **2. Kindle** *(built 2026-12-16)* | The meter, the aura on the sprite, close dodges, slow motion, the last-foe moment (with the frames there are) | Medium. No art |
| **3. Callings** *(built 2026-12-16)* | The system, Ember's whole tree with forks and a signature, the hearth panel, old saves moved over | Medium–large. No art |
| **4. Looks** | Garb and dye from armour, the wardrobe, dye maps, people noticing | Medium. Dye maps for the current sheet |
| **5. The hair test** | Cropped-hair garb, two haircuts, head positions; then the barber at the Bathhouse | Medium. About 7 pictures |
| **6. New frames** | Run, roll, hurt, cast, fidgets, sheathe, victory, for each garb in use | Art-heavy |
| **7. Root and Gale** | Lio's and Sable's Callings, their lessons, garbs and auras | Large |
| **8. Sun and Moon** | With their seals in the story | Large |
| Later | Hearth (the second Calling) and Star | |

Steps 1 to 3 need no new art and change how every fight feels, so they come first.

## 10. Yours to decide

- **Which hero do you play?** All the new art is drawn for one hero first.
- **Callings from the Seven,** with the cast as teachers and lessons gated by hearts. The other way is
  vocations with no lore (Knight, Ranger, Mage…), which would be quicker to write and would fit the
  story less well.
- **One Calling at a time,** a second only through Hearth late on. Or free mixing from the start.
- **The Callings' names and weapons** (Ember: sword and shield; Root: sickle and staff; Gale: twin blades;
  Sun: greatsword; Moon: lantern and ferry-pole). Mine, not canon.
- **Look separate from stats** (the wardrobe), or armour always shows as it is.
- **Short-cropped hair under every garb,** so haircuts can be a layer. It means the spiky hair becomes
  a haircut rather than part of him; it would look the same.
- **Kindle's slow motion.** Some find it too much on every close dodge; it could be Gale's alone.

## 11. Decided

| Date | Decision |
|---|---|
| 2026-12-16 | Build steps 1 to 3: moving well, Kindle, and the Callings system with Ember. |
