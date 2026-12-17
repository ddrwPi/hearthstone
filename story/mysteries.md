# Mysteries and Foreshadowing

Every question the game raises, where it's already planted, what still needs planting and when it's answered. Use this to keep reveals honest: nothing gets explained before its chapter, and nothing pays off without at least three clues first.

## Rules for planting clues

1. **Three clues before any payoff**, from at least two different sources: a line of dialogue, an object, a song, a relic, a place.
2. **Characters only say what they know.** Check the table at the end of `characters.md`. Tobin can tell the Hearthkeeper story word for word and still think it's a fairy tale.
3. **Clues should be easy to walk past.** The player who reads every sign should feel clever. The player who reads none should still follow the main story.
4. **Answer the small mysteries early.** Who leaves the flowers, and whose cat it is, resolve in the first few weeks, so the player trusts that the big ones will resolve too.

---

## The ledger

"Talk file" means the person's file in `src/data/talk/` (`tobin.js`, `garrick.js`…); heart events are in `src/data/talk/_events.js`. Before the talk system these lines were in `npcs.js`. Chapter 2 planted several of the seeds below; they are marked *planted*.

### About you and the Hearth
| Mystery | Already in the game | Still to plant | Answered | Payoff |
|---|---|---|---|---|
| Why did the crystal flicker? | `story.js:23` assessment scene; Mira, 4 hearts: "Crystals don't flicker" | Otti hears them humming. *Planted in Ch 2: Thessaly says the crystals were "cut from something older" (`talk/thessaly.js`).* | Ch 2 (Thessaly), Ch 4 (the Crown Shard flares gold) | Crystals are Heartstone and remember what they were for |
| What is the System? Why "Host"? | `story.js:23`, `:47`, `:51` | The System's wording changes each chapter (below) | Gradually; fully in Ch 10 | The voice of every Keeper. Its last line is *Welcome home.* |
| "Something inside remembers you" | `story.js:47` | *All planted: Bram's chair and Soot (Ch 1, the house), Tobin's chessboard (the cellar, Ch 2, and his 5-heart event).* | Ch 2, Bram's lantern | The Warden was Bram and recognised his own hearth |
| "The rift remembers home, and lets go" | `story.js:51` | — | Ch 2 | Wardens are people. Anchors let go when they remember home. |
| Why is my homestead so special? | Tobin: "Old Bram's place. Good soil. Bad roof." (talk file); Lio's moonpetal grows in its soil (talk file) | — | Ch 2 | Your hearth keeps the Ember seal |
| Who sent me here? | Mira: "the transfer from the capital" (`story.js`, assessment) | Edmund's handwriting on the transfer form, visible in the Bureau files. *Planted in Ch 2: Thessaly asked a friend in the capital to send her anyone the crystals could not read (`ch2.js`, the ward scene).* | Ch 2 (Thessaly), Ch 4 (Edmund) | Thessaly asked, Edmund routed it |
| The Hearthmark is a myth about kings | Tobin, 4 hearts (talk file) and his 3-heart event (`talk/_events.js`) | Maud's Penny relic; *The Keeping of the Hollow* | Ch 4 (the play), Ch 9 | It chooses commoners who build homes from nothing |

