# Hearthmark — Game Design

A small-town action RPG and life sim in an HD-2D diorama style: pixel-art characters and foliage standing in a lit 3D world, with tilt-shift depth of field and bloom. You farm, fish, cook, craft, rebuild a homestead and befriend the village. Then you take a sword into the rifts that broke the world.

Built with **Three.js + Vite**. The cast, the heroes, their portraits, the trees and bushes, the house's furniture and keepsakes and the main ground and wall textures are drawn art in `public/` (see *Asset pipeline*). Everything else is still generated in code, and so is any drawn piece whose file is missing. The score, action sounds, interface cues and town ambience use local recordings. Chapter 1's key lines are voiced; everything written since is text only.

---

## Running it

```bash
cd hearthmark
npm install
npm run dev        # http://localhost:5199
npm run build      # static build in dist/ (relative paths, host anywhere); turns sprites into WebP if cwebp is installed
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
| E / Enter | Talk, give a held gift, interact, gather, clear brush, fish, advance dialogue |
| Q | Use the quick item (set in the Items menu) |
| H | Call a friend's ember, once the Hearth has answered in a guardian's fight |
| R | Raise or lower Bram's lantern (once you carry it) |
| M | Bram's map |
| Tab | Menu (←/→ switch tabs) |
| I | Open Items. Use WASD to select an item and G to hold it as a gift. |
| Esc | Close the top window, put away a held gift, or open System |
| Mouse wheel | Cycle through gifts in bag order |
| 1–8 | Hold the item in a visible hotbar slot, or press the same key to put it away |
| Shift + mouse wheel | Zoom camera |
| F8 | Dev server only: the talk overlay for whoever you face |

Walk toward a door to enter a building or your home. You can pass NPCs in the doorway. E still lets you talk to them or use a shop counter.

On a phone or tablet a touch layer replaces the keys: a stick, action buttons and a glowing circle for the signature (`src/ui/touch.js`, only on touchscreens; the desktop game is unchanged). Test it on the dev server with `?touch=1`.

---

## Story

### Premise
Ten years ago the sky over the kingdom of **Aurelith** cracked. Chaos poured through, and with it came **Rifts** and the monsters inside them. Some people **Awakened** with Marks of impossible strength. The **Bureau of Ascendancy** measures every Awakened on an **Assay Crystal** and ranks them from **S down to F**. Rank decides station, wealth and worth.

You Awakened three days ago with a Mark that matches no registry. The Bureau sends you to **Emberhollow**, a frontier village on the edge of the Whisperwood, and the crystal reads you as **F-rank**. Then a System window that nobody else can see opens in front of you:

> *The Assay measures what you are. The Hearth measures what you build.*

Your Mark is the **Hearthmark**. It grows from everything you build: your level and skills, but also your home, your friendships and your deeds. In this Solo-Leveling-style story the "weakest" Awakened rises by putting down roots.

### Chapter 1 — Ashes and Hearth (implemented)
Rebuilt on 2026-12-18 (`HOOK_PLAN.md`; its sections 4 and 5 describe the new scenes and are spoilers). The beats unlock by what you have done, never by the date, and a night passes only where the story needs one, so the chapter can be finished in four days and most players will take longer (quests in `src/data/story.js`, words in `src/data/ch1.js`, run time in `src/systems/story1.js`).
1. **Arrival**: you walk into town as a tremor hits, and there is a fight before anyone explains anything.
2. **A Mark Without a Name**: Mira assesses you at the Bureau. You're Rank F, the Hearthmark wakes, and she reads out what an F is not allowed.
3. **Hearth and Home** and **Faces of Emberhollow** (both open at once): stack timber and stone at the ruin, and the people you have met raise the roof with you the next morning (the Home Board builds nothing before that scene); meet Garrick, who tests you before he puts an edge on your sword, and Lio. The hearth's first fire gives you Hearth Ward.
4. **Whispers in the Wood**: the wood takes something, and you go in after it without a licence. Once you have been told, no bed will have you until it is settled; collapse at 2 AM and it is settled without you, for nothing.
5. **The Crimson Rift**: **Sable**, an A-rank Ascendant, tells you to walk away. You don't. Three islands, then the **Rift Warden**, a two-phase arena battle. Sealing the rift is something "only S-ranks can do".
6. **The hearing**: the morning after the rift is closed and your petition is whole, the crystal moves to E in front of the town. Crystals don't move. In the capital, a Council crystal flickers.

### Chapter 2 — Embers in the Wall (implemented)
Opens the morning after you first use your new rank: one contract cleared from the board's E column, or the E-Rank Gate. The tracker says so until then. (A save from before this rule that is already past Spring 8 is let through.) Each quest after the first then opens the morning after the one before it is done, so no beat waits for a date and none can pile up while you sleep; the tracker shows "Tomorrow morning" and a short line for the one that is a night away. The cellar is the exception: it waits only for the house (`src/systems/chapters.js`, quests in `src/data/story.js`, scenes in `src/data/ch2.js`, run time in `src/systems/story2.js`).
1. **Word from the Capital**: the High Assessor is coming to audit Mira.
2. **What Bram Kept** (any time once Tobin has spoken of the cellar and the house is a Timber House): the hatch opens on the cellar. Bram's lantern plays his last night in the house as it was; Bram Oakes was the Keeper of this house and the Warden you killed. Tell Tobin; he keeps the lantern a day on his bench, gives it back and names the cat Soot. The chessboard comes home.
3. **The High Assessor**: Corvina Lisle, Percy Lyle and Commander Calloway arrive at the new wagon stop; Lisle audits Mira and re-assays you. From her fault on, your rank does not move (see Hearth Power & Rank).
4. **Lessons Have Begun**: Calloway opens the Combat Academy and watches you fight a trial; Garrick will not teach.
5. **A Fair Price**: Guildmaster Gaunt opens the Auction House and offers to buy your Mark. He buys finds and chaos shards at a fifth over what the bin pays.
6. **Cold Spots**: fires go out by themselves, windows go dark, frost in the plaza stops Rune Power coming back; the Festival Grounds sink into a pit with a rift over it, and Lisle shuts the Leisure District. The cold deepens for six days and then holds: the System's morning readings stop once they stop changing.
7. **An Empty Grate**: the tower's ward cracks and Thessaly Wynd, with the lantern in your hands, tells you what Keepers were. She waits until *What Bram Kept* is finished, so the chapter cannot end with it open.

**After Chapter 2** the story rests until Chapter 3 is built, and the game says so: a last System line, a line in the Journal, the tracker when nothing else is in hand, and the Assay panel (`STORY_RESTS` in `src/data/story.js`). The cold holds and the town stays a little low. Two things Chapter 2 promised are there to do:
- **Thessaly's First Lesson** (a request that starts as the chapter ends): bring whoever is walking with you to her. Hearth Ward then also covers a teammate fighting within seven paces: mended by the same share, and taking half for as long as your ward lasts (`systems/team.js`).
- **The Ember-day drill**: once the Academy is open, speak to Calloway in the yard between seven and noon on Ember-day and fall in. Two hours, a little Endurance and Athletics, a little friendship, and one thing she tells you (`DRILL` in `src/data/ch2.js`).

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
- **Skills (10)**: Swordplay, Arcana, Endurance, Athletics, Foraging, Fishing, Gardening, Cooking, Crafting and Charm. Each levels **by use** (Rune Factory style) and feeds a stat. Most also give a **perk** at levels 3 and 6 (nineteen in all, `PERKS` in `src/systems/stats.js`, listed on the Skills tab): a harder finishing blow, cheaper Arts, a seed back from a harvest, a second portion from a dish.
- **Traits**: pick one at character creation (Iron Will, Silver Tongue, Green Thumb, Night Owl, Swift, Scholar). More are earned in play: **Rift-Touched** (seal a rift), **Beloved** (5 hearts with anyone), **Homemaker** (Timber House) and **Angler** (Fishing Lv 5).
- **Callings** (`HERO_PLAN.md`, steps 1–3 built): the ways of the Seven Keepers, which only the Hearthmark can learn. You wear one at a time. A Calling ranks 1–10 by doing its kind of thing: Arts at ranks 1, 3, 5 and 8, passives at 2, 4, 6 and 9, and a signature spent from a full Kindle. Each Art upgrades twice, and each upgrade is a fork between two. Some ranks are lessons that wait on something in the world. Only **Ember** (the Watch) is playable: Rift Slash, Ember Bolt, Watch-fire and Ember Riposte, the signature Beacon, and lessons taught by your own hearth (a Mended Cottage for rank 4, a Timber House for rank 8). The other six are listed in the hearth's Calling panel, each with the person who may one day teach it (`src/data/callings.js`). Old saves start at Ember rank = level, up to 5.
- **Arts**: active skills slotted to K/L. Ember's four come with its ranks; **Hearth Ward** and **Cyclone** belong to no Calling. Hearth Ward is given by your own hearth the day its first fire is lit, and Thessaly's first lesson widens it to cover a teammate; Cyclone comes at level 7.
- **Kindle** (`src/systems/kindle.js`): a meter that fills when you fight cleanly (blows, finishers, close dodges, kills) and empties when you are hit. Half full, motes drift off you; full, you are Kindled, with the Calling's light round you and its signature ready. A close dodge and the last foe of a fight slow time for a moment (a switch in System → Graphics turns it off). Kindle is not saved.
- **Equipment**. Weapon, helmet, chest, gloves, boots, cape and accessory each contribute their own stats. The chest keeps the original `armor` save key. The bag and shops compare each item with the one worn in that slot, including weapon heat. Forge swords with Garrick and appraise unidentified relics in the Artisan District. Tobin’s Provisions, Vane Forge and Fen Apothecary carry clothing and armour. Make Hide Gloves, Fur Boots, the Winter Shawl and the Royal Cape at the workbench.
- **Appearance**. All six heroes show their equipped weapon, helmet, chest armour, gloves, boots and cape during movement, combat and work. Clothing slots remember their dyes. The Weapon tab previews each three-hit combo, including unarmed strikes. Choose a piece in **Status**, **Items** or the upstairs wardrobe at home. **Apply gear** swaps the selected items with the bag together. A full bag leaves the entire selection unchanged if the old items won’t fit. Previewing unowned pieces never adds items or stats. In the creator you can dye your starting gear. Painted portraits keep their original art.

### Hearth Power & Rank
Two numbers stand against each other (`HOOK_PLAN.md` §3). The **Assay rank** is what the Bureau says you are, and it sets what you are allowed. **Hearth Power** is what you have built: Level + Attributes + Bonds + Home + Skills + Deeds + Held land (`WORLD_PLAN.md` step 2). The Assay panel at the Bureau shows the breakdown, and the HUD rank badge recolours per rank.

- **Petitions.** A rank is won by a petition Mira files, one page in the menu's Rank tab. It asks for **proofs**, one from each part of the game: for E, a roof, three people who will vouch for you, a first harvest or cooked meal, Garrick's test, and the Crimson Rift. A proof pays gold (40, 100 or 200 by petition) and a little Hearth Power the day it is first met. Hearth Power is the score and no longer a gate: the old power thresholds are gone. When a petition is whole the next folder opens at once. Petitions are written for E, D and C (`src/data/rank.js`); B, A and S are not written yet, and the page says so.
- **The letter waits for the story.** Once Chapter 2 has begun, each rank also waits for its chapter (D after Chapter 3, C after 4, B after 5, A after 6, S after 7; `Game.rankWaits`), as `story/main_story.md` asks. Proofs go on filling and paying meanwhile.
- **What a rank allows**, all shown on the Rank tab from the first day:

| Rule | At F | Lifts at |
| --- | --- | --- |
| Licence past the tree line | None. You can enter the Whisperwood and Millwater at your own risk | E, including the Deepwood |
| The bounty board | The F column only | A column a rank, to C |
| Stipend | 100 gold | Every rank: E 250, D 400, C 600, B 800, A 1000, S 1300 |
| Selling chaos shards | No shop or Shipping Bin will take them | E |
| The Gate Quarter and its gates | Shut | E, then a gate a rank |

- **The stipend is one rule.** The sum for your rank is paid into your purse on Star-day morning, in a week you cleared at least one contract. Nothing piles up and nothing is collected. It is about what one contract from your own column pays, so it is worth having and never worth sleeping for.
- **Witnesses.** You are on the roll of Ascendants from the first day, at the bottom, and a named person you pass says so once. The first rank change is a hearing in front of the town; later ones are still a line at the crystal.
- **Rank on what you fight.** Foes, contracts, gates and areas show a rank letter. Putting down something ranked above you is an **upset**: more XP and a point of Hearth Power.

### Base progression (the homestead, east of the plaza)
The house is Bram's house, upgraded in place and built round its hearth. The build plan is `HOUSE_PLAN.md` and all nine of its steps are built; the shortcuts taken are in `REVISIT.md`.

- **House levels**: Ruined Homestead → Mended Cottage → Timber House → Hearth Manor. Each upgrade costs materials (and gold from the Timber House on), adds garden beds and feeds Hearth Power.
- **Rooms**: every level is a room you walk into. The ruin is four broken walls and a bedroll, open to the weather. The Cottage is one room. The Timber House has a loft, where the bed goes. The Manor has a great room and two bedrooms upstairs, one made up for a guest. The same things are in the same places at every level: the hearth and Bram's chair to the west, the table in the middle, the door to the south. The bed, the Storage Chest and a cellar hatch (it opens in Chapter 2, at the Timber House, on Bram's cellar) are indoors.
- **The hearth**: cold in the ruin, then a bigger and brighter fire at each level. After dark it is the light of the house. Once the Hearth Kitchen is fitted you cook at it. A night in a mended house gives what a night at the Inn gives (max HP +10% and move speed +5% for the day), free. **Hearth Ward** grows with the house: it heals 30 / 35 / 40 / 45% and lasts 4 / 4.5 / 5 / 5.5 seconds by level. Each morning you wake at home the System gives one line about the hearth.
- **The Warden's Core**: with the core in your pack, the hearth offers a choice. Lay it in the fire (permanent: the fire turns gold, a night at home also gives max RP +10%, a black cat takes to sleeping by the fire, and the Riftsteel Blade can never be made), or keep it for Garrick to forge into the blade, the last step of the forge's ladder. The choice is saved as `save.home.core`; it changes the line before Bram's last words in Chapter 2, and Soot is named there.
- **Supper**: before six, anyone at 3 hearts or more can be asked to supper. Guests wait at the homestead gate from six and sit at the table when you come in (two seats at the Cottage, three at the Timber House, four at the Manor). You serve one cooked dish, a portion for each person. One guest is a private evening (60 bond points, and a scene chosen by hearts); several are company (30 points each, and scenes between the guests). Each guest reacts to the dish by their gift tastes. The dish's ATK or DEF bonus lasts all of the next day, and with company max RP is +10% that day too. The town hears about it. Tobin invites himself to the first one. You can also eat alone.
- **Keepsakes**: seventeen things that come to stay in the house, each in its own fixed spot with a look-at line. Ten are brought by guests to their first supper (one from each of the ten bondables of Chapters 1 and 2; the nine bondable since bring nothing yet); the other seven are earned out in the world (sealing the rift, a rank, the trials, a first gate, a moon koi, five appraised finds, a pet). The list is `src/data/keepsakes.js`.
- **Room styles**: a style is a floor, a wall, a rug and a wall hanging for every room. "As Bram Left It" is the default; "Whitewash and Rush Matting" and "Oak Panelling and Red Wool" are made once at the Workbench and switched on the Home Board. Looks only.
- **Facilities**: Workbench (crafting, and brewing the tonics Lio has taught you), Hearth Kitchen (fitted to the hearth indoors; cooking), Garden Beds, Shipping Bin, Storage Chest (60 slots, indoors), Training Dummy, Hearth Lanterns (Timber House on).
- Build everything from the **Home Board** next to the house. It has two tabs: Homestead (upgrades and facilities) and Rooms (styles).
- In your yard, face tall grass, wildflowers or a bush. Press **E** or tap **Clear** to cut the highlighted plants. The patch stays clear. It costs no RP and gives no items or XP. Crops stay safe. Rocks and stumps still give materials and return each day.

### Relationships
The hotbar shows items you can give away. Scroll, press a slot number or click an item to hold it overhead as you walk. On a phone, tap an item or swipe across the bar. Select the same slot to put it away. Duplicate stacks share one slot, and **Q** still uses your quick item. You can also select **Hold as gift** in **Items**.

Walk up to someone and check that **Give** shows the right item and name. Press **E** or tap **Give** to hand over one. To talk instead, press **Esc** or tap **Put away**. You can talk and give a gift to the same person each day. The Items tab and the prompt show reactions you've already learned.

Hearts raise Hearth Power, unlock heart events and can earn the Beloved trait. The Bonds tab tracks the gift reactions you've learned and how many of each person's heart stories you've seen. From 3 hearts you can also ask someone to supper at your house (see the homestead, above); a dish they taste there is learned the same way.

**The talk system** (`TALK_SYSTEM.md`, all six steps built) is what makes the town feel lived in. Every conversation goes through one selector over what the person knows and feels today; the lines are data in `src/data/talk/`.
- **Their own stories.** Each person has beats that move on whether or not you visit. Some have a window, and if you miss it you hear about it afterwards, in the past tense. Birthdays, and the date of the lapsed Seedfair, come round every year.
- **News and gossip.** People react to what you do (a rank, a dice win, a supper, a fall in a gate) once they've heard. Those who saw it know the same day; the rest hear after a delay that depends on who they talk to.
- **Moods.** Each morning everyone wakes bright, fine, low or busy, by their temper, the weather and what happened lately. It shows only in what they say.
- **Out loud.** People say things as you walk past, and two who stand together talk to each other (the fountain regulars at 20:00, the Moon-day lanterns).
- **The week.** Everyone has a weekly routine: the Sun-day market, the Root-day Soakers, Hearth-day chess on Tobin's porch, Star-day stories. Festival days change it (`src/data/calendar.js`; Harvest Weigh, Lanternfall and Quiet Day are held, the rest wait to be brought back). At most one big piece of news reaches the town a day.
- **Heart events** at 3, 5, 7 and 10 hearts (`src/data/talk/_events.js`). The ones Chapters 1 and 2 can tell are written; the rest are locked and name their chapter, and the 10-heart Hearthbond is written for the eleven women on the romance road (step 4g) and locked for everyone else.

The lines written since Chapter 1 are text only. `npm run lint:talk` checks them all, spoilers included.

### The forge and the still
Two ladders owned by two friends (`HOOK_PLAN.md` §5.1; `src/data/forge.js`, `src/systems/forge.js`; a Forge tab in Garrick's shop and a Still tab in Lio's). A step asks for materials from land you are licensed for, the friend's regard, and gold, and you make it with them.
- **Blades** are forged, not bought and not made at the Workbench. Five steps: the Rusty Shortsword, honed (Garrick's test at the post), Iron (Garrick at 1 heart), Fangsteel (3 hearts, Rank E) and Riftsteel (5 hearts, Rank E, the Warden's Core). You work the bellows on a timing bar; a clean heat leaves up to +2 attack in the blade, and a blade can go through the fire again for one Iron Ore. The ladder remembers how far you have forged, so a blade sold cannot be forged twice; your only forged blade cannot be sold, shipped, given away or broken up.
- **Tools**: a hatchet and a pick, two steps each, add one or two to what a stump or a rock gives.
- **Tonics**: Strong Draught, Steadier and Night-eye Tonic, learned by making a run at the still with Lio (1, 2 and 4 hearts). Once learned, a tonic is on her shelf and can be brewed at your own Workbench from what a garden grows.

### Life sim
- **Time**: 1 real second = 1.5 game minutes, so a 6 AM–2 AM day lasts about 13 real minutes. Day/night lighting, weather, and shop hours. Staying out past 2 AM makes you pass out.
- **The Today card** opens each morning once you are registered. It is short on purpose: at most five lines (`DAY_BRIEF`), one a kind, each with its label beside it: the story's next step, who is looking for you, your beds, the town's custom for the weekday, the board, and the next dated thing. The least pressing lines drop first; a **More** button shows every line. A **calendar** lists the next four weeks (festivals, birthdays you have learned, the wagon, assay day). Both are also buttons in the Journal (`src/systems/day.js`, `src/data/day.js`).
- **The Journal** (the menu's Journal tab; one name everywhere, never "Quests"): every quest in hand by kind (Story, Request, Favour), the contracts you have taken, the Hearthroll, Hearth Fragments and what is done. The **quest card** top left holds the quest in hand; a click or tap opens it out where it is, to every quest with what is left to do and a way into the Journal, and another click or tap, or a foe coming near, folds it back. The board is the **Bounty Board** wherever it is named, and what it posts are **contracts**.
- **Farming**: plant, water, wait, harvest. Rain waters the crops for you.
- **Fishing**: a timing mini-game. Catches depend on time of day, Fishing level and the Angler trait.
- **Gathering**: trees, rocks, ore, herbs and berries respawn daily.
- **Cooking & crafting**: recipes use gathered and bought ingredients. You cook at the hearth in your house and craft at the Workbench in the yard.
- **Shipping bin**: sells overnight, with a morning report.
- **Prices** (one rule, `worth` and `shopPrice` in `src/data/items.js`): raw produce (what the land, the water, a foe or a dig gives) sells in the bin for its price, and a shop that stocks it asks double. Anything made or milled sells for half its shop price, and a thing with a recipe for no more than its parts and a quarter over. A shop pays half of what the bin pays, at once. So no round of buying, making and selling pays; `npm run check:economy` proves it for every item, recipe, shop and discount, and runs before every build.
- **The bag**: 36 slots. A key item always finds room. A reward, a gift or a thing just made that does not fit is **set aside** and comes back by itself when there is room (the Items tab lists it). What you gather, catch, harvest or pick up waits where it is until there is room.
- **Bounty board**: **contracts** in columns by rank, two a column each day; you may take from your own column and below (`src/data/errands.js`, `src/systems/errands.js`). Each notice gives its reason in one plain sentence (`story/README.md`, "Rules for descriptions"; `npm run check:text`). An F notice is a delivery to a named person with a reason, paid by handing it to them. From E up there are named foes placed in the wood when the notice is taken, and conditions: "before dark" (lost at eight in the evening) and "no draughts" (lost on any item used). One notice from the column above your own is open to anyone each day until you clear one: that is the week's upset, and no more are open until the next week. A "before dark" notice cannot be taken after dark. A hunt finished and not claimed is paid the next morning. Clearing a contract in the week is what earns the stipend.
- **Town works and the Hearth Fund** (the board's second tab, from Rank E; `src/data/works.js`, `src/systems/works.js`): what gold is for once the house, the districts and the forge are paid for. Three works are paid once, in gold and materials, and each changes one thing for good: a third notice in every column, six things on the pedlar's cart, a fall that costs two hours. The fund can be paid into for ever, 500 gold and 100 more each time, for a little Hearth Power.
- **Requests**: Lio, Garrick and Tobin each ask one thing of you in Chapter 1, and none is a fetch errand (a walk at dusk, a turn at the bellows, a supper).
- **Around town**: the bakery and the pedlar's cart; the tavern (menu, a true rumour a day, the Three Embers dice table; shut with the Leisure District from the middle of Chapter 2 until Chapter 3 ends); the Inn (wake rested) and the Bathhouse (full recovery); a pet from the Animal Shelter that walks with you; a blessing a day at the Sanctuary altar and a skill studied a day at the Arcane Library; appraisal and salvage in the Artisan District; the Auction House buys finds and chaos shards at a fifth over what the bin pays, and remembers what you sold (Chapter 2; shards can be sold anywhere only from Rank E).

### Combat
Basic attacks chain into three hits. Shortswords finish with a thrust, heavier swords cleave, sabres sweep and the Duellist’s Edge lunges. The Moonoak Staff sends out a close-range pulse. With an empty weapon slot the hero fights barehanded. The Wardrobe and combat share the poses and timing in `src/art/weaponMotion.js`. Combat also includes a dodge roll with i-frames, Arts on cooldowns with an RP cost, burning, hitstop, knockback, damage numbers and crits. What the blows and Arts look like is under *Skill effects* in the visual pipeline. Movement eases in and out, leans into a sprint and settles on a stop. Kindle and the Calling's signature sit on top (see *Character progression*). Motes hop, Rift Hounds lunge and Thornlings commit to their aim as the bud opens. Rift Wisps track you longer and drift back after firing. The Cragback rears up for a stomp. Leave the amber ring before its front feet land, then move in during its recovery. One guards the quarry in Millwater, and another guards the eastern clearing in the Deepwood. Each wild rift has a named guardian, and Old Brindle still walks the old road. From level 3 they come in **packs with jobs** (`src/systems/packs.js`): a Warder mote halves the harm its pack takes while it stands, a Flanker hound comes round the side, a Rooter thornling marks the ground under you and slows you; some packs have a ranked variant three levels up. Every foe shows a rank letter by its bar. Jessamy and Rhea can fight beside you, with three moves each and simple orders (`src/systems/team.js`, `WORLD_PLAN.md` step 4f). The **Rift Warden** boss has telegraphed slams and sweeps, enrages at low HP and summons Motes; it is tuned so that a fed, armed player with a mended house finds it fair. Before you step through a rift or a gate the System reads out what you carry in. In a fight with a boss, a gate guardian or a named foe the **Hearth answers** once: each friend (30 bond points or more, up to five) gives one **ember**, called with H, which is a guard, a second wind or a burst by who gave it. Sable **grades** every clearance, S to F, from blows taken, draughts and embers used and time over par; the best mark is kept on the Gate Board (`src/systems/runs.js`, `src/data/runs.js`). Five **trials** in the Combat District send waves at you for a purse, and four **gates** (E, D, C, B) in the Gate Quarter are once-a-day dungeons with a guardian and a chest. If you fall, a hunter carries you home; fall in a gate and you wake at the Hospital. A fall costs four hours and no gold, and brings one new line about what beat you. There is one tuned difficulty and no setting, but **the Hearth's help** is a switch in the System tab, off by default: with it on, each fall in a place takes a tenth off the harm you take there, up to four tenths, until you win there.

### World
- **Emberhollow**: a Grand Plaza with the Bureau to the north and seven districts round it, each opened by a town project you pay for (the Gate Quarter opens at Rank E instead): Market, Combat, Artisan, Leisure, Gate Quarter, Gardens and Sanctuary, and Residential. Walk-in interiors: the Bureau's four floors, the Appraisal Office, the tavern, the Gate Chamber, the Arcane Library, and from Chapter 2 the Combat Academy, the Auction House and Thessaly's tower. Your house is east of the plaza, with a room for every tier and Bram's cellar under the Timber House. The shortcuts and what's still empty are in `REVISIT.md`.
- **The Whisperwood** opens at Rank F. The Crimson Hollow lies north-west. At the first bridge, take either riverbank south to Millwater. The west road passes the charcoal camp and timber yard. The east road passes the fishing pond.
- **Millwater** is a second forest open at Rank F. The roads meet at the old mill. The west bridge and east ford reach the same island. In *The Stalled Mill*, defeat Grindstone there and clear the logs at the wheel to collect Flour once a day. Relighting the mill hearth opens a waypoint. Holding the land also takes the miller's name, visible with Bram's lantern.
- **The Deepwood** lies west of the Whisperwood and opens at Rank E. All three woods can be thin, kept or held (`src/systems/land.js`).
- **The Crimson Rift**: three floating chaos islands, each sealed from the next by a veil while anything on it lives, then the boss arena.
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
- DoF and bloom can be turned off in Menu → System for slower machines. The DoF blur is drawn at half size and laid over the sharp picture.
- **Lights**: a place has three real lights (small rooms) or eight, standing at whatever is lit nearest you, plus two for effects. Every place uses one of those two counts, so shaders are not rebuilt between them. Add a light through `ctx.lamp`, `ctx.light`, `ctx.glow` or `World.glowSpot`, never straight to the scene.
- **Panels** (shops, boards, the desks around town) open like a scroll under a lamp. Where someone keeps the place, their face sits at the top with one short line in a speech bubble (a face you have not met yet stays hidden). Every row reads the same way: the name, then the facts as chips (stats, cost, what you lack, how gear compares with what you wear), then at most one dim line of flavour. An appraised find is shown as a card with rays in the colour of its grade, and the appraiser's verdict goes in her bubble (`src/ui/panels.js`, `src/ui/ui.css`).

### Skill effects
Blows, Arts, shots in flight and the Calling's lights are all made one way (`src/world/vfx.js` is the toolkit; `src/entities/skillfx.js` has one function per skill, with every colour in `PAL` at the top).
- **Shapes in the world.** An effect is a few simple meshes standing in the diorama: a flat arc, a strip, an open tube, a dome, a ball, a teardrop, a disc on the ground. Seen from the tilted camera they have depth, which a card facing the camera does not.
- **One shader for all of them.** Two samples of a tiling noise texture scroll across the mesh and are multiplied by a mask that gives the shape (a crescent, a ring, a streak, a rim). The effect is then **eroded**: a threshold rises over its life and eats it away into streaks and flakes, so nothing simply fades out. What is left is coloured by a three-step ramp: a deep edge, a saturated body and a white core.
- **The core feeds the bloom.** Only the core is written brighter than white, and it is kept small. Most of the body covers what is behind it instead of adding light to it, which is what keeps the colour on sunlit stone and grass.
- **Sparks** are quads drawn back along their own velocity, so a fast one is a streak and a slow one a dot.
- **Light.** Two point lights wait dark in every map and are lent to effects, so a bolt lights the ground it crosses and a burst lights the sprites round it. The number of lights never changes mid-fight, so nothing stalls.
- **Hit-stop holds effects too.** They run on the game clock, so a cut hangs in the air for the same beat the blow does.
- **What each one is.**
  - **Weapon attacks** use a trail in the weapon’s colours. A slash sweeps sideways, a cleave drops from the shoulder and a thrust sends a narrow streak forward. Staff pulses start at the gem. Unarmed hits spark at the knuckles.
  - *Rift Slash*: a blade of light dragged behind the dash, copies of the hero left where he passed, a jagged violet crack along the ground that outlasts the rest, and a wide cut where the dash ends.
  - *Ember Bolt*: a burning teardrop with a white core, sparks shed behind it and a light travelling with it; a flash at the hand, and a burst of fire with a ground ring where it lands.
  - *Hearth Ward*: a circle of marks opens underfoot, a column of light goes up through it and a gold dome closes over the hero. The circle and the dome stay for as long as the ward holds, and flare when it turns a blow.
  - *Cyclone*: two blades of wind chasing each other in a wide flat ring, inside thin streaks of rising air.
  - *A blow landing*: a star of light and sparks thrown the way the blow was going; a critical adds a ring and a flash of light. The colour is the Art's own.
  - *The dodge* leaves a few pale copies of the hero behind.
  - *Enemy shots* are the same teardrop as Ember Bolt in the enemy's colour.
  - *Watch-fire*: the hero spins once, drawing a gold line at the guard radius. A fiery whoosh follows the sweep as the flames catch behind the weapon. The ring closes at 0.54 seconds and the hero recovers at 0.60 seconds. Guard starts immediately. Flare and the first burn land as the sweep begins. The central flame rises when the hero steps away. A guarded hit lights the ring and Warm Hearth sends up healing motes. The field in `src/entities/fire.js` drives the animation in `src/entities/watchfire.js`.
  - Ember Riposte, Beacon, burning ground and the Kindle light are built from the same pieces.
- **Making a new one.** Layer it the way the others are: a shaped body of noise, a thin white line or core inside it, a mark on the ground, sparks, a light. Then turn `gain` (overall brightness), `hot` (how far past white the core goes), `occlude` (how much it covers what is behind) and the erosion timing until it reads at midday, which is the hardest light for it.
- Enemy deaths, the Warden's ground warnings, level-up and healing still use the older round particles (`src/world/particles.js`). Open questions, including that none of this has been seen on the phone, are in `REVISIT.md` under *Skill effects*.

---

## Asset pipeline (drawn art over a procedural fallback)

Everything has a procedural version in code, and drawn art replaces it piece by piece with no engine changes: if a drawn file is missing, the game falls back to the generated one. The drawn art so far comes from one image-generation chat and is processed by the scripts in `tools/` (needs Pillow). Drawn props must read as solid objects seen from above at an angle, not flat cards.

### Portraits
Add `portrait: 'portraits/mira.png'` to an NPC in `src/data/npcs.js`. `portraitURL()` uses it instead of the generated pixel bust. Put the files in `public/portraits/`. Use relative paths so the build works from any folder. Everyone with a name in the game so far has one: the main five, Wren, Hollis, Pell, the heroes, Bram, the Chapter 2 arrivals, the wagon driver, the seventeen townsfolk of `WORLD_PLAN.md` step 4e, Jessamy and Rhea.

### Trees, bushes, furniture and keepsakes
`tools/process_flora.py` cuts a generated sheet into sprites in `public/sprites/flora/` and writes their measured shapes to `src/art/flora_sheets.js` (its docstring has the exact command for every sheet so far). House furniture and keepsakes go through the same script. `src/world/relief.js` then wraps a drawn piece over the planes it really has (a front, a top, legs) so it takes light and shadow like a solid thing.

### Textures
`tools/process_texture.py` turns a seamless image into `public/textures/<key>.png` and records it in `src/art/texture_sheets.js`. Drawn so far: the plaza, cobble, stone, three floors and three walls.

### Item and skill icons

The source sheets and prompts live in `art-src/items/` and `art-src/skills/`. Run `sh tools/pack_items.sh` or `sh tools/pack_skills.sh` from the project root with ImageMagick 7 to rebuild the transparent WebPs.

Inventory slots, menus and world drops look up items by ID in `public/sprites/items/`. This keeps the Old Guard Sabre relic distinct from the weapon of the same name. If an item image fails to load, the game draws its original 16 px icon. Skill menus and combat controls share the icons in `public/sprites/skills/`.

### Enemy balance and sprites

The opening Chaos Mote takes a full three-hit combo with the rusty sword. Each level above the first adds 40% of base HP, 38% of base ATK and one DEF. Guardians use separate HP and ATK values. Named foes and Cragbacks can finish their attacks under repeated sword hits. A companion can still pin them.

The Crimson Rift has three packs of three. Each appears when the previous island clears. The Warden wakes in the arena and can keep up to three summoned Motes alive. Gate rooms hold up to four enemies each. Counts include the guardian and its escort.

| Gate | Room level | Total enemies | Guardian | HP | ATK |
| --- | ---: | ---: | --- | ---: | ---: |
| E | 4 | 11 | Rift Hound | 360 | 33 |
| D | 6 | 13 | Rift Wisp | 580 | 46 |
| C | 8 | 16 | Cragback | 840 | 60 |
| B | 11 | 18 | Rift Wisp | 1,140 | 75 |

Edit `src/data/enemies.js` and `src/data/gates.js` to tune encounters. Run `npm run check:enemies` to compare damage and sword hits with sample builds. The check uses midpoint rolls and excludes crits, companions, Arts and pack protection.

The source atlases and prompts live in `art-src/enemies/`. Run `sh tools/pack_enemies.sh` with ImageMagick 7 to produce the transparent strips in `public/sprites/enemies/`. Each strip starts with idle, movement, wind-up and strike. Hounds add a four-frame gallop. The Warden adds the overhead lift and impact. Greymaw has its own strip and still counts as a hound for contracts.

### Character sprites (PixelLab, Retro Diffusion, Aseprite)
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

Open **`/sprite-lab.html`** on the dev server to see every character's full sheet and portrait. Add `?focus=0,1&cols=0,4&rows=0,2&z=8` for close-ups of chosen characters, frames and directions. **Drawn sheets.** The cast and the default hero use drawn art instead of the generator: a look with `sheet: 'mira'` loads `public/sprites/mira.png`, a PNG in the same layout as a generated sheet (11 columns × 4 rows of 80×120 frames, 880×480). An 8-column sheet (640×480, no combo poses) also loads; its single attack frame is reused for the three combo columns, which is how the NPC sheets work. Most NPC sheets are now 10 columns (800×480): the 8 plus a sitting and a working pose (`--poses-into`, `WORLD_PLAN.md` step 4d); Jessamy's and Rhea's are 13, with their weapon poses. Sheets are preloaded at startup by `preloadSheets()`; if a file is missing or the wrong size, that character falls back to the generator, so the rest of the `look` is still worth keeping. The current sheets were generated as 4×3 pose grids (front, back and side rows; stand and three walk poses, plus an attack pose for the hero) on a flat magenta background, then keyed, scaled to about 106 px tall, palette-reduced and packed into the game layout; idle frames are the standing pose with the upper body lowered a pixel, the right-facing row is the left row mirrored, and NPC attack frames reuse a walk pose. The character creator is a picker over the drawn heroes listed in `src/data/heroes.js`. The Wardrobe layers clothing onto the loaded player sheets in `src/art/wardrobe.js`. Equipment IDs in `save.equip` determine the five visible pieces. The reader in `src/art/wardrobePieces.js` preserves each slot’s dyes in `look.pieces` and ignores older cosmetic overrides. Saves with only three equipment slots start with the four new slots empty. When changing a hero, update the fabric colours, protected areas and pose coordinates in `src/art/wardrobe*.js` for both ordinary and work frames. Run `npm run check:wardrobe` and preview each motion in the Wardrobe. To add or replace one, generate a pose grid in the same style and run `python3 tools/process_sheet.py <grid.png> public/sprites/<id>.png` (add `--cols 5` when the grid has an attack column; needs Pillow), then set `sheet: '<id>'` on the look. Combo poses are a second grid per hero (columns: stand, wind-up, wide slash, overhead finisher; same three rows) merged in with `python3 tools/process_sheet.py <combo-grid.png> public/sprites/<id>.png --attack-into <8-column sheet.png>`. A hero's sheet may also be 8 rows tall (880×960) with three-quarter rows for walking on a diagonal: rows 4–7 are down-left and up-left (drawn, facing left) and down-right and up-right (mirrored); the player then stands, walks and rolls in eight facings and attacks on the four straight rows. The Wanderer's and the Sentinel's sheets have these rows. The Wanderer's sheet is also 19 columns wide (1520×960): after its 11, a drawn eight-frame walk per row, of which the game plays frames 1, 3, 5 and 7 as its four-frame walk (`--walk8-into`). Plan, prompts, reference pictures and the `--diag-into` command are in `art-src/heroes/PROMPTS.md`. Trees, bushes and rocks use single canvases from the `*Sprite()` functions in `src/art/sprites.js`.

**Equipped weapons.** The game keeps the original hero paintings intact. `src/art/weaponPoses.js` restores the fabric and hair covered by the original sword and records a grip for each hero, facing and combat pose. `src/art/weaponArt.js` draws the weapon and its scabbard. `src/art/weaponSheet.js` builds wider attack frames on the same foot line, shared by combat and the Wardrobe. Run `npm run check:weapons` when adding weapons or hero art.

### Voice acting (ElevenLabs)
Dialogue lines accept an optional third element: `['mira', 'Rank... F.', 'vo/mira_assess_04.mp3']` (files in `public/vo/`). Or set one resolver for everything:
```js
// e.g. in main.js after createUI()
G.ui.dialogue.voiceResolver = (speaker, text) => VO_INDEX[`${speaker}:${text}`] ?? null;
```
A clip plays when the line appears and stops when the next line appears. While a voice is playing, the typing blip is muted. Chapter 1's narration, System lines, key cast lines and the 3-heart scenes of Mira, Garrick, Lio and Tobin are voiced with ElevenLabs: the cast is in `VOICE_CAST.md`, the clips are in `public/vo/`, and `node tools/build_vo_index.mjs` rebuilds `src/data/vo_index.js` from them. Never change the text of a voiced line. A voiced scene also has to stay an array under its original key in `SCENES`, because the index is built from those; the rebuilt Chapter 1 plays the three voiced scenes whole inside new ones (`ch1_assay`, `ch1_tremor`, `ch1_hearing`) with text before and after. Everything written after the first Chapter 1 is text only for now.

### Music and sound effects
The game plays twelve local ElevenLabs instrumentals. The score follows the scene, mission progress, nearby combat and time of day. Wren's search, the fight at her log and the walk back use different cues. The music falls silent when the Warden drops and when Bram's fire goes out. See [the track list and scene controls](MUSIC.md).

Weapons, Arts, companions, enemies and trades use [local ElevenLabs sound effects](SOUND_EFFECTS.md). The weapon sets the swing sound and the target sets the impact. Named foes and guardians have distinct attack cues. Town ambience follows the time, rain and distance to the fountain and tavern. The Effects slider controls those sounds, action cues, menu sounds and voice clips.

---

## Code map
```
src/core/       engine (renderer, post FX, camera), input, audio, global state
src/art/        pixel art: the character generator, monsters, foliage, icons, textures, and the tables of drawn sheets (flora_sheets, texture_sheets)
src/world/      maps (layout data), interiors (incl. the house's rooms), world builder, buildings, props, relief (drawn furniture given depth), particles, vfx (the skill-effect shader, sparks and effect lights), shared shaders
src/entities/   actor base, player, NPCs, enemies (incl. boss), pets, fire, the Kindle aura, skill effects
src/systems/    game orchestrator, time/weather, stats and perks, combat, Callings and Kindle, inventory, quests, chapters (the story clock), staged scenes (stage), Chapter 1's run time (story1) and Chapter 2's (story2), rank (petitions, licences, stipend), errands (requests and contracts), runs (rift islands, embers, grades, falls), packs (foes' jobs and rank letters), forge (blades, tools, tonics), day (the Today card and calendar), bonds, romance, talk, memory, facts, life (moods, routines, festivals), voices (barks and exchanges), townlife, whereabouts, base, supper, keeps (keepsakes), land, outings, team, post, notice, knight, trials, gates, tavern, save, cloud sync, offline play
src/data/       items, recipes, shops, NPCs & gifts & weekly routines, townsfolk, quests and Chapter 1's voiced scenes (story), Chapter 1's words (ch1), Chapter 2's scenes (ch2), rank (petitions, rules, stipend), errands (requests and the board's contracts), runs, forge, day (weekday customs, birthdays), Callings, the calendar, gates, land, outings, the team, the post, favours, spots, talk lines (talk/, heart events in talk/_events.js), the house's words (hearth), keepsakes, room styles (rooms), heroes, the voice index
src/ui/         HUD and quest tracker, dialogue, panels (shops, forge and still, craft, build, fishing, assay, the board, Today and calendar), menu (incl. the Rank tab, rankpage), the land map, title & creator, touch controls, sync and offline notices, the dev talk overlay
server/         the static server and the save-sync API for the hosted game
tools/          art processing (process_sheet, process_flora, process_texture), talk_lint, build_vo_index, checks/
```
Content is data-driven. You can add a quest, scene, item, recipe, NPC or line of talk by editing the files in `src/data/` without touching engine code.

To allow clearing in another area, mark its tiles with `clearable: true` in `src/world/maps.js`. The player and the roots must both be on marked ground. `GroundCoverIndex` groups scattered plants by tile and checks only the cells within reach. The save records cut tiles by map and local coordinates in `clearedBrush`. Placing a building hides overlapping plants without writing to that record. Run `npm run check:work` to check both paths.

## Plans and where things stand
- **`REVISIT.md`**: every shortcut, guess and placeholder, by build phase. Open items are `[ ]`.
- **Chapter 3** (the end of Arc I) needs no new outdoor maps, only the vault under the Auction House. When a chapter is built, its talk lines and its locked heart events (`_events.js`) are written with it.
- **`WORLD_PLAN.md`**: the land outside town, the RPG loop, unnamed townsfolk, a team of Awakened and the love interests (`story/love_interests.md`). Steps 0 to 4g of its order of work are built (2026-12-16 and 17); step 5, the East Road, is the next in that order. Drew's decisions so far are in its last section; the rest is a proposal.
- **`HOOK_PLAN.md`** (with `CHAPTER1_REVIEW.md`, the review it answers): Chapter 1's hook, rank that matters, the cast inside the systems, quests that are not errands, and pacing by deeds. All seven steps and the pacing change of its section 11 are built (2026-12-18). Not done: a timed play of a new save at real speed, on which its success checks rest; Chapter 2's own beats still wait for their days. Its reading guide marks which sections spoil new scenes.
- **`HERO_PLAN.md`**: steps 1–3, clothing and armour layers, the Wardrobe and drawn work animations are built. The barber and other Callings are still open.
- **The Hearthbond** at 10 hearts: decided 2026-12-17 for romance (one romantic Hearthbond; she moves in once the house has room). What a kin vow does for the rest of the cast is still open.
- Festivals other than Harvest Weigh, Lanternfall and Quiet Day wait for the Board side story. Seasons with crop rotation and seasonal contracts are not built.
- A dungeon floor generator for repeatable rifts; gamepad support.
