# Side Stories

Stories that run alongside the three main arcs. The main story asks who will hold the sky. These ask smaller questions: whether the Whitlocks keep their farm, whether Rusk ever says it, and whose room Agathe keeps ready. Together they are most of what the player will remember.

## How side stories work

- **Each one has a beginning, a middle and an end**, and when it ends something in town changes where the player can see it: a sign, a new routine, someone moving house, a name added to the Hearthroll.
- **They open by arc, not by chapter.** Once a story's window opens, the player can follow it at any pace. Only a few steps wait for a particular date (usually a festival). A missed date waits a year and the story says so. Nothing expires.
- **Each step sets a flag** (`ss_<story>_<step>`). The talk system reads these flags, so the whole town reacts to a side story's progress, not just the person it's about.
- **Some stories change what the main story looks like.** These are marked ⟶. A side story never blocks the main story, but it can make a main scene richer: Corrie fights in the siege, Calloway stands down, Hollis carries the right shield.
- **Some stories end with an ember** for the finale (Chapter 9). These are marked 🜂.
- **The three side quests already built** (`sq_moon`, `sq_ore`, `sq_turnip` in `src/data/story.js`) become the first step of Lio's, Garrick's and Tobin's threads, and *Seeds of Hope* also opens "The Whitlock Farm". Since 2026-12-18 none of them is a fetch errand: Lio is walked into the wood at dusk and guarded while she picks, Garrick's ore ends in a turn at his bellows, and Tobin's turnips end in a supper he comes to (`src/systems/errands.js`). Their voiced offers and thanks are unchanged.

| Kind | What it is | How many |
|---|---|---|
| **Town stories** | Several people. The town changes. | 8 |
| **Personal stories** | One person's life, over months | 21 |
| **Hunts** | Collections with a story inside | 6 |
| **Weekly life** | Things that happen every week, forever | 6 |

---

# Town stories

### The Board ⟶ 🜂
**Pell · Opens Ch 1 · Runs the whole game**

The festival board in the plaza lists nine festivals. Eight of them are crossed out, and every few weeks someone writes them back in. That someone is Pell.

1. **Who's writing on the board?** Catch Pell at it before dawn. They ask you not to tell.
2. **The plan.** Pell shows you what each festival needed in the old days, from Marten's memory and Tobin's stories. Each festival has a **list**: people who have to be there, things to make, and one small job only you can do.
3. **Each festival restored** runs on its date that year and every year after. Restoring one adds a permanent ember.

| Festival | Date | Restored by | Needs |
|---|---|---|---|
| **Seedfair** | Spring 10 | Ch 2 or later, through this story (the main story does not hold it) | Tobin's seed stall, Nell's bread, 5 townsfolk, one flower bed planted on the Festival Grounds |
| **Kindling** | Spring 27 | Ch 3 (main story) | — |
| **Highfire** | Summer 13 | Ch 10 (main story) | — |
| **Players' Night** | Summer 28 | Ch 4 | The Players found and welcomed, Prue's costumes, the Leisure District cleared |
| **Harvest Weigh** | Autumn 8 | Ch 5 | Ten crops of different kinds, Tobin's scales repaired by Garrick, Nell and Rusk both entering |
| **Lanternfall** | Autumn 26 | Ch 6 (main story) | — |
| **Frost Market** | Winter 9 | Ch 7 | Ten stalls (Jory finds the traders), the bathhouse heated, the Soakers' plunge |
| **Hearthnight** | Winter 29 | Ch 7 (main story) | — |
| **Quiet Day** | Winter 30 | Year 1 end | Nothing. The town sleeps in. Restored by doing nothing at all. |

4. **Ending.** The day nothing on the board is crossed out, Pell stops climbing the ladder. They draw the board instead, and the drawing goes in the Hearthroll.

**Reward:** an ember for each festival. The board becomes a calendar that shows birthdays too.

---

### The Whitlock Farm 🜂
**Abe, Sunny, Tilly and Kit Whitlock, with Tobin, Mira and Hollis · Opens Ch 2, after *Seeds of Hope* · Ends Winter Y1**

An F-rank family on a field of rocks: what your life would be without the Hearthmark.

