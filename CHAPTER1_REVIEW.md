# Chapter 1 review: story and gameplay

2026-12-18. No spoilers past Chapter 1. Scenes are named, not quoted.

**This reviews Chapter 1 as it was before the rebuild.** `HOOK_PLAN.md` answers it and was built the same day,
so the findings below are a record of why the chapter changed, not of how it plays now.

## Verdict

You are right that it is flat, and the cause is structural, not the writing or the art.

- **Story:** Chapter 1 is a premise and a twist with nothing between them. Nobody treats you as an F-rank, nothing is lost to the rift, and the three friends are a checklist. The twist at the end is good, but the player has been given no reason to care by then.
- **Gameplay:** there are about twenty systems and each is thin. The story uses almost none of them, the one goal the fiction promises (rank) stops moving after E, and the things you can work toward are not shown on screen.

## What I looked at

- The script and quests (`src/data/story.js`), the story bible, the talk files for the main five, and the systems for stats, rank, house, items, enemies, gates and the story clock.
- A new game on the `[::1]` test save: the intro, the spawn, the assessment and the three first meetings. The test save was backed up and put back (Soren, day 151).
- **Not done:** a full timed playthrough. The pane ran at about a quarter speed in the background, so the times below are worked out from quest sizes and distances. I did not fight the Warden or test on the phone.

## What already works (keep)

- The look, and the combat base: combo, dodge, Kindle, the Art forks.
- The scene outside the rift and the rank-up at the desk. The reversal lands.
- The town after the fact: dated talk beats, the daily tremor that stops everyone, people reacting to news.
- The choice about the Warden's Core. It is the only real decision in the chapter.

## Why Rune Factory keeps people playing, and where Chapter 1 stands

| What hooks | Rune Factory 4 | Hearthmark Chapter 1 |
| --- | --- | --- |
| An incident in the first five minutes | You fall out of the sky, are taken for someone else and handed a job | Seven lines of history on a black screen, then you are standing in a street |
| You are needed at once | The town gives you a role and a request a day, each with a reward | A house and a stipend, and no one asks anything of you until the tremor |
| People arrive as characters | Each one gets a small scene with a joke and a want | Garrick, Lio and Tobin share one template greeting (`src/systems/bonds.js:87`) |
| Fighting feeds the town | Each boss becomes a neighbour | The rift closes and nothing in town changes that you can walk up to |
| Something ripens tomorrow | Crops, requests, festivals, birthdays on a calendar | Crops only. No festival falls in the first week and there is no calendar screen |
| Small dings that mean something | Every skill level cuts a cost or opens a recipe | Ten skills give +1 to a stat every two levels. One perk exists (Angler) |
| New place, new material, new gear | The loop that carries the whole game | The best forged sword needs the Chapter 1 boss's core, so the chase ends as the chapter does |

## Story findings, most serious first

1. **F-rank costs nothing.** The intro says rank is station, wealth and worth. Then Mira apologises, gives you a house, and three people welcome you. The "weakest rises" story needs a bottom to rise from. Only Sable looks down on you, for three lines, at the end.
2. **The System explains itself at once.** Within ten seconds of the F it says what the Mark is and how it grows. The two questions the chapter raises are answered before the player can wonder. After that the same voice gives tutorial tips, which costs it its mystery.
3. **The rift takes nothing.** The first tremor happens in the line that mentions it. No one is hurt, no field is lost, and the first enemies are six of the simplest creature. The rift is closed before there is a reason to fear it.
4. **The cast is not in the plot.** The three friends are "talk to" objectives and then three fetch requests. None of them warns you, comes with you or stands in a scene when you come back. The climax belongs to a stranger. The theme is power from bonds, and no bond matters at the rift.
5. **The hero wants nothing.** "The transfer from the capital" and a father's sword in an item description. There is no reason to stay and nobody to prove wrong.
6. **The pacing is upside down.** Five quests and about 45 lines, roughly 20 to 30 minutes, so it can be finished on day 1 or 2. Chapter 2 cannot open before day 8, which is over an hour of play with no story and no date given. The bible says Chapter 1 runs Spring 1 to 7. As built it runs a morning.
7. **The key scene is not staged.** The assessment is a portrait at an outdoor desk. No crystal on screen, no one assayed before you for contrast, no change of expression.