### About the world
| Mystery | Already in the game | Still to plant | Answered | Payoff |
|---|---|---|---|---|
| Why did the sky crack? | Intro (`story.js:3`); Chaos Shard, "a sliver of the broken sky" (`items.js:7`) | The violet line visible on clear nights; old folk won't point at it | Ch 4 (Isolde's lab), Ch 7 (Papers) | Vesper's Working cracked the Heartstone and the Star seal broke |
| "Rifts don't close. They're fed, or they're starved." | Sable (`story.js`, sable_meet) | Lisle orders a district "fed" (Ch 2); Rook's gate-farm and the Kestrel Ford order (Ch 5) | Ch 5 | Bureau doctrine. It closes nothing, and the Council uses it. |
| Why are the weekdays named that? | `time.js:7` | Calder's songs; Tobin's sayings ("Ember-day, forge-day") | Ch 4 (the play) | The days are named for the Seven |
| Why do the trees whisper? | The forest's name | Names half-heard on the forest path at night | Ch 6 | The Whisperwood says the names of what the Grey took nearby |
| What did the Council know? | Garrick: "The Council knows more about Marks than it tells us" (talk file); the directive keeping F-ranks from rifts (talk file) | Quiet House rumours; "Ascendant fatigue" notices on the Bureau board | Ch 6 (ledgers), Ch 7 (Papers) | Hollowing, grafting, Kestrel Ford and the Ascension |
| Where is the King? | — | "His Majesty remains in mourning" on every proclamation; nobody can say what he looks like now | Ch 4 (glimpse), Ch 8 (Thessaly), Ch 9 | The Hearth seal's anchor, hollow on his throne |
| "They did not close; they were closed." | Library tome (`interiors.js:152`) | The struck-through village list; Linnet's ledger | Ch 4, Ch 6 | The Seven closed the first gates with themselves |

### About the people
| Mystery | Already in the game | Still to plant | Answered | Payoff |
|---|---|---|---|---|
| Garrick's fragments hum like your Mark | 3-heart event (`talk/_events.js`) | His forge burns hotter when you're near | Ch 4 (hearthsteel), Ch 5 | They're shrine hearthstone from Sunsford |
| What happened at Kestrel Ford? | Garrick, 4 hearts (talk file) | The mantel initials; Hollis's limp and gratitude; Wren's family came "on the last cart" | Ch 5 | The order, the Kestrel Four, Dane |
| Why do plants lean toward the forest? | Lio, 4 hearts (talk file) | Lio's plants grow toward *you* when you visit; she hums a lullaby she doesn't know the words to | Ch 6 | Her Rootmark feels the seals |
| Why is Lio afraid of the dark? | `story.js:82`; Lio, 0 hearts | She never goes into her own cellar | Ch 6 | The root cellar in Fenwick |
| Mira's locket | 3-heart event (`talk/_events.js`) | It's warm in winter; she touches it when she lies | 7-heart event, Ch 4 | Uncut Heartstone. Her mother's. |
| Why is Sable watching me? | Sable, 4 hearts (talk file) | Her reports on the Bureau desk are always shorter than they should be | Ch 2 to 3 | Council orders, and the Empty Seat as her reward |
| What is Sable forgetting? | Sable, 7 hearts (talk file) | She asks you the same question twice; she reads her gloves before answering | 5-heart event, Ch 6 | Hollowing, and her name |
| Who leaves the flowers at the memorial? | `maps.js:404` | Footprints in the frost before dawn; Sable's gloves smell of lavender | **Early**: Sable's 3-heart event | Sable, for the people she was ordered to feed to rifts |
| Whose cat is on the cottage sill? | `maps.js:387` | Tobin buys more fish than one old man needs | **Early**, Ch 2 | Soot, Bram's cat |
| Why does Wren's brother never visit? | Wren's bark (talk file) | Letters with the Compact's seal; his rank jumped two grades in one season | Ch 4 | A grafted Mark, and debt |
| Why does Hollis carry a sword? | Hollis's bark (talk file) | Every first son is called Hollis; his shield boss is missing | Arc I side story | Descended from Hollin; it's Elswyth's shield |