1. **The cow.** Bess is sick. Lio says it's the cold spots. Goldie says it's the feed. They're both right, and you need both of them.
2. **The rocks.** You and Hollis clear the north field. Hollis refuses payment, and Sunny pays him in socks.
3. **The seed.** Abe shows you Tobin's credit book. Tobin has never once written the Whitlocks' debt down. When Abe confronts him, Tobin claims he's going senile.
4. **The inspector.** In Ch 2 Lisle's clerk re-assesses resettled farms and finds that Mira's report gave the Whitlocks better land than F-ranks qualify for. Either you prove the farm is producing (bring the clerk a full harvest), or Mira takes the reprimand. Whichever way it goes, she's glad you tried.
5. **Tilly's assay.** Tilly is nine and wants to be an assessor. Mira lets her shadow the desk on a Star-day. Tilly assesses you, and her verdict is *nice*.
6. **The Harvest Weigh.** The Whitlocks enter their first crop. They don't win. Tobin gives them his own prize ribbon.
7. **Winter.** The farm makes it through. Abe asks Tobin to stop pretending, and Tobin writes the debt down at last, then stamps it *paid*.

**Ending:** they stay. In Year 2, two more F-rank families take the plots next door, because the Whitlocks wrote home. Tobin's valley of farms has begun.
**Reward:** an ember from their hearth (🜂), and the Whitlocks start selling eggs and wool.

---

### Rusk and Nell
**Rusk, Nell, the Soakers and Wren · Opens Ch 1 · Ends Summer Y2**

Everybody knows. Nobody's said it.

1. **The bet.** The Soakers' book has had "When will Rusk ask?" open for four years. You can place a bet.
2. **The free rumour.** Rusk gives you a rumour of the day, the same as always. On Nell's birthday (Spring 2) it's "The baker is forty today, and doesn't look it." He has never once given a rumour about a person.
3. **Rusk asks you for help.** In Arc II he admits it, badly. He wants to propose with a pie, because Nell would respect a pie. He can't bake. You teach him, or you bake it and let him enter it in his name.
4. **The Harvest Weigh, Autumn 8.** Rusk enters the pie in *Nell's* name. It's terrible. Nell reads the label, sees what he's done, and says yes in front of the whole Weigh.
5. **The wedding, Frost Market, Winter 9.** Prue makes the dress and Agathe the cake. Nell refuses to let anyone else bake. Calder plays, and Tobin gives the toast. The Soakers lose the bet.
6. **The baby, Summer Y2.** They ask you to name her. Whatever you choose goes into the Hearthroll.

**Ending:** Nell's window has two names on it.
**Reward:** free bread for life, and an ember from the bakery oven (🜂).

---

### Room 7
**Mother Agathe · Opens Ch 2 (ask about the locked room) · Ends in the Reclamation**

Agathe's inn has nine rooms, and she has never let Room 7.

1. **The locked room.** Percy wants it ("better light"). Agathe says no in a voice nobody has heard her use.
2. **Ned.** At 3 friendship, over tea, she tells you about her husband Ned, a night watchman. He walked the Whisperwood road on the night of the Sundering to look for travellers caught in the storm, and never came back. She still airs the room every Hearth-day.
3. **The watchman's lamp.** In Arc II a Whisperwood gate drops an old watchman's lamp. Linnet confirms the maker's mark, and Agathe hangs it in the inn window.
4. **The trees know his name.** After Ch 6, Lio notices the Whisperwood whispering a name at the north edge. It's *Ned*.
5. **The Reclamation.** On a Hearthnight, with the Hearthroll read, Ned walks out of the Whisperwood ten years late for supper. He wants to know why everyone is crying, and whether there's stew.

**Ending:** Room 7 is let for the first time, to Ned, who insists on paying.
**Reward:** an ember from Agathe's kitchen fire (🜂, from Ch 6). And *Ned's Lantern Stew*, a recipe.

---

### Jory's Cart ⟶
**Jory, Goldie and Sergeant Hale · Opens Ch 1 · Ends Ch 5**

Jory restocks every Sun-day. Some weeks he restocks with people.

1. **The cart's too heavy.** You notice. Jory notices you noticing.
2. **The false bottom.** A Southreach family (the Pennocks: a mother, two kids and a goat) are hiding in it. Jory asks you to walk them to Goldie's shelter at night.
3. **Hale.** The sergeant suspects. He asks you to keep an eye on Jory. You choose who to help.
4. **Bryn's letters.** The false bottom carries letters too. Jory and Bryn have written for ten years without meeting since the road was barred.
5. **Ch 5.** The south road opens. A week later Bryn walks up it with a cart of her own.