One limit on fixes: 68 lines are voiced (Chapter 1's scenes, the intro and the first heart scenes) and cannot be reworded. New scenes have to go round them, in text. The template greeting is not voiced.

## Gameplay findings

1. **Rank is frozen.** E is a quest reward, so Hearth Power (48 at the start, 150 needed) is never checked. Once Chapter 2 starts, D waits for Chapter 3, which is not built. The test save is at day 151, level 9, rank E. The number the game is named for cannot move.
2. **The ladder is hidden.** The Hearth Power breakdown is in a panel inside the Bureau. District costs are on gates you have to walk to. There is no screen that says "here is what you are building toward".
3. **Wide and thin.** 3 crops, 3 fish, 6 recipes, 9 crafts, 4 common enemies, 3 sword tiers. Each system is learned in a minute and then repeats.
4. **The verbs ask nothing.** Gathering is one key on a node. Farming is plant, water, wait, with no seasons, tools or quality. There is nothing to get better at with your hands outside combat.
5. **Farming does not pay.** A turnip bed nets 25 gold over three days. One bounty pays 110 to 260. The story hands you about 1,550 gold by the end of the chapter. The life-sim half has no economic reason to exist.
6. **The story does not need the life sim.** You can finish Chapter 1 without sleeping, planting, cooking or giving a gift. The Warden (760 HP) can be worn down at level 3 with the starting sword and potions. The two halves do not pull on each other.
7. **The first dungeon is one room.** A walk through the wood, then the boss arena. The gate islands already exist and are not used here.
8. **Combat opens narrow.** In Chapter 1 you have the combo, the dodge and one Art. Ember Bolt comes at Calling rank 3 and Hearth Ward at level 5, near the end.
9. **Bonds are slow and quiet.** Talking gives 15 points a day and a heart is 100, so the first heart event is weeks off without gifts.
10. **Stone is the real gate, and it is a chore.** The Timber House and five districts need 84 stone. A rock gives 1 or 2 and they come back daily. The wait is real, and the play inside it is walking a route.

## Your two questions

- **Too boring, too straightforward?** In Chapter 1, yes. Every objective is talk, fetch fifteen, kill six, walk, boss. Nothing asks for a decision before the core.
- **Too many or too few? Nothing to work to?** Both too many and too few: many systems, little in each. There are things to work toward (house tiers, districts, Calling ranks, hearts, held land), but the main one is frozen, none are on screen, gear tops out at the chapter's end, and gold runs out of uses.

## Fixes, by payoff for the work

**Small (text and data)**

1. Give Garrick, Lio and Tobin their own first meeting, four to six lines each, each with something they want and a reaction to the F.
2. Spread the chapter over the week with the story clock that Chapter 2 already uses: the tremors grow day by day and the rift opens about day 5. This makes the bible's "Spring 1 to 7" true and removes the dead gap.
3. Make F cost something small that E lifts. Keep the town warm and make the Bureau's rules cold: the board pays F-rank less, the Gate Quarter's notice says E and above.
4. End the chapter on a dated promise in the quest tracker, so the player knows what is coming and when.
5. Raise what crops pay, or lower bounties, until a garden is worth a morning.

**Medium**

6. Put the ladder on screen from day 1: the Assay as a checklist (a mended house, three bonds, a deed) that Chapter 1's quests fill in, with a System line and a reward as each bar fills. Every later rank gets the same page.
7. One scene where the rift takes something from someone you have met, before the mote hunt.
8. Stage the assessment: a crystal on screen, someone ranked before you, the room reacting.
9. Make the Crimson Rift two or three islands before the Warden, built from the gate pieces.
10. Let what you built show in the boss fight: hearts or the mended house give a visible second wind. This is the theme, played.

**Large**

11. Unfreeze the ladder between chapters: steps inside a rank, paid from Hearth Power, each with an unlock. Or build Chapter 3.
12. Deepen one loop before adding systems. The best candidate is Garrick's forge: each area gives a material, each material a weapon step, each step opens the next area.
13. A five-minute playable prologue where the player sees a rift and a ranked hunter before either is named.