### About Emberhollow
| Mystery | Already in the game | Still to plant | Answered | Payoff |
|---|---|---|---|---|
| The fountain used to sing | Pell's bark (talk file); it restores you once a day | Marten hums by the fountain | Ch 6 (it hums), Ch 10 (it sings) | The Singing Well, the town's common hearth |
| The blank plaque | `maps.js:469` (the Knight Monument) | People still touch it for luck and don't know why | Arc I side story | Dame Elswyth Hollis, the Ember Knight |
| The crossed-out initials | `interiors.js:115` | Garrick never goes in | Ch 5 | The Kestrel Four |
| The crossed-out fairs | `maps.js:417` | Pell's handwriting matches | **Early**, Ch 2 | Pell keeps rewriting them |
| The moustache on the playbill | `maps.js:416` | Pell has charcoal on their fingers | **Early** | Pell |
| The ward on the Enchanter's Tower | `maps.js:352` | Lights in the tower window that the Bureau's lamplists don't account for | Ch 2 | Thessaly, hiding from the Council's crystals |
| The lapidary who never came | `maps.js:351` | — | Ch 4 | Otti Brack, who arrives as a defector |
| The barred south road | `maps.js:411` | Refugee stories in the tavern | Ch 5 | Kestrel Ford is being starved |
| The empty Council seats | `interiors.js:86` | — | Ch 10 | Your friends sit in them |
| The farmer and his dog | Bard's song (`interiors.js:120`) | — | Harvest Weigh, Year 2 | Abner and Biscuit walk out of the wheat field |

---

## How the System's voice changes

The System begins as a Bureau form and ends as a friend. Write each chapter's System lines in that chapter's register.

| Chapter | Calls you | Register | Sample |
|---|---|---|---|
| 1 | Host | Bureau words, capitals, brackets | *...Host confirmed. HEARTHMARK awakening.* |
| 2 | Host | Still clinical, worried about temperatures | *Hearth temperature falling. Cause: absence.* |
| 3 | Host, once "Keeper" | The first warmth | *Host cannot be taken. Host can only be welcomed.* / *Hearth resonance: KINDLE. A town remembers itself.* |
| 4 | — | Breaks up near the Crown Shard into many voices | *Keeper— KEEPER— we are— RUN.* |
| 5 | Keeper | Dane's plain way of talking leaks in | *He's still in there. Go easy.* |
| 6 | Your name, for the first time | Softer, fewer capitals | *{name}. The lake remembers the moon.* |
| 7 | Your name | Steady, like a hand on your shoulder | *Hold. They're holding with you.* |
| 8 | Your name | Plain sentences, no brackets | *She's remembering. Stay close.* |
| 9 | — | The Seven, one after another | *One ember each. That's all it ever took.* |
| 10 | — | One voice | *Welcome home.* |

The System's most personal lines use `{name}`, so they would stay text-only even if voice-over is ever added. That works: it goes quiet as it gets personal.

---

## Hearth Fragments (lore collectibles)

**49 fragments, seven for each seal.** Each is two or three sentences: a page of a Keeper's journal, a carving, a line in a song, a child's rhyme, a margin note. Collecting all seven for one seal plays that Keeper of the Greying's story in their own voice through the System.

| Source | How many | Examples |
|---|---|---|
| Arcane Library shelves | 7 | The first-gates history; Thessaly's annotations |
| Gate chests and wisps | 14 | Torn pages clinging to things the Grey kept |
| Appraised relics | 7 | Each relic's story (below) |
| Calder's songs | 7 | One verse each |
| Heart events | 7 | Tobin's grandmother's stories, Lio's lullaby, Sable's glove |
| Released Wardens | 7 | What each Warden remembers at the end |
| Out in the land (`WORLD_PLAN.md` §4) | 3 so far, all Ember | The charcoal-burners' hearthstone, a page in the Merrow house, the rhyme on the Burners' Knoll. Built as placeholders; which row they come out of is open |

---

## Calder's Seven Songs

Calder knows seven songs that are older than he thinks. Each hides a Keeper.