**The choice in step 3:**
- **Cover for Jory.** Hale "never finds" the false bottom. In Ch 7 he tells Jory he always knew, and they shake hands.
- **Tell Hale.** Jory spends a week in the lock-up. Hale is promoted and miserable. The Pennocks are sent back south. Jory forgives you in Ch 5, once Bryn arrives, but the cart is never the same.

**Ending:** Jory and Bryn run the cart together, and it carries goods both ways on the open road.
⟶ **Main story:** if you covered for Jory, his smuggling route gets the Ashdown Papers out to the south in Ch 7, a week faster than the mail wagon.

---

### The Players' Season
**Rosalind Fairweather, Ferris, Dot and Dash, Old Jem, Pell, Thessaly · Opens Summer 25 Y1 · Returns every summer**

1. **The moustache.** Ferris wants to know who drew a moustache on his playbill. Pell confesses, then apologises. Ferris signs the sketchbook, three years late.
2. **The missing page.** The script of *The Keeping of the Hollow* is missing its last page. It always has been. Rosalind says her teacher's teacher's copy was missing it too.
3. **An extra.** Dash breaks an ankle. You play the Seventh Keeper, who has no lines.
4. **Players' Night, Summer 28.** Thessaly goes white halfway through. The seven parts are the Seven, and the missing page is the end of Seren's story.
5. **Year 2.** The Players come back with a new play, *The Hearthbearer*, and want your help with the script. The player picks the scenes, and they perform it on Summer 28 with the town playing themselves.

**Ending:** the last page is found in Ch 9, in the Heart Vault. Rosalind performs the whole play for the first time in five hundred years.
**Reward:** the Players' Night festival (see The Board), and a costume set.

---

### The Academy Cup ⟶
**Commander Calloway, Percy, the cadets and Brisa's letters · Opens Ch 2 (the Academy) · Final in Autumn Y1**

1. **The ring.** Calloway's trials are the combat challenges already in the game. Clearing them earns her notice.
2. **Brisa's letters.** Every Ember-day Calloway reads letters from her daughter at the Spire and runs harder drills afterwards. At 3 friendship she tells you why: Brisa is fourteen and A-rank, and Calloway has seen what A-rank does to people.
3. **The Cup.** An Autumn tournament bracket, eight fighters. The cadets, Hale, Percy, and Corrie if he's home.
4. **The final.** Against Percy. He fights better than he ever has and loses to you, and he's proud of it.
5. **After.** Calloway makes Percy an assistant instructor.

**Ending:** in Arc III, Calloway brings Brisa west to drink Lio's tea and train with people who can't hurt her.
⟶ **Main story:** with every trial cleared, the Cup won and Calloway shown the Papers, she stands her cadets down in the siege and fights for the town.

---

### The Soakers' Book
**Sully, Tobin, Marten and Hollis · Opens Ch 1 · Never ends**

The bathhouse old men's chorus runs a betting book on everything that happens in town. The book is a running list of open questions, and each one resolves when the town's own stories do.

| Bet | Resolves | Odds the Soakers give |
|---|---|---|
| When will Rusk ask Nell? | Harvest Weigh, Y1 | "Never" is favourite |
| Will Garrick ever set foot in the tavern? | Ch 5 | 40 to 1 |
| Will Percy fall in the pond before Midsummer? | Summer 13, Y1 | Evens. (He will.) |
| Who's writing the poems to Odessa? | Ch 7 | Nobody's betting. Everyone knows. |
| Will the Whitlocks last the winter? | Winter, Y1 | Tobin bets yes, and won't hear otherwise |
| Will Soot ever let anyone pick her up? | Ch 8 | 100 to 1 |
| Will the fountain sing again? | Ch 10 | Only Marten bets yes. He's bet yes for eighty years. |

The player can bet coin. Winnings are small. The point is that the Soakers keep score of the town's life, and the player can ask any of them about any bet. Every Frost Market the Soakers do the cold plunge, and you can join them (a stamina challenge).

---

# Personal stories

### The Ember Knight's Name ⟶
**Hollis · Opens Ch 1 · Ends Ch 3**

The plaque on the knight's statue is blank. Hollis thinks it's a shame and doesn't know why it bothers him so much.

