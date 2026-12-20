# Townsfolk: Everyone Else in Emberhollow

The town should feel like it would carry on without you. Everyone here has a job, a week, people they love and people they avoid, something they're hiding and a story that moves whether or not the player is watching. Their stories run alongside the main arcs; `side_stories.md` has the ones that tie several of them together.

**Two tiers.**
- **Bondable** (10 here, plus the main five in `characters.md`): hearts to 10, heart events at 3, 5, 7 and 10, gift tastes, an ember for the finale.
- **Townsfolk** (everyone else): friendship without hearts, a personal story, a weekly routine, and a part in the town's life events. Some can give an ember through their story instead.

**The Hearthbond at 10 hearts** is romantic or sworn kin, the player's choice, except where marked **kin only**. Anyone under eighteen, anyone married and anyone in a relationship the story gives them is kin only.

**In the game** (`src/data/talk/_events.js`, 2026-12-16): Wren, Hollis, Pell, Percy and Thessaly are bondable. Built: Wren 3 and 5 (before Ch 4), Hollis 3, 5 and 7, Pell 3, 5 and 7, Percy 3, 5 (before Ch 4) and 7. Locked until their chapter: Wren 7 and her "after" 5, Percy's "after" 5, all of Thessaly's (Ch 4), and every 10-heart Hearthbond. Since then (steps 4e to 4g, 2026-12-17) Linnet, Goldie, Calder, Odessa, Nell, Maddy and Calloway are bondable too; the women among them are on the romance road, their 10-heart vow written (`src/data/talk/hearts/`), and Calder's heart events are all locked. Rusk, Agathe, Bastian, Jory, Marten, Sully, Hale and the Whitlocks are in town as villagers, with talk and no hearts.

**Art.** Wren, Hollis, Pell, Percy, Thessaly and Calloway are drawn, and since step 4e (2026-12-17) the seventeen townsfolk who arrive at the start (✓ below). Everyone else here needs a sheet and a portrait, in the cast's style with the cast's animations (decided 2026-12-15). The arrival column below suggests an order.

---

## Who lives here

| Name | Age | What they do | Bondable | Arrives | Art |
|---|---|---|---|---|---|
| **Wren Ashby** | 17 | Bakery, and the town's ears | Kin only | Start | ✓ |
| **Hollis Brand** | 50 | Porter, F-rank, shield | Yes | Start | ✓ |
| **Pell Crane** | 16 | Dreamer, keeper of the festival board | Kin only | Start | ✓ |
| **Percy Lyle** | 19 | D-rank "partner" | Yes | Ch 2 | ✓ |
| **Thessaly Wynd** | 72 | The Enchanter | Kin only | Ch 2 | ✓ |
| **Linnet Grey** | 34 | Appraiser, later runs the Exchange | Yes | Start | ✓ |
| **Goldie Moray** | 29 | Animal Shelter | Yes | Start | ✓ |
| **Calder Strand** | 50 | Bard | Kin only | Start | ✓ |
| **Otti Brack** | 38 | Lapidary, the Jeweller | Yes | Ch 4 | new |
| **Corrie Ashby** | 21 | Wren's brother | Yes | Ch 4–6 | new |
| Nell Wicker | 40 | Baker | — | Start | ✓ |
| Rusk Marlow | 45 | Barkeep | — | Start | ✓ |
| Mother Agathe Penny | 63 | Innkeeper | — | Start | ✓ |
| Maddy Ashby | 42 | Cook at the inn; Wren's mother | — | Start | ✓ |
| Bastian Moss | 35 | Healer, Ascendant Hospital | — | Start | ✓ |
| Jory Tallow | 28 | Pedlar | — | Start | ✓ |
| Prue Haskett | 54 | Tailor | — | Ch 3 | new |
| Marten Crane | 88 | Pell's grandfather | — | Start | ✓ |
| Sully Brook | 68 | Bathhouse keeper | — | Start | ✓ |
| Commander Ysra Calloway | 44 | Combat Academy | — | Ch 2 | ✓ |
| Sergeant Brannock Hale | 31 | Captain of the gate wardens | — | Start | ✓ |
| Odessa Finch | 27 | Schoolteacher | — | Start | ✓ |
| The Whitlocks (Abe, Sunny, Tilly, Kit) | 34, 32, 9, 6 | F-rank homesteaders | — | Start | ✓ |
| Edmund Ashdown | 55 | Archivist; Mira's father | — | Ch 4; moves west after Ch 7 | new |
| Surveyor Aldo Penhallow | 41 | Expedition HQ | — | Ch 5 | new |
| The Lantern Players | — | Theatre troupe | — | Every Summer 25 | new |
| Nib, Tansy, Pim | 12, 10, 7 | Ash Quarter kids | — | Ch 4; move west in the Reclamation | new |
| Kellan ("Brother Kell") | 39 | Former Compact enforcer | — | After Ch 3 | reuse boss art |
| Soot | old | Bram's cat | — | Start | new |

