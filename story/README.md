# Hearthmark — Story Bible

This folder is the canon for Hearthmark. Every line of dialogue, every item description, quest and festival should agree with it. When something here contradicts the game, one of them is wrong and should be fixed on purpose, not left to drift.

It was built on what was in the game when it was written (the intro, Chapter 1, the cast's lines and first heart events, the signs, books and relics around Emberhollow), and the game has since been built from it: Chapter 2, the player's house, the talk system and the heart events at 3, 5, 7 and 10 hearts, and steps 0 to 4g of `WORLD_PLAN.md` (the two woods, the townsfolk, a team and the romance road). `GAME_DESIGN.md` says what is in the game today. Most of the strange details already placed in the world (the blank plaque, the crossed-out initials, the fountain that used to sing, the struck-through villages) now have answers. `mysteries.md` lists each one, where it is seeded and when it pays off.

## The story in one paragraph

Six hundred years ago the world nearly came apart, and seven people held it together by giving themselves to it. A king built a stone to share that weight among every household in the land, and for centuries nobody had to vanish again. Then people forgot. Ten years ago a grieving scholar cracked the stone to make people strong, and it worked: the sky broke, the Grey poured in, and thousands Awakened with power that slowly hollows them out. He became the head of a Council that ranks every Awakened by how much of the Grey runs through them. Now the people who held the broken seals in place that night are failing, all at once, and the Council's answer is to make everyone strong. You are ranked F, the weakest there is, because the crystal is measuring the wrong thing. Your Mark draws its power from the opposite source: home, people, belonging. The world can be held again, if enough people hold it together.

## The shape of the story

**Three main stories**, each with its own question, villain, places, festival climax, credits and ending, so that finishing one feels like finishing something. One thread runs under all three: what happened ten years ago, and who will hold the sky.

| | Arc I — Ashes and Hearth | Arc II — The Ranking Gate | Arc III — The Hollow Crown |
|---|---|---|---|
| **When** | Spring, Year 1 (Ch 1–3) | Summer to Winter, Year 1 (Ch 4–7) | Spring to Summer, Year 2 (Ch 8–10) |
| **Question** | Can a dying town live again? | What does rank really measure? | Who will hold the sky? |
| **Villain** | Marcellus Gaunt, the Gilded Compact | Rook Halloran, the Hand | Primarch Orren Vesper |
| **Climax** | Kindling, Spring 27 | Hearthnight, Winter 29: the siege | Highfire, Summer 13 |

**Alongside them:**
- **The Reclamation**, an open-ended post-game in which the swallowed come home one story at a time. It has its own progression: seven Hearth flames past S, a dungeon for every Return, an endless gate, seven superbosses and a yearly Highfire defence (`main_story.md`, *Progression after the story*).
- **About 35 side stories** that run in parallel, about the town and the people in it (`side_stories.md`).
- **Thirty-odd townsfolk with their own lives**: weekly routines, people they love and avoid, secrets and stories that move whether or not you're watching (`townsfolk.md`). Fifteen characters are bondable, counting the main five.
- **Recruitment:** every shuttered building and unbuilt plot gets a keeper you can bring to town, every new person needs a home, and many of them can come into gates with you as companions (`recruitment.md`).
- **Room to grow:** open threads, possible later arcs and templates for adding people, places and stories (`expansion.md`).

## What the story is about

- **What you are versus what you build.** The Assay measures what you are. The Hearth measures what you build. Every faction, villain and friend is an answer to which of those matters.
- **Names and forgetting.** The Grey takes what nobody remembers. The world is full of erased names: struck villages, a polished-blank plaque, crossed-out initials, a registry with men struck off it. Giving names back is how the world gets mended, and it is the game's quietest verb.
- **Strength that holds versus strength that cuts.** Every Mark the Bureau ranks is a channel to the Grey and can only unmake. The Hearthmark makes things hold. Closing a rift is never a matter of hitting it harder.
- **Nobody has to vanish alone.** The old way to save the world was one person giving themselves up. The Hearthmark's way is everyone carrying a share. The best ending is only reachable if the player has actually built a life full of people.

## Tone rules for writers

1. **Warm first, sad underneath.** Emberhollow is a place you want to live. The melancholy lives in the details, never in the daily mood.
2. **No villain is cruel for fun.** Gaunt thinks he's offering a ladder. Rook thinks it's arithmetic. Vesper wanted nobody to ever be helpless again. Write them as wrong, not evil.
3. **Small talk is honest.** Characters complain about the weather, the price of eggs and each other. The lore comes through sideways, in what they take for granted.
4. **Nobody explains the lore in full.** Each character knows a piece and gets some of it wrong. The player assembles the truth. A line that sounds like an encyclopedia is a bad line.
5. **Humour survives everything.** Even the finale has a joke in it. Garrick is dry, Lio is flustered, Tobin is stubborn and Percy is pompous until the end.
6. **Plain words.** The narrator is a storyteller, the System is precise, and the people talk like people.
7. **Everyone has somewhere to be.** Nobody stands in the plaza waiting for the player. If someone's there, they have a reason.

## Rules for descriptions

For anything the player reads to learn what to do: a quest's description in the journal, a notice's reason on the Bounty Board, a favour. Drew, 2026-12-20: a description that is long, or has to be worked out, gets skipped.

1. **Say it straight.** What to do, where, and why. Nothing is left to be guessed: "keeps killing the hens", not "has been at the hens".
2. **Short.** A notice's reason is one sentence of 16 words or fewer. A quest or favour description is one or two sentences, 22 words a sentence at most and 32 in all.
3. **Words the player already has.** Use the name on the screen: "Chaos Mote" not "a mote", "Lio" not "the herbalist". No group, place or job the player may not have met yet.
4. **No figure of speech and no riddle.** Character and humour go in what people say (the offer, the thanks). A description may end on a few words of aside ("No peeking.") only once it has said everything plainly; a notice has none.
5. **The test:** read it once, cold. If you could not say what to do and why, rewrite it.

`npm run check:text` holds every quest, favour and notice to rule 2. The other four are for the writer. Dialogue has its own weights (rule 6 above, and `../TALK_SYSTEM.md` §13).

## Canon at a glance

1. **The Grey** (the Bureau calls it Chaos) is the unmade nothing beyond the world. It takes whatever nobody holds.
2. **The Hearth** is the force of belonging: people, homes, names, shared meals. The world is solid where it is held.
3. **Every Bureau-ranked Mark is a channel to the Grey.** Rank measures how much Grey flows through you. High ranks slowly **hollow**: they lose memories, names and feelings. The Bureau calls it "Ascendant fatigue" and hides it.
4. **The Hearthmark** channels the Hearth instead. The crystal read you as F because you have almost no Grey in you.
5. **The Seven Seals** were closed in the Greying, 612 years ago, by seven Keepers. Six gave themselves up and vanished into their seals. The seventh, Aurel, bore the first Hearthmark and shared the weight among the whole realm instead. The days of the week are named for them: Sun, Moon, Ember, Root, Gale, Hearth, Star.
6. **The Heartstone** in the capital was the keystone of all seven seals, fed by every hearth in the land. Ten years ago Primarch Orren Vesper cracked it. That was **the Sundering**.
7. **Wardens** are not monsters. They are people who anchored a breaking seal with themselves on the night of the Sundering or after it, and have been hollowing inside the rift ever since. The Rift Warden of Chapter 1 was **Bram Oakes**, who owned your house.
8. **The Assay Crystals are pieces of the Heartstone.** They were made to measure belonging and were re-cut to measure Grey. Yours flickered because it remembered what it was for.
9. **The System** is the voice of the Hearth: everyone who ever kept or anchored a seal, speaking to the one person who can hear them. "Host" means the keeper of a house.
10. **The Swell:** the Wardens are all failing at about the same time. The Council's answer is the **Ascension**: on Highfire, the anniversary of the Sundering, crack the rest of the Heartstone at the Sky Scar and Awaken everyone. It would hollow the whole realm.
11. **The Hearthmark can anchor a seal without anyone vanishing**, by sharing the weight with everyone who belongs to the bearer. Every restored seal is kept by a friend's hearth.
12. **What the Grey took can come back.** Names read aloud bring the swallowed home. That is the Reclamation, which begins after Arc III and has no end.

## Files

| File | What's in it |
|---|---|
| [world.md](world.md) | How the world works, the seven seals, Marks, creatures, the map, Emberhollow building by building, factions, society, faith, the calendar, glossary |
| [history.md](history.md) | Creation myth and the full timeline from the Kindling to the present, the night of the Sundering hour by hour, public belief against the truth |
| [main_story.md](main_story.md) | The three arcs chapter by chapter, the endings, the Reclamation, the years after, and what each main character is going through in each chapter |
| [characters.md](characters.md) | You, the main five in depth, the villains, the Council and the Crown, the Wardens and the Seven, who knows what at the start |
| [townsfolk.md](townsfolk.md) | Everyone else in Emberhollow: ten more bondable characters and twenty townsfolk with routines, secrets and stories, how they're connected, birthdays, and the town's life season by season |
| [side_stories.md](side_stories.md) | About 35 stories that run alongside the main arcs, when each one runs, and where the finale's embers come from |
| [recruitment.md](recruitment.md) | Who runs every building, how each keeper is recruited, strays rescued from gates, who stays after each Return, housing, and companions |
| [love_interests.md](love_interests.md) | Draft: every woman the player can court, the rules, eight new women with full lore and stories, and what courting each canon woman changes |
| [mysteries.md](mysteries.md) | Every mystery with its seeds and payoff, how the System's voice changes, lore fragments, the backstory of each relic |
| [../HOOK_PLAN.md](../HOOK_PLAN.md) | Not canon: how Chapter 1 was rebuilt to hook, how rank works in the game, and how the story is paced by deeds. Has a reading guide for playing unspoiled |
| [../TALK_SYSTEM.md](../TALK_SYSTEM.md) | Not story: how the talk system turns all of this into what people say, and the rules for writing lines for it (all six steps built) |
| [expansion.md](expansion.md) | Open threads, three possible later arcs, rules any addition must keep, and templates for new arcs, Returns, townsfolk and side stories |

## Decided since

- **Romance** (Drew, 2026-12-15): more women, and every adult woman can be courted, 24 in all (23 since the trim Drew approved on 2026-12-17, `roster_trim.md`); nobody under eighteen is a love interest (Wren 17 and Pell 16 are kin only, always). The draft is `love_interests.md`. Drew settled more on 2026-12-17 (moving in, the road past locked scenes, Nell's and Odessa's forks); the rest of what it proposes is not yet agreed (`WORLD_PLAN.md` §11–12).
- **Unnamed townsfolk** are drawn in the cast's style with the cast's animations, never with generated stand-ins (Drew, 2026-12-15).
- **Chapter 1 rebuilt** (2026-12-18, `../HOOK_PLAN.md`; Drew chose the mechanics and is not reading the new scenes before he plays them). Rank is won by a petition of proofs, an F is held down by five visible rules, the story unlocks by deeds and never by the date, and the stipend is one rule (a fixed sum by rank each Star-day, in a week with a contract cleared). The hero's past from `characters.md` is on screen for the first time. The new scenes and lines are mine and are placeholders.
- **"Wagon", not "coach"** (Drew, 2026-12-18): the Gale-day wagon in every line of text and in these files. Code names still say coach.
- **Plain lines** (Drew, 2026-12-18): dialogue is short and in plain words, without losing the story. Chapter 1's new text was cut to about twelve words a line; Chapter 2's scenes and the everyday talk have not had that pass.
- **Plain descriptions** (Drew, 2026-12-20): quest, favour and notice descriptions say what to do and why in one or two short sentences ("Rules for descriptions" above). All 46 in the game were checked and 31 rewritten.
- **Text only.** The expansion has no voice-over for now. Only the Chapter 1 lines already recorded are voiced (`VOICE_CAST.md`); everything new is text, and voiced lines are never reworded.

## Decisions I made that you may want to change

- **Three arcs, not one long year.** The old seven-chapter year is now ten chapters in three arcs, and the finale moved from Hearthnight in Year 1 to Highfire in Year 2. Arc II's climax became a siege on Hearthnight. If you'd rather keep the story to one year, Arc III can be compressed back into Winter. The game now leans on the split: ranks D to S each wait for their chapter (D after Chapter 3, S after Chapter 7).
- **Gaunt is Arc I's villain.** He was a side character before. Now his scheme (stealing the town's buried hearthstone to grow a gate he can own) is what Arc I is about. Chapter 2 brings him to town as built.
- **Pronouns.** I wrote Lio and Sable as *she*, to match the voices already cast (Laura and Lily), and Pell as *they*. The game's text now uses these (supper, keepsakes, heart events), so changing one means a pass over `src/data/talk/`. Nothing in the plot depends on them.
- **Ten hearts and the Hearthbond.** Every bondable character has events at 3, 5, 7 and 10 hearts (fifteen bondables here; `love_interests.md` would add more). At 10 there is an optional vow, the **Hearthbond**, romantic or sworn kin; anyone under eighteen, married or spoken for is kin only. In the game the vow is written for the eleven women on the romance road (step 4g, 2026-12-17) and locked for everyone else.
- **Tobin is old.** He gets ill in his first winter, through the siege, and recovers. I kept every main character alive in every good ending.
- **Children.** Hearthbond partners move in after the vow, once the house has room (the Timber House; Drew, 2026-12-17), not only after the story. Whether the player can have children, as in Rune Factory, is left open.
- **Marten's fate is open.** He either lives to hear the fountain sing or hears it and dies that night. Both are written to work. Pick one.
- **The bad ending exists** (you take the Council's offer and wear the Hollow Crown). It can be cut without touching anything else.
- **New maps.** Chapter 2's places are built (the cellar, Bram's house as it was, the wagon stop, the Academy, the Auction House, Thessaly's tower). Arc I still needs the vault under the Auction House. Arc II needs the King's Road, Lumenhall, Kestrel Ford, the Fens and Moonmere, plus Emberhollow dressed for a siege. Arc III needs Larkspur and the Howling, the Heart Vault and the Sundermark. Each chapter in `main_story.md` lists what it needs.
- **New art.** Chapter 2's arrivals, Bram and the driver are drawn, and since 2026-12-17 the seventeen townsfolk who are in town from the start, Jessamy and Rhea. Those who arrive in later chapters still need sprites and portraits. `townsfolk.md` suggests an order based on when each one first appears.
- **Names.** I named the capital (Lumenhall), the antagonists and about seventy others. All are placeholders until you say you like them, though Chapter 2's (Lisle, Percy, Calloway, Gaunt, Thessaly, Bram, Soot) are now in the live game.