1. Hollis asks you to read the statue. Nothing's there.
2. **The Library rubbing.** An old rubbing of the plaque is kept between two pages of the founding records. Half the letters survive.
3. **Calder's song.** *The Knight Who Kept the Fire*. Calder knows the tune but not the second verse. Hollis does: his grandmother sang it.
4. **The relic.** An **Old Guard Sabre** from the gates, appraised. The maker's mark is the garrison forge (Garrick's forge), and the owner's mark is the knight's crest.
5. **Garrick recuts the plaque.** *Dame Elswyth Hollis, who kept the fire.*

**Ending:** Hollis finds out his own name is a corruption of hers: every first son named for a knight whose name the family forgot. He cries in the plaza and pretends it's the wind.
⟶ The **Heart of the Aegis** later fits his shield, and he holds the gate in the siege behind Elswyth's own.

*In the game (`sq_knight`, `WORLD_PLAN.md` §10, step 3): opens with Hollis's 7-heart event. The Deepwood's oldest tree gives the name between the rubbing and the song; Hollis sings the verse himself, as Calder was not drawn when it was built (he is since step 4e); the sabre comes from the next relic appraised, from the gates or the wood. It can end in Chapter 1; the Heart of the Aegis is not built.*

---

### The Book of Tremors and Corrie Comes Home ⟶
**Wren, Maddy and Corrie · Opens Ch 1 · Ends Ch 6**

1. **The anonymous notebook.** Mira mentions the tremor reports someone has been sending. You find out it's Wren.
2. **Wren wants to be a surveyor.** The Bureau won't take the Unmarked. You can take her readings to Mira, who starts signing them *W. Ashby, field observer* on her own authority.
3. **No letter.** Every Gale-day Wren waits for the wagon, and nothing comes from Corrie. Maddy has stopped asking.
4. **The Gilded Hall (Ch 4).** You find Corrie on Gaunt's door. Read him one of Wren's letters, or don't.
5. **Home.** He comes back cold and shaking, and flinches at Bureau badges. Maddy doesn't know what to say. She feeds him.
6. **The tea (Ch 6).** At Wren's table, with Maddy, Lio and you. Corrie remembers Wren's birthday, then their father's laugh.

**Ending:** Penhallow hires Wren in Ch 5, and Corrie takes guard shifts for Hale. The Ashbys eat together on Hearth-days.
⟶ If Corrie is home and has had the tea, he fights in the siege. Wren runs the siege messengers either way.

---

### The Fountain Songs
**Pell and Marten · Opens Ch 1 · Ends Ch 10**

Marten is eighty-eight, and he's the last person alive who remembers the fountain singing. He remembers it in verses, one at a time.

1. **Spring, Y1.** Pell asks you to help them get Marten talking. The first verse: about water and stone.
2. **Summer, Y1.** The second, about the bells. Pell learns it and is terrible.
3. **Autumn, Y1.** The third, about a fire in every window. Calder recognises the tune: it's *Count the Hearths*, Seren's song, the one nobody knows the words to.
4. **Winter, Y1.** The fourth, after the siege. Marten is very tired.
5. **Spring, Y2.** The fifth, at the Kindling. Pell sings it alone and nobody laughs.
6. **Summer, Y2.** The sixth and last, on Highfire. Pell sings at the well. **The fountain sings the seventh.**

**Ending:** whether Marten lives to hear it, or hears it and goes that night, is an open decision (`README.md`). Either way, Pell is the one who knows all the words now.
**Reward:** the fountain's song becomes the town's music, and *Count the Hearths* goes into the Seven Songs.

---

### Thessaly's Lessons
**Thessaly · Opens Ch 2 · One lesson per seal kept**

Thessaly teaches the **Hearth Arts**, one at a time, each after a seal is kept. The Arts already in the game (Hearth Ward from your hearth's first fire, Cyclone by level, and the Callings' Arts by Calling rank, `HERO_PLAN.md`) stay as they are; her lessons add to them. Each lesson is a short trial in or around the tower, and she's rude throughout.