More people move in through recruitment: Hob Marrow, Marigold Vance, Bryn Carrow, the strays from the gates, and whoever stays after each Return. They're in `recruitment.md`.

---

# Bondable townsfolk

### Wren Ashby — the town's ears
**17 · Birthday Spring 6 · Bakery mornings · Kin only**

**What everyone sees.** Quick, cheerful and always first with the news. "Did you hear? ...You didn't hear. Okay, sit down."

**The past.** The Ashbys were Kestrel Ford refugees on the last cart out. Wren was seven and asleep, and doesn't know Garrick is why they made it. Her father **Joss** died of fever that first winter. Her mother **Maddy** cooks at the inn. Her brother **Corrie** left for the capital at eighteen to earn money for them, came back on paper as C-rank and stopped visiting.

**What she's hiding.** A notebook, the **Book of Tremors**: the time and strength of every tremor since last winter, which she posts to the Bureau without a name. Mira has been relying on it for months without knowing who writes it. Wren wants to be a surveyor, and the Bureau doesn't take the Unmarked.

**Her week.** The bakery with Nell from six to eleven. The north end of the plaza in the afternoons. **Sun-day** at Jory's cart trading gossip. **Gale-day** waiting for the mail wagon and a letter from Corrie that doesn't come. **Moon-day** nights lighting window lanterns with Pell. **Hearth-day** supper at the inn with her mother.

**Her people.** Pell (best friend). Jory (gossip partner). Nell (employer and honorary aunt). Her mother. Mira, who doesn't know she's reading Wren's notebook. Corrie.

**Her story.**
- **Arc I.** Wagons at night last winter: her gossip cracks the Kindlestone mystery.
- **Arc II.** You find Corrie in the capital. When the tea brings him back, it's at Wren's table. Penhallow hires her as his assistant. In the siege she runs the messengers.
- **Arc III.** She maps the Swell. In the Reclamation she goes out with the Expedition to every Return.

**Heart events.** **3:** the Book of Tremors. **5:** she asks you to look for Corrie (before Ch 4), or reads you his first letter home in three years (after). **7:** she learns Garrick saved her family, and makes him a cake, which he can't cope with. **10 (kin):** she declares you an honorary Ashby, which comes with chores.

**Gifts.** Loves Honey Cake, Berry Jam and Old Kingdom Coins (she collects them). Likes bread, cider and berries. Dislikes Mote Gel, Rift Fangs and Iron Ore.

---

### Hollis Brand — porter, F-rank, carries a shield
**50 · Birthday Summer 4 · Bondable**

**What everyone sees.** Big and jolly, and carries a sword the Bureau says F-ranks shouldn't. "Lovely day for not being eaten."

**The past.** A militiaman at Kestrel Ford who Awakened, weakly, inside the rift. Garrick carried him out on his back. He came west with the refugees and has been the town porter ever since. He was engaged once, to a Kestrel Ford girl named **Ana**, who went to the coast and married a fisherman, and he isn't bitter. Every first son in his family is named Hollis, and nobody remembers why. His shield is an old family piece with its boss missing.

**What he's hiding.** He froze in the rift. He carries the sword because he swore he never would again, and he still won't walk under the Whisperwood trees after dark.

**His week.** Bureau porter from eight to twelve, then the west end of the plaza fixing anything anyone brings him. **Root-day** with the Soakers at the bathhouse. **Hearth-day** at the corner table of the tavern facing the door, and from Chapter 5, with Garrick.