| Song | Keeper | Who else knows it | What it hides |
|---|---|---|---|
| *The Ford at First Light* | Solenne (Sun) | Garrick, who heard it at the muster | A swordswoman who stood in the river until morning |
| *Row Out, Lamplighter* | Ilse (Moon) | A clapping game children play | Why the moon is a lantern |
| *The Knight Who Kept the Fire* | Elswyth (Ember) | Hollis's grandmother sang it | Emberhollow's founding, and the knight's name |
| *Under the Reeds* | Bryony (Root) | Lio hums it without knowing the words | Hester sang it to her every night |
| *The Shepherd on the Hill* | Aldwin (Gale) | Sable's gloves: *My mother sang* | It's what her mother sang |
| *One Ember Each* | Aurel (Hearth) | Tobin, as a Hearthnight carol | How the Heartstone was made |
| *Count the Hearths* | Seren (Star) | Nobody knows the words. **Marten's fountain song is its last verse.** | The sky is held by many hands |

He also sings *Biscuit's Field*, the wheat-field song (Thinning era), and the room joins in on the last line. Nobody agrees on the words, because the song never had an ending. Year 2 gives it one.

---

## The relics and what they were

The eleven finds the appraiser can reveal, with their stories. Linnet records each in her ledger, which slowly becomes a map of the swallowed places.

| Relic | Rarity | What it was | Who recognises it |
|---|---|---|---|
| **Corroded Trinket** | common | Thinning-era love tokens: two clasped hands, initials on the back. Linnet can match pairs. | Linnet |
| **Old Kingdom Coin** | common | Gilded Kings coinage. Rare ones from Maud's reign show a hearth on the reverse (**Maud's Penny**). | Tobin will trade anything for one |
| **Glazed Shard** | common | Pieces of Hearthday bowls from Brackenford. Collect enough and the bowl is whole. | Linnet |
| **Gilded Idol** | uncommon | A little keeper. There are seven kinds, one per Keeper; collectors think they're just "the seven household gods". | Tobin, Thessaly |
| **Old Guard Sabre** | uncommon | Hearthwarden issue from Emberhollow's old garrison. The maker's mark is Garrick's forge, which was the garrison forge. | Garrick |
| **Scale Coat** | uncommon | Owen Pike's. His mother made it. *Somebody looked after this.* | Garrick |
| **Seer's Band** | rare | Aldwin Skylark's weather ring | Sable, who doesn't know why it makes her sad |
| **Duellist's Edge** | rare | A Spire duelling blade that belonged to **Cassian Rell**, Sable's training partner, who hollowed and was "fed" to a gate in 7 A.S. | Sable |
| **Warding Mantle** | rare | Mother Bryony's mantle, ward-stitched in the Fen way | Lio: it's her grandmother's stitch |
| **Dawnbrand** | legendary | Solenne's sword | Garrick, after Ch 5 |
| **Heart of the Aegis** | legendary | The boss of Dame Elswyth's shield, still warding | Hollis's shield fits it |

**Story relics** (new; they need adding to `items.js`; Bram's Lantern is in, as a key item, `bram_lantern`):
| Relic | Found | What it is |
|---|---|---|
| **Bram's Lantern** | Homestead cellar, Ch 2 | The Oakes line's old Keeper's lantern, which never left the house (Bram took a storm lantern lit from it). Holding it shows his last night. Raised out in the land, it shows what the Grey has half taken (a name worn off a stone, a glint under a hearthstone) and lights a cold hearth from one stick (`WORLD_PLAN.md` §10, step 2). |
| **Tess's Letters** | Kestrel Ford, Ch 5 | Letters to her sister, never sent. Garrick delivers them. |
| **Painted Shell** | Appraising rift-scarred relics from the coast gates, Ch 8 (the hunt is in `side_stories.md`) | A cockle shell painted by a child, *for papa*. Junie Vesper's. It unlocks the best ending. |
| **Lark Carving** | Larkspur, Ch 8 | A wooden lark with ELIN cut into its base |

**The Warden's Core.** Built in Ch 1, at your hearth: only the System speaks, calls it an anchor that a person held, and names nobody. Laid in the hearth, Bram rests: the fire turns gold and Bram's chair is warm. Forged, it becomes the **Riftsteel Blade**, which "whispers"; the blade whispering *mind the roof* is not written yet. The choice changes the line before Bram's last words in Chapter 2.