| Art | When | Trial | What it does |
|---|---|---|---|
| **Ward** | Ch 2 *(built 2026-12-20, told in words: bring a companion to her after the chapter ends)* | Hold a ward around her teapot while she throws books at it | Widens the **Hearth Ward** you already have to cover others. In the siege, it's as wide as the town. |
| **Kindle** | After Ch 3 | Relight a cold hearth without fire | Heals places: clears cold spots, revives dead crops. (The name now clashes with the hero's Kindle meter, `HERO_PLAN.md` §4; to be renamed.) |
| **Dawnstrike** | After Ch 5 | Cut a candle flame without touching the wick | A light-based strike, strong against Grey creatures |
| **Rootbind** | After Ch 6 (Fens) | Hold a sapling still in a gale | Roots enemies, holds ground |
| **Lamplight** | After Ch 6 (Moonmere) | Find her in the dark tower without a lantern | Reveals hidden things, shows the way home |
| **Galestep** | After Ch 8 | Cross the tower roof without touching it | A wind dash |
| **Welcome** | Ch 9 | No trial. She doesn't know how to teach it. | Releases the Grey's hold on a person. Lets go. |

**Ending:** at the last lesson Thessaly admits she had nothing to teach you for Welcome. She cries for the first time since 1 A.S. and blames the tea.

---

### The Glazed Bowl
**Linnet · Opens Ch 3 (the Exchange) · Ends in the Reclamation**

1. **The ledger.** Every relic Linnet appraises goes in her ledger with where it came from. She's drawing a map.
2. **Three shards.** She shows you the three pieces of a Hearthday bowl she's carried for years. Her grandmother Hazel's village, **Brackenford**, was swallowed thirty years ago, when Hazel was ten.
3. **Shards.** Every **Glazed Shard** you appraise goes to her. Twelve make the bowl.
4. **Hazel's story.** At 5 hearts she tells you about the night Hazel's sisters (Moss and Fern, eight and twelve) went to fetch water and the village went grey around them.
5. **The bowl whole.** It hums. Linnet takes it to the forest edge and sets it down on the Brackenford road.

**Ending:** on Hearthnight of Year 2, Brackenford comes back. Moss and Fern, still eight and twelve, ask where Hazel is. Linnet has to tell them she grew up, had a family and died, and that Linnet is her granddaughter.
**Reward:** Brackenford, a new village to trade with.

---

### Tess's Letters ⟶
**Garrick and Goldie · Opens Ch 5 · Ends Ch 5**

1. **The letters.** At the Kestrel Four's last camp you find letters Tess wrote to Goldie and never sent, tied up with a bootlace.
2. **Garrick asks you to deliver them.** You tell him it has to be him. It takes him a week to work up to it, and he asks you to stand outside.
3. **The truth.** Garrick tells Goldie that Tess didn't desert. She went back into the rift for stragglers because he asked her to.
4. **Grief.** Goldie shuts the shelter for three days. The animals are fed by half the town in shifts.
5. **Dinner.** At 7 hearts Goldie asks you to bring Garrick to dinner. It's awful and silent, and then it isn't.

**Ending:** Garrick spends Hearth-day mornings helping at the shelter, before the tavern. In Year 2 Lanternfall, Tess comes home and finds her little sister grown, and Garrick hiding in the back.

---

### Percy's Letter Home ⟶
**Percy · Opens Ch 2 · Ends Ch 8**

1. **Six drafts.** Every Gale-day Percy writes to his mother and rewrites it six times. You can read the drafts (7 hearts).
2. **The page.** In Ch 3, in the vault, Percy pockets a page of Gaunt's ledger without knowing why.
3. **The bought rank.** In Ch 4 he checks the page against the Records Hall. His mother bought his D-rank, and he helps you escape anyway.
4. **The order home.** Before the siege, Lady Constance writes ordering him back to the capital. He burns the letter in Garrick's forge.
5. **Disowned.** In Arc III House Lyle formally cuts him off. He writes his mother one more letter, one draft only, and sends it.

**Ending:** Percy runs the Academy with Garrick and teaches the F-ranks to light fires.
⟶ Percy fights for Emberhollow in the siege either way. With this story done, he holds the Gate Quarter with Hale.

---

### The Seven Songs
**Calder · Opens Ch 1 · Ends Ch 10**

Calder knows seven songs that are older than he thinks, and each hides a Keeper (`mysteries.md`). Bring him the verse he's missing for each one. The missing verse comes from somewhere in town: Hollis's grandmother, Lio's humming, Tobin's carol, Sable's gloves, a children's clapping game, Garrick's memory of the muster, Marten's fountain.

Each completed song plays as a Hearth Fragment and adds a song to the tavern's evening set.

**Ending:** at the Reclamation, Calder and Merriel perform all seven in one night, in order. The room knows every word.

---

### Merriel
**Calder · Opens Ch 4 · Ends Ch 9**

1. At 5 friendship Calder tells you about his wife, *Strand & Strand*, and the Quiet House.
2. Every summer he visits her in Lumenhall, and she doesn't know him. This year he's forgetting her voice too.
3. In Ch 4 you can visit the Quiet House with him. She hums one bar of their duet, then stops.
4. **Ch 9.** In the Quiet House, Lio's tea and their old duet. Merriel sings the harmony, then says his name.

**Ending:** they play the tavern together, and his songbook gets her half back.

---

### Biscuit's Field
**Calder, Tobin and Penhallow · Opens Ch 2 · Ends Harvest Weigh Y2**

1. Calder plays *Biscuit's Field*, the wheat-field song, and the whole tavern joins in on the last line. Nobody agrees on the words, because the song never had an ending.
2. Tobin remembers the real **Abner Pike**, a Southreach farmer he used to buy seed from. In K 572 a gate opened in Abner's wheat field and he walked in after his dog.
3. Once the south road opens (Ch 5), Penhallow finds the field on a struck-through map. Wheat still grows there, wild, in rings.
4. **Harvest Weigh, Y2.** You walk the field with the Hearthroll. Abner walks out of the wheat with Biscuit: "What year is it? Have you seen my— oh, there he is."

**Ending:** Calder writes the last verse. Abner turns out to be Owen Pike's great-uncle, so when the Kestrel Two come home, Owen gets family he never met.

---

### Nell's Recipe Book
**Nell · Opens Ch 5 (south road open) · Ongoing**

Nell's mother was a Southreach baker, and her recipe book was lost on the road north. Southreach traders bring back pieces: a recipe in a letter, a jar of spice, a grandmother who remembers. Each recipe recovered unlocks a dish for the player to cook and a new item in the bakery window. Ten recipes, the last of which is her mother's wedding loaf, which Nell bakes for her own wedding if it's found in time.

---

### Prue's Apprentice
**Prue · Opens Ch 3 (Prue comes home) · Ends in the Reclamation**

1. Prue's apprentice **Tam**, seventeen, chased a glove into the Whisperwood two years ago and didn't come back.
2. Prue keeps his chair at the cutting table and won't let anyone sit in it, Hollis included.
3. A Whisperwood gate drops a single fine leather glove, Prue's stitching.
4. Prue makes its pair.

**Ending:** in the Reclamation Tam walks out of the forest holding one glove, two years late for work. Prue gives him the other one and docks his pay.

---

### Corrie and Signe
**Corrie · Opens Arc III · Left open**

1. The C-rank Mark on Corrie's arm was cut from a Lumenhall girl named **Signe**, who sold it for her mother's medicine. Corrie knows her name from the paperwork.
2. Every Gale-day he writes to her and never posts it.
3. In Arc III, with Lumenhall in chaos, he asks you to help find her. She's alive and Unmarked, working in a laundry, and her mother lived.
4. They meet. She isn't angry. She wants to know whether it hurt.

**Ending:** deliberately open. Whether a grafted Mark can be given back is a question for a later arc (`expansion.md`).

---

### Otti's Sliver
**Otti · Opens Ch 4 · Ends Ch 9**

1. Otti cut the Assay Crystals and has heard them hum ever since.
2. At 5 hearts she shows you a sliver of the Heartstone she never handed in. It hums one name, and she can't make it out.
3. She builds Mira's new assay around the idea that the crystals are listening, not measuring.
4. **Ch 9.** In the Heart Vault the sliver finally says its name: *Seren*.

**Ending:** Otti re-cuts every Assay Crystal in the realm into Registry stones that read what you've built.

---

### Bastian's Ledger ⟶
**Bastian · Opens Ch 2 · Ends Ch 6**

1. Bastian sends you to Lio with patients the Bureau won't pay for. You notice.
2. He logs every Ascendant who passes through the Hospital. At 3 friendship he shows you the pattern: the high ranks are getting quieter.
3. He asks what you'd do. Mira, Lio or keep it quiet?
4. **Ch 6.** He takes his records to Mira, is reprimanded by the Bureau, and quits.

**Ending:** he joins Lio's clinic, and the Hospital sign comes down.
⟶ His records are one of the five parts of the Ashdown Papers.

---

### Hale's Poems
**Sergeant Hale and Odessa · Opens Ch 2 · Ends Lanternfall Y2**

1. Odessa is getting anonymous poems. They're terrible. Pell is the go-between.
2. Hale asks you whether "moon" rhymes with "tune".
3. You can help him write (dialogue choices pick the lines), tell Odessa, or tell Hale to stop.
4. Odessa knew from the first one. She's been waiting to see if he'd get better. He hasn't.

**Ending:** engaged at Lanternfall, Year 2. The proposal is a poem, and it's the worst one yet. She says yes.

---

### The Ash Quarter Letters
**Nib, Tansy and Pim · Opens Ch 4 · Ends in the Reclamation**

1. You see them again in the capital. They've kept your house standing.
2. After Ch 4 a letter comes every Gale-day, in Nib's writing with Pim's drawings. You can write back and send things: seeds, food, a toy Garrick makes.
3. In the siege they send a letter saying they're fine, which they aren't.
4. In the Reclamation they move west. Odessa's school fills, Pim adopts Soot's kitten (Soot has kittens in Year 2), and Nib decides to be a Registrar.

---

### Edmund's Letters
**Mira and Edmund · Opens Ch 2 · Ends Ch 7**

Mira writes to her father every Gale-day and posts one letter in three. After Ch 4 she posts every one. After Ch 7 Edmund comes west. You can read the letters at Mira's hearts 5 and 7.

---

### Calloway's Daughter
**Commander Calloway and Brisa · Opens Ch 2 · Ends Arc III**

Part of the Academy Cup thread. Brisa's letters get shorter over Arc II. In Ch 7 one arrives that is only a list. Calloway doesn't run drills that day. In Arc III Brisa comes west, drinks the tea, and stays at the Academy, where nobody can make her be A-rank.

---

### Kellan's Name
**Brother Kell · Opens after Ch 3 · Ends Ch 6**

1. After the vault Kell is in the Hospital, and he doesn't remember anything.
2. Bastian asks you to visit. Kell has five grafted Marks, none of them his.
3. **The tea (Ch 6).** He remembers his name: Kellan. Then the docks. Then what he did for Gaunt.
4. He becomes a porter beside Hollis and apologises to everyone daily.

---

### The Cat Who Waited
**Soot · Opens Ch 1 · Ends Ch 8**

1. Soot sits on the sill of the cottage TO LET, every day, for ten years.
2. Tobin feeds her. She tolerates Tobin.
3. She hates Percy, and Percy tries daily.
4. On certain days she follows you home and sits on your roof. If you've chosen to lay Bram's core in your hearth, she sleeps by your fire.
5. **Ch 8.** Sable rents the cottage. Soot walks in through the door the first night as if it's always been hers.

**Ending:** the Soakers' longest bet is paid out. In Year 2 there are kittens.

---

# Hunts

### The Painted Shell ⟶
**Thessaly, Linnet and you · Opens Ch 8 · Must end before Ch 10**

The way to the best ending.

1. **The Saltmarsh report (Ch 8).** Thessaly reads Vesper's next of kin in the Council archive: a wife, *Clare*, and a daughter, *Junie, aged seven*.
2. **The portrait.** If you looked closely at the portrait in Vesper's study in Ch 4, you remember a girl in it holding a painted shell. If you didn't, Thessaly goes back in Ch 9 and describes it.
3. **The coast gates.** Linnet's ledger shows that rift-scarred relics from the coastal gates match Saltmarsh. A new bounty opens.
4. **Appraise.** Rift-scarred relics from the coast gates. Linnet guarantees the shell appears within a few tries.
5. **The shell.** A cockle shell painted with a sun and a lopsided house, and on the inside, *for papa*.

**Ending:** carry it to the Sundermark.

---

### The Hearth Fragments
**Everyone · Opens Ch 1 · 49 pieces**

Seven per seal. See `mysteries.md`. Each full set plays its Keeper's story.

### The Relic Ledger
**Linnet · Opens Ch 3**

Every relic type appraised once goes in Linnet's ledger with its story (`mysteries.md`). A full ledger completes her map of the swallowed places, and Penhallow uses it to plan the Returns.

### Maud's Pennies
**Tobin · Opens Ch 1**

Seven rare Old Kingdom Coins from Maud the Kind's reign, with a hearth on the back. Tobin will trade anything for one. All seven and he tells you the story of Maud, the last Hearth-queen, and gives you Wenna Reed's Hearth-caller's bell.

### The Seven Idols
**Thessaly · Opens Ch 2**

Gilded Idols come in seven kinds, one for each Keeper of the Greying. Collectors think they're household gods. Set all seven on the Sanctuary altar, and each Keeper gives a small blessing (`BLESSINGS` in `stats.js`).

### The Struck-through Villages
**Penhallow and Wren · Opens Ch 5**

Penhallow's master map has forty villages struck through. Each Return, side story and relic match restores one name. The map hangs in the Expedition HQ and fills in over the whole game.

---

# Weekly life

These never end. They are the easiest content to add more of.

- **Gale-day post.** Letters arrive for you and for the town: Nib's letters, Brisa's, Edmund's, Bryn's, and eventually Corrie's. Mail days are when news from the main story reaches town.
- **Star-day stories on Tobin's porch.** One story a week after dark. Folk tales, Reed family history, Bram stories, Keeper legends, ghost stories. Some hide Hearth Fragments. There should be at least 30, and they repeat only once he's told them all.
- **Moon-day book club.** Mira, Linnet and Odessa. Two books a year. You can join. The books are in-world texts (*A History of the Gilded Kings*, abridged; a romance called *The Lighthouse Keeper's Second Wife*, which all three pretend not to enjoy).
- **Hearth-day.** Chess with Tobin. Agathe's tea with Lio. Goldie's dog walk. Nell's pies. Calder busking for children. Garrick fishing, then the tavern.
- **Sun-day market.** Jory's cart, Tobin's stall, Goldie's adoptions. Rumours change weekly.
- **Birthdays.** Everyone has one (`townsfolk.md`). A gift on the day counts triple. Some birthdays are small scenes: Nell bakes her own cake, Percy's party is empty until Agathe intervenes, and Sable's real birthday (Winter 3) only exists after Ch 8.

---

## When each story runs

| Story | Arc I | Arc II | Arc III | Reclamation |
|---|---|---|---|---|
| The Board | ● | ● | ● | |
| The Whitlock Farm | ● | ● | | (new farms) |
| Rusk and Nell | ● | ● | ● | |
| Room 7 | ● | ● | | ● |
| Jory's Cart | ● | ● | | |
| The Players' Season | | ● | ● | ● |
| The Academy Cup | ● | ● | ● | |
| The Soakers' Book | ● | ● | ● | ● |
| The Ember Knight's Name | ● | | | |
| Book of Tremors / Corrie | ● | ● | | |
| The Fountain Songs | ● | ● | ● | |
| Thessaly's Lessons | ● | ● | ● | |
| The Glazed Bowl | ● | ● | ● | ● |
| Tess's Letters | | ● | | ● |
| Percy's Letter Home | ● | ● | ● | |
| The Seven Songs | ● | ● | ● | |
| Merriel | | ● | ● | |
| Biscuit's Field | ● | ● | | ● |
| Nell's Recipe Book | | ● | ● | ● |
| Prue's Apprentice | ● | ● | | ● |
| Corrie and Signe | | | ● | (open) |
| Otti's Sliver | | ● | ● | |
| Bastian's Ledger | ● | ● | | |
| Hale's Poems | ● | ● | ● | ● |
| The Ash Quarter Letters | | ● | ● | ● |
| Edmund's Letters | ● | ● | | |
| Calloway's Daughter | ● | ● | ● | |
| Kellan's Name | ● | ● | | |
| The Cat Who Waited | ● | ● | ● | |
| The Painted Shell | | | ● | |

---

## Embers

The finale (Ch 9) needs **seven embers**. They come from:

| Source | Embers |
|---|---|
| Each of the main five at 5+ hearts | up to 5 |
| Each bondable townsperson at 5+ hearts | up to 10 |
| Each festival restored (The Board) | up to 9 |
| Your house at its highest level | 1 |
| Side stories marked 🜂 (the Whitlocks, Rusk and Nell, Agathe) | 3 |

Seven is easy for a player who has lived in the town and hard for one who has only followed the main story. That's deliberate. More than seven doesn't change the ending, but it changes how it looks: **every ember appears at the Sky Scar as the person who gave it**, standing behind you. A player with every ember fights Vesper in front of the whole town.