**His people.** Garrick (who saved his life and won't be thanked). The Soakers: Tobin, Marten and Sully. **Kit Whitlock**, his shadow. **Prue**, an old friend he flirts with badly. Kellan, after Arc I.

**His story.**
- **Arc I, "The Ember Knight's Name."** The tradition goes back to **Hollin**, founder of Emberhollow and brother of the Ember Knight. A Library rubbing, Calder's song and a relic from the gates restore the name on the plaque, and he cries in public.
- **Arc II.** He goes back to the ford with Garrick and walks into the rift on his own two feet. The **Heart of the Aegis** fits his shield, which turns out to be Elswyth's. He holds the gate in the siege.
- **Arc III.** He trains Kit. In the Reclamation, when Old Ember returns, he meets his ancestors' village and a girl in it named Elswyth: the name is common there.

**Heart events.** **3:** the shield with the missing boss. **5:** the night he froze. **7:** he asks you to help him find out why every son is called Hollis. **10:** "Hollis line takes in strays. Always has."

**Gifts.** Loves Hearth Pie, Spiced Cider and Grilled Fish. Likes bread, Fieldstone, Timber and eggs. Dislikes Moonpetals ("smells like the rift") and Rift Fangs.

---

### Pell Crane — dreamer, keeper of the board
**16 · Birthday Autumn 17 · Unmarked · They · Kin only**

**What everyone sees.** A daydreamer by the fountain who wishes they'd Awakened. "Then again, maybe not. Then again—"

**The past.** Born in Emberhollow. When Pell was ten their parents went to the coast for work. Pell refused to go: "somebody has to look after Grandpa". **Pell is the one who keeps writing the crossed-out fairs back onto the board**, and drew the moustache on the playbill after the lead actor wouldn't sign their sketchbook.

**What they're hiding.** A sketchbook with everyone in town in it, including a drawing of the knight on the plaque, made from Marten's memory of what the plaque used to say.

**Their week.** By the fountain all day. **Moon-day** nights lighting lanterns with Wren. **Star-day** on Tobin's porch for stories. **Hearth-day** cooking for Marten, badly. Babysits Kit whenever Sunny asks.

**Their people.** Marten. Wren. Tobin, who takes them as apprentice later. Calder, who's teaching them songs. Kit.

**Their story.** "The Board" (every festival brought back) and "The Fountain Songs" (a verse from Marten each season) run through all three arcs. In the siege, Pell's lanterns are the signals. On Highfire, Pell sings at the well and the fountain answers. In the Reclamation they become Tobin's apprentice Hearth-caller, and forty years later they are the Hearth-caller. Pell never Awakens, and that's the point.

**Heart events.** **3:** the sketchbook; they've drawn you. **5:** why they rewrite the fairs: "so somebody remembers what day it is." (As built, it waits until the Festival Grounds sink in Chapter 2.) **7:** Marten's first verse, sung for you. **10 (kin):** they draw you in the margin of the Hearthroll, the first picture it has ever had.

**Gifts.** Love Berry Jam, Moonpetals and Glazed Shards (the patterns). Like flowers, Honey Cake and cider. Dislike Iron Ore and Chaos Shards.

---

### Percy Lyle — D-rank, your "partner"
**19 · Birthday Summer 25 (insists on a party) · House Lyle · Bondable · Arrives Ch 2**

**What everyone sees.** Polished boots, the Ascendant Code quoted from memory, and no idea how to light a fire. "As a D-rank Ascendant of House Lyle, I am obliged to— is that a goose? Why is it looking at me?"

**The past.** Second son of **House Lyle**. His mother, **Lady Constance**, is A-rank, and his older brother **Aurelian** is A-rank and golden. Percy Awakened E. His mother quietly bought him D through the Compact and never told him. His whole life he's been told he's a disappointment with a good name.

**What he's hiding.** He can't swim and is afraid of horses. Every Gale-day he writes his mother a letter and rewrites it six times. He idolises Sable to a degree that embarrasses everyone, Sable most.

**His week.** **Ember-day** drills at the Academy. Lodges at the inn, where **Soot** hates him; he tries to make friends with her every day. **Gale-day** letters. **Hearth-day** he "inspects" the town. **Star-day** he turns up at the Bureau hoping for a promotion.

**His people.** Calloway (his teacher). Sable (his idol). Garrick (keeps fixing his sword). Agathe (feeds him). Kit Whitlock (his only fan). Soot (his enemy). Tobin (an eternal war about turnips).

**His story.**
- **Arc I.** Sent to watch you; comedy and disaster. In the vault he pockets one page of Gaunt's ledger without knowing why.
- **Arc II.** In the capital he finds his own name on it: a bought rank. He helps you escape anyway. At Kestrel Ford he's useful for the first time in his life. He loses to you in the final of the Academy Cup. When his mother's letter ordering him home arrives before the siege, he burns it and stays.
- **Arc III.** House Lyle disowns him ("Percy's Letter Home"). In the Reclamation he runs the Academy with Garrick.

**Heart events.** **3:** the broken sword and a lecture on honour. **5:** a nightmare about the Assay (before Ch 4), or the bought rank (after). **7:** all six drafts of a letter home. **10:** "Mother can keep the name. I'd rather have the town."

**Gifts.** Loves Honey Cake, Grilled Fish and the Duellist's Edge. Likes bread and cider. Dislikes Turnips (refuses peasant food, loudly) and Mote Gel.

---

### Thessaly Wynd — the Enchanter
**72 · Birthday Winter 12 (refuses to acknowledge it) · Kin only · Comes out in Ch 2**

**What everyone sees.** A sharp-tongued recluse who throws things at visitors. "I am not a mentor. I am a very old woman who is tired of watching fools hit rifts with swords."

**The past.** A Lumen College scholar and Isolde Ashdown's best friend. She **built the lens that focused the Working** before she understood what it was for. For twenty years before the Sundering she came out to Emberhollow most summers to argue about Keepers on Bram's porch, which is why it was the place she ran to. She dragged half of Isolde's journal out of the burning vault and fled west in 1 A.S.; Bram had been gone a year by then, and she told herself he had gone east. She chalked a ward on the empty Enchanter's Tower that hides her from the Council's crystals, and for ten years nobody in town knew the tower was lived in. *(Settled 2026-12-20: the game's lines had twenty years, forty, and none.)* For ten years she asked Edmund Ashdown to watch for an unreadable Mark.

**What she's hiding.** She believes she killed Isolde. She keeps a list of every Awakened she has been able to learn of who has hollowed since 0 A.S. It's her penance.

**Her week.** The tower. **Moon-day** nights on the roof watching the Scar. **Hearth-day** in the Arcane Library arguing with the books. **Star-day** at the Sanctuary altar, alone.

**Her people.** Mira (Isolde's daughter; at first she can't look at her). Tobin (she argued with Bram and now argues with Tobin). Calder (they trade songs for lore). Otti (shared guilt). You (her student).

**Her story.** "Thessaly's Lessons" (`side_stories.md`) teaches Hearth Arts one at a time. In Arc I she says "empty grate". In Arc II she realises the play is history. In Arc III she reads Vesper's archive and tells you about the daughter, and in Chapter 9 she stands in his study looking at the portrait. In the Reclamation she writes the true history.

**Heart events.** **3:** her list of the hollowed. **5:** she tells Mira about Isolde (if Mira's bond is 5+), otherwise you. **7:** she confesses about the lens. **10 (kin):** her ward chalk: "You'll need to keep people out one day. Mostly you'll need to let them in."

**Gifts.** Loves Mendleaf Tea, Gilded Idols and the Seer's Band. Likes honey, cider and Moonpetals. Dislikes Chaos Shards ("I know what they're made of") and Turnips.

---

### Linnet Grey — appraiser
**34 · Birthday Summer 9 · Bondable · Runs the Exchange after Ch 3**

**What everyone sees.** Precise and dry, gloves and a magnifying glass on a chain. Charges fair. "Everything has a story. Most of them are 'somebody dropped this.' Occasionally it's 'somebody was swallowed by the sky.'"

**The past.** Her grandmother **Hazel** was the only person to escape the swallowing of **Brackenford**, at ten years old. Linnet grew up on Hazel's stories, trained as an appraiser in Lumenhall, and came west when the Gate Chamber opened. Officially she's here to examine relics. Really she's looking for Brackenford. Her ledger of relic stories is slowly becoming a map of swallowed places.

**What she's hiding.** She already has three shards of a Brackenford bowl. She also stamped the Compact's survey permit last winter, and when she realises what it was for, she's mortified.

**Her week.** The Appraisal Office from nine to five. **Moon-day** book club with Mira and Odessa. **Sun-day** buying "junk" at the market in case. **Star-day** in the Library.

**Her people.** Mira and Odessa (book club). Penhallow (a fellow map obsessive). Gaunt, whom she will one day tell no.

**Her story.** In Arc I the permit is her clue, and the Exchange becomes hers. In Arc II "The Glazed Bowl" begins and she goes out with the Expedition. In Arc III she's the one who appraises the Painted Shell. In the Reclamation, Brackenford comes back, and with it Hazel's sisters, still eight and twelve.

**Heart events.** **3:** her ledger. **5:** Hazel's story. **7:** the Brackenford shards. **10:** she appraises you: "Provenance unknown. Condition excellent. Not for sale."

**Gifts.** Loves Glazed Shards, Old Kingdom Coins and Mendleaf Tea. Likes Corroded Trinkets, Gilded Idols and Berry Jam. Dislikes Mote Gel and raw minnows.

---

### Goldie Moray — Animal Shelter
**29 · Birthday Summer 2 · Bondable**

**What everyone sees.** Loud, laughing and covered in fur, with a dozen animals behind her. "Every animal here was left behind by somebody in a hurry. I'm not in a hurry."

**The past.** Kestrel Ford, and the little sister of **Tess Moray**, one of the Kestrel Four. The Bureau told her Tess deserted. She has never believed it. She came west with the refugees and opened the shelter for the animals left behind in evacuations.

**What she's hiding.** She knows Jory smuggles people and pets through the barred south road, and she helps him. Every year she writes to the Bureau asking for Tess's file, and every year she's refused.

**Her week.** The shelter all day. **Sun-day** an adoption stall at the market. **Root-day** at Lio's clinic with her patients. **Hearth-day** she walks every dog in the shelter through the plaza at once, which is chaos.

**Her people.** Jory (partner in crime). Lio (vet help). **Garrick**, who avoids her; she thinks he's just rude. Kit (desperate for a dog). **Soot**, who refuses to be adopted.

**Her story.** The shelter is where the player adopts a pet. In Arc II, Garrick delivers Tess's letters himself, and there's grief and then forgiveness. In the siege her dogs carry messages. In the Reclamation, Tess comes home.

**Heart events.** **3:** why she started the shelter. **5:** Tess. **7 (after Ch 5):** she asks you to bring Garrick to dinner. **10:** a dog of your own, named by her, to be renamed by you.

**Gifts.** Loves Grilled Fish, eggs and berries. Likes minnows, bread and turnips. Dislikes Rift Fangs ("that was somebody's dog") and Mote Gel.

---

### Calder Strand — the bard
**50 · Birthday Autumn 11 · Married · Kin only**

**What everyone sees.** Gentle and grey-bearded, playing the tavern every evening. He knows every song. "Every song is somebody refusing to forget something. Most of them are refusing to forget a girl."

**The past.** He and his wife **Merriel** were a travelling duo, *Strand & Strand*. Merriel Awakened A-rank at the Sundering and joined the Spire for the stipend, because they were poor. By 6 A.S. she had hollowed and didn't know him, and the Bureau put her in the Quiet House. He sings the old songs to remember for both of them. He came to Emberhollow because *The Knight Who Kept the Fire* mentions it.

**What he's hiding.** He visits the Quiet House every summer and she never knows him. Lately he's started forgetting her voice too. That isn't hollowing, only time, and it frightens him more.

**His week.** The tavern from six in the evening to three in the morning. Afternoons copying songbooks in the Library. **Moon-day** the old songs. **Hearth-day** busking in the plaza for children.

**His people.** Rusk (friend and employer). Pell (student). Thessaly (they trade). Rosalind and the Players (old friends from the road).

**His story.** "The Seven Songs" and "Biscuit's Field" (Abner Pike was a neighbour of his grandmother's). In Arc III, at the Quiet House, Lio's tea and their old duet bring Merriel back. In the Reclamation they play the tavern together.

**Heart events.** **3:** a song for you. **5:** Merriel. **7:** he asks you to come to the Quiet House when you can. **10 (kin):** a song about you, which the Players perform in the Reclamation.

**Gifts.** Loves Spiced Cider, honey and Mendleaf Tea ("for the voice"). Likes ale, bread and Berry Jam. Dislikes Iron Ore and Fieldstone ("I sing. I don't dig.").

---

### Otti Brack — the lapidary
**38 · Birthday Spring 23 · Bondable · Arrives Ch 4**

**What everyone sees.** Brusque, squinting, grey with crystal dust, talking to stones. "Rock's honest. It tells you exactly where it'll break. People could learn from that."

**The past.** A cutter at the Spire's Lapidary who in 1 A.S. **cut the Heartstone's shell into the Assay Crystals**. She has heard them humming ever since, and has slowly worked out that it's names. She was assigned to Emberhollow's Jeweller in 8 A.S. and refused to go. She arrives in Chapter 4 as a defector instead.

**What she's hiding.** A sliver of the Heartstone she was supposed to hand in. She listens to it at night. It hums one name she can't make out.

**Her week.** The Jeweller from ten to six. **Ember-day** at Garrick's forge, arguing. **Star-day** "checking the tuning" of the Bureau crystal, which Mira allows. **Hearth-day** asleep.

**Her people.** Garrick (rival, then friend). Mira (they build her column together). Thessaly (shared guilt). Gaunt (she despises him).

**Her story.** In Arc II she attunes crystals (a gear-socketing system) and in the siege tunes the town crystal into a shield. In Arc III she builds Mira's column, and in the Heart Vault her sliver finally says its name: *Seren*. In the Reclamation she re-cuts the Assay Crystals into Registry stones.

**Heart events.** **3:** the humming. **5:** the sliver. **7:** she cuts you a stone from it. **10:** "You don't hum. You *sing*. It's very annoying. Stay."

**Gifts.** Loves Fieldstone, Iron Ore and the Seer's Band. Likes ale, Grilled Fish and Gilded Idols. Dislikes flowers ("they die") and Honey Cake ("too sweet").

---

### Corrie Ashby — Wren's brother
**21 · Birthday Autumn 24 · Bondable · Found in Ch 4, home by Ch 6**

**What everyone sees.** In the capital, a cold Compact enforcer. At home, a shaky young man who flinches at Bureau badges. "I remember being nineteen. I don't remember what I wanted."

**The past.** Kestrel Ford, then E-rank. He left for the capital at eighteen to make money for his mother. Debt followed, then the Compact. In 8 A.S. they grafted a C-rank Mark onto him in exchange for twenty years' service, and he started hollowing fast. He forgot Wren's birthday, then her handwriting.

**What he's hiding.** The Mark he carries was cut from a Lumenhall girl named **Signe**, who sold it to pay for her mother's medicine. He knows her name from the paperwork, and it haunts him.

**His week (once home).** Mornings in the inn kitchen with his mother. Guard shifts at the Gate Quarter for Hale. **Gale-day** he writes to Signe and never posts it.

**His people.** Wren, Maddy, Hale (who hires him), Percy (a fellow Compact casualty) and Lio (the tea).

**His story.** In Arc II he's found, freed, brought back at Wren's table, and fights in the siege. In Arc III he decides to find Signe. Whether a graft can be given back is deliberately left open (`expansion.md`).

**Heart events.** **3:** the paperwork with Signe's name on it. **5:** he remembers Wren's birthday on his own. **7:** he asks you to help him find Signe. **10:** "Whatever's left of me after I give it back, you can have."

**Gifts.** Loves bread (his mother's), Berry Jam and cider. Likes Grilled Fish, honey and eggs. Dislikes Chaos Shards and Rift Fangs.

---

# Townsfolk

### Nell Wicker — baker
**40 · Birthday Spring 2.** A widow (her husband **Tom** died of fever in 3 A.S.). Warm, fiercely competitive at the Harvest Weigh, the only person who out-argues Tobin. She employs Wren and is in love with Rusk, and so is everyone except Rusk and Nell. Bakes before dawn; on **Hearth-day** sells pies from the window. **Her story:** "Rusk and Nell" (a wedding at the Frost Market, a baby the next summer, and you get asked to name it), and "Nell's Recipe Book" (her mother's lost Southreach recipes, brought back one at a time as the south road opens).
> "Bread's just flour that somebody bothered about."

### Rusk Marlow — barkeep
**45 · Birthday Autumn 29.** A former Southreach sailor who came north before the road was barred. He knows one true rumour a day and charges for none of them. Quiet and kind, and has loved Nell for four years without saying a word. **Arc I:** the Compact holds his debt, and confessing it helps break Gaunt's scheme. **Arc II:** he proposes at the Harvest Weigh by entering a pie in Nell's name. It's terrible, and she says yes.
> "Rumour of the day? You look tired. That one's true every day."

### Mother Agathe Penny — innkeeper
**63 · Birthday Spring 14.** Feeds everyone, asks nothing and remembers every guest's tea. Maisie's best friend and Tobin's oldest friend, and the only person who can make him see a doctor. She and **Prue** have been feuding about a tablecloth since before the Sundering. Takes in strays: Percy, Corrie, refugees. **Room 7** is never let. She keeps it ready for her husband **Ned**, a night watchman who walked the Whisperwood road on the night of the Sundering and never came back. **Her story:** "Room 7". In the Reclamation, Ned walks out of the Whisperwood, ten years late for supper. **Hearth-day:** tea with Lio.
> "Sit. You're hungry. Don't argue with me, I've had forty years' practice."

### Maddy Ashby — cook at the inn
**42 · Birthday Winter 19.** Wren and Corrie's mother, widowed in the refugee winter. Practical, tired and funny, the best cook in town, and she won't let anyone thank her for it. Her whole story is waiting for her son to come home and not knowing what to say when he does. In the siege she feeds three hundred people from one kitchen.
> "Eat first. Talk after. Cry if you need to, but eat first."

### Bastian Moss — healer, Ascendant Hospital
**35 · Birthday Winter 5.** An overworked idealist in a Bureau coat. He secretly sends the patients the Bureau won't pay for to Lio. As the Hospital's healer he logs every Ascendant passing through, and the patterns in those logs are hollowing. **Arc II:** he brings his records to Mira, is reprimanded by the Bureau, quits, and joins Lio's clinic. **Arc III:** at the Quiet House beside Lio. **Root-day:** helps at Lio's clinic.
> "I'm not supposed to treat you here. So I'm not. This is a conversation. With bandages."

### Jory Tallow — pedlar
**28 · Birthday Summer 18.** Cheerful, and restocks every Sun-day. His cart has a false bottom: for ten years he has smuggled refugees and animals through the barred south road. Sergeant Hale suspects. His sweetheart **Bryn** lives in the Southreach, and for ten years they've written letters that travel in the same false bottom. **His story:** "Jory's Cart". When the south road opens in Chapter 5, Bryn walks up it and stays.
> "Everything's for sale except the cart. Don't ask about the cart."

### Prue Haskett — tailor
**54 · Birthday Autumn 21.** Dramatic, and gossips competitively. She left when the Compact tripled her rent, and comes back in Chapter 3 once you've broken the lease. She sews every festival banner and costume. Her apprentice **Tam**, seventeen, vanished into the Whisperwood two years ago chasing a glove that blew away. **Her story:** "Prue's Apprentice". She feuds with Agathe and flirts with Hollis. In the Reclamation, Tam comes home.
> "I left because I couldn't afford to stay. I came back because I couldn't afford not to."

### Marten Crane — Pell's grandfather
**88 · Birthday Winter 21.** The town bell-ringer as a boy, and the last person alive who remembers the songs the fountain sang. A Soaker. Plays chess with Tobin and loses on purpose. **His story:** "The Fountain Songs", a verse a season taught to Pell. Whether Marten lives to hear the fountain sing, or hears it and then goes, is left to you (`README.md`, decisions).
> "It didn't sing like a person. It sang like a kettle that was happy."

### Sully Brook — bathhouse keeper
**68 · Birthday Summer 30.** A retired river-barge captain who leads **the Soakers**: Tobin, Marten, Hollis and himself, the bathhouse's old men's chorus. They run a betting book on everything (when Rusk will propose, whether Garrick will ever set foot in the tavern) and do a plunge in the cold pool every Frost Market. Every rumour in town passes through his steam.
> "Bathhouse rule: nobody's ranked in the water. Everybody's pink."

### Commander Ysra Calloway — Combat Academy
**44 · Birthday Autumn 14.** A-rank, a Council officer, and honourable. She respects strength that's earned, and watches every bout in the trial ring. Her daughter **Brisa**, fourteen, is training at the Spire, and Calloway is terrified she'll hollow. She reads Brisa's letters on Ember-day and runs drills on the same day. **Her story:** "The Academy Cup" in Autumn. In the siege she stands down if you've cleared every trial, won the Cup and shown her the Papers. In Arc III she brings Brisa west.
> "Rank is what the crystal says. Strength is what you do when it isn't looking."

### Sergeant Brannock Hale — captain of the gate wardens
**31 · Birthday Spring 25.** D-rank and a stickler. He's sure Jory is up to something. He writes poetry, very badly, and is courting Odessa through it, with Pell as go-between. In the siege his wardens hold the Gate Quarter. In the Reclamation he and Odessa are engaged at Lanternfall.
> "Rank and name at the arch. Also, does 'moon' rhyme with 'tune' or is that cheating?"

### Odessa Finch — schoolteacher
**27 · Birthday Winter 24.** Teaches the Bureau's Ranking Catechism as required and slips in old stories when the inspector isn't looking. Book club with Mira and Linnet. Teaches the Whitlock children, and in the Reclamation the Ash Quarter kids too. She is receiving terrible poems from a secret admirer and knows exactly who it is.
> "The Catechism says worth is measured. The Catechism has never met a nine-year-old."

### The Whitlocks — F-rank homesteaders
**Abe** (34, birthday Autumn 3), F-rank, resettled under the Homestead Directive five years ago on a field of rocks. **Sunny** (32, Spring 11), Unmarked, a weaver. **Tilly** (9, Winter 16), who wants to be an assessor like Mira. **Kit** (6, Summer 7), who steals things. Mira bent their report to get them the best land she could. Tobin gives them seed on credit and pretends he doesn't. The farm is failing. **Their story:** "The Whitlock Farm". They are the player's mirror: F-ranks on a frontier homestead without a Hearthmark, which is what every F-rank's life looks like. When they stay, Tobin's valley of farms has begun.
> **Abe:** "F-rank. Same as you. They gave me a field of rocks and told me to grow a future."

### Edmund Ashdown — archivist
**55 · Birthday Spring 29.** Mira's father: quiet and precise, with Isolde's handwriting on his heart. He routed your file. **Arc II:** he and Mira meet in the capital, and it goes badly, then better. He moves west after Chapter 7 and becomes the Registry's first archivist. **Gale-day:** answers every letter Mira finally sends.
> "Your mother would have hated the Bureau. She'd have liked you."

### Surveyor Aldo Penhallow — Expedition Headquarters
**41 · Birthday Autumn 1.** A cheerful mapmaker obsessed with the struck-through villages. He builds the Expedition HQ in Chapter 5, hires Wren, and leads every Return in the Reclamation. He and Linnet could talk maps until the sun comes up, and do.
> "Every blank on a map is a question somebody stopped asking."

### The Lantern Players
**Arrive Summer 25 every year.** **Rosalind Fairweather** (58, birthday Summer 20) leads; **Ferris**, the vain lead actor, is the victim of the moustache; **Dot and Dash** are twin stagehands; **Old Jem** handles props and swears he's 100. Their oldest play, *The Keeping of the Hollow*, turns out to be history. **Their story:** "The Players' Season". In the Reclamation they premiere a new play, and it's about you.

### Nib, Tansy and Pim — the Ash Quarter kids
**12, 10 and 7.** Nib leads: sharp and protective. Tansy fixes things. Pim collects buttons and talks to cats. They kept your house standing in Lumenhall without you. **Arc II:** you meet them again in Chapter 4, and they start writing. **Reclamation:** they move to Emberhollow and Odessa's school fills up. Forty years on, Nib is the first Registrar born in Emberhollow.

### Kellan, once "Brother Kell"
**39.** The Arc I boss, a dockworker with five grafted Marks and no memory left. After the vault he's in the Hospital, and the tea in Arc II gives him back his name, Kellan. He becomes a porter alongside Hollis and will not stop apologising.

### Soot
Bram's cat. She has spent ten years on the sill of the cottage TO LET, fed by Tobin, waiting for a house worth living in. She tolerates Tobin and hates Percy, and in Chapter 8 she picks Sable.

---

## Who's close to whom

| Between | What it is | Where it goes |
|---|---|---|
| Nell and Rusk | Four years of saying nothing | Engaged at the Harvest Weigh, married at the Frost Market, a baby the next summer |
| Odessa and Hale | Terrible anonymous poems | Engaged at Lanternfall, Year 2 |
| Tobin and Agathe | Oldest friends; she was Maisie's best friend | In the Reclamation they finally take that walk |
| Tobin and Marten | Chess rivals; Marten loses on purpose | Tobin finds out and is furious |
| Garrick and Hollis | A life debt neither will let go of | Hearth-days at the tavern together |
| Garrick and Goldie | Ten years of avoiding each other | Tess's letters, then dinner |
| Garrick and Otti | Craft rivals | Friends who argue about tempering for fun |
| Wren and Pell | Best friends | Lanterns every Moon-day |
| Wren and Jory | Gossip partners | Running town news like a business |
| Pell and Kit | Babysitter and menace | Kit wants to be Pell |
| Lio and Bastian | Colleagues; he sends her patients | Partners in the clinic |
| Lio and Agathe | Tea every Hearth-day | Agathe mothers her |
| Mira, Linnet and Odessa | The book club (two books a year) | The Registry's first friends |
| Prue and Agathe | The tablecloth feud | Unresolved forever, by design |
| Prue and Hollis | Bad flirting | Up to the player to nudge |
| Percy and Sable | Hero worship and indifference | Sable teaches him one thing, once |
| Percy and Calloway | Student and teacher | She makes him an instructor |
| Calder and Rusk | The tavern's two halves | — |
| Jory and Hale | Cat and mouse | Hale "never finds" the false bottom |
| Jory and Goldie | Partners in smuggling | — |
| Abe Whitlock and Tobin | Seed on credit | Tobin's valley of farms |
| Maddy and Agathe | Cook and innkeeper | They run the siege kitchen |
| Thessaly and everyone | Grumbling | Grudging love |

---

## Birthdays

| Spring | Summer | Autumn | Winter |
|---|---|---|---|
| 2 Nell | 2 Goldie | 1 Penhallow | 3 Sable (real) |
| 6 Wren | 4 Hollis | 2 Sable (the Spire's date) | 5 Bastian |
| 11 Sunny Whitlock | 7 Kit Whitlock | 3 Abe Whitlock | 12 Thessaly |
| 14 Agathe | 9 Linnet | 4 Mira | 16 Tilly Whitlock |
| 19 Lio | 18 Jory | 11 Calder | 17 Garrick |
| 23 Otti | 20 Rosalind | 14 Calloway | 19 Maddy |
| 25 Hale | 22 Tobin | 17 Pell | 21 Marten |
| 29 Edmund | 25 Percy | 21 Prue | 24 Odessa |
| | 30 Sully | 24 Corrie | |
| | | 29 Rusk | |

---

## Life in town, season by season

These happen whether the player is involved or not. The player can help, get in the way or just notice.

| When | What happens |
|---|---|
| **Spring, Y1** | Nell turns 40 and bakes her own cake. The Whitlocks' cow falls sick. Kit starts stealing things. Prue comes home (Ch 3). |
| **Summer, Y1** | Percy throws himself a birthday party that nobody attends until Agathe makes them. The Players arrive on the 25th. Hale's first poem. |
| **Autumn, Y1** | Rusk proposes at the Harvest Weigh. The Academy Cup. Bryn walks up the south road. Garrick in the tavern. |
| **Winter, Y1** | Nell and Rusk marry at the Frost Market, and the Soakers lose their bet. Tobin's cough. The siege. |
| **Spring, Y2** | Nell is expecting. Sable moves into the cottage. Kit's first day as Garrick's "apprentice". |
| **Summer, Y2** | Nell and Rusk's baby is born; you're asked to name it. Calder brings Merriel home. Nib, Tansy and Pim arrive. |
| **Autumn, Y2** | Odessa and Hale get engaged at Lanternfall. Tess and Owen come home. Goldie's shelter gets its busiest season, because Returns bring back pets. |
| **Winter, Y2** | Agathe's Room 7 is let for the first time: Ned is home. Brackenford returns on Hearthnight. |
| **Year 3 onward** | A Return every season. A wedding a year. The Hearthroll gets longer. |
