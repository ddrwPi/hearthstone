# Prompt for the build session

Paste everything below the line into a new session opened in this project.

*Status, 2026-12-18: steps 0 to 4g of `WORLD_PLAN.md` §10 were built on 2026-12-16 and 17; the next in that
order is step 5, the East Road. The roster is 23 women since the trim of 2026-12-17
(`story/roster_trim.md`).*

---

You are picking up Hearthmark (this folder) to build what was planned on 2026-12-15: a bigger world with
things to do in it, townsfolk who feel alive, a team of other Awakened, and love interests. Drew's words
were "ok we need to build it out".

## Read first, in this order

1. `WORLD_HANDOFF.md`: where things stand, what Drew confirmed and what he has not, what exists in the code
   with file and line references, how to run and test.
2. `WORLD_PLAN.md`: the plan. Section 10 is the order of work; section 12 is what Drew decided.
3. `story/love_interests.md`: the women (24 when this was written, 23 since the trim), with full lore for the
   new ones.
4. `story/README.md`, then whichever story file the step in hand touches.
5. `CHAPTER2_PLAN.md` §10, "Where this meets the world plan": two order clashes and where the new women
   would fit into the built Chapter 2.
6. `REVISIT.md`, the section "Across the whole town".

## The job

Build the plan in the order of `WORLD_PLAN.md` §10, one step at a time, starting with step 0 (stair and lane
rules in the map builder, the map check, the Whisperwood's south-west flight, and depth for outdoor props).
Each step must leave the game playable and better than before. Do not start a step until the one before it
is verified.

A step is done when all of these hold:

- You have walked through it in the running game on the test save and taken a screenshot that shows it.
- The map check passes for every map, and `npx vite build` and `npm run lint:talk` pass.
- An old save still loads. New save fields get defaults on load (`src/systems/save.js`), as the house's did.
- It works on the phone layout (`?touch=1` at 874 × 402) and the desktop layout is unchanged.
- `REVISIT.md` has a new section listing every shortcut, guess and placeholder from the step.
- `WORLD_PLAN.md` §10 shows the step as built, with the date.

Then tell Drew in a few lines what now exists and how to see it, and carry on with the next step.

## What the plan does not yet contain

The plan says what to build and why. These are missing, and are yours to supply as each step needs them.
Write them into `WORLD_PLAN.md` beside the step they belong to, not into new documents.

- **No technical design.** There are no data formats or save fields for areas, land states, cold hearths,
  the scene pool, whereabouts, work spots, companions, growth or courting. `HOUSE_PLAN.md` §7 shows the
  level of detail that worked for the house: files touched and save fields named, per step. *Each built step's
  is now in `WORLD_PLAN.md` §10 ("Step N as built").*
- **No numbers.** Costs, chances, how much a held area is worth in Hearth Power, companion health and
  damage, how fast a scene's chance climbs. Pick sensible values and list each one in `REVISIT.md` as a guess.
- **Unwritten content.** The 49 Hearth Fragments have sources in `story/mysteries.md` but no text. The
  areas have no named ruins, guardians, lookout lines or secrets yet. The eight side stories named at the
  end of `story/love_interests.md` are titles only. Write what the step in hand needs, to the tone rules in
  `story/README.md`, and mark it as placeholder for Drew to rewrite. *Since built: three fragments, the ruins and
  names of the two woods, and the Whisperwood's lookout and secret (steps 1 and 3), all placeholders.*
- **The canon has not caught up.** `story/world.md` (map and place tables), `story/townsfolk.md` (the
  people table and "Who's close to whom"), `story/recruitment.md` (companions) and `story/side_stories.md`
  do not mention the new areas or people. Update each when the thing it describes is built, not before.
- **Creatures.** Six kinds in `story/world.md` are not in the game, and the plan adds a named "remnant" per
  area. None has a design, behaviour or art. *Since step 3 the Deepwood has one remnant, Old Brindle, drawn as a
  recoloured Rift Hound.*
- **Sound.** `src/core/audio.js` has a track per area type. New areas need one each.
- **Frame rate.** `REVISIT.md` records the town at the mid-50s. More maps and more people will cost more.
  Measure in a visible window before and after any step that adds either.
- **Things that wait on Chapter 2.** The lantern comes from the cellar in Chapter 2, drill needs the Academy
  open, and the East Road is where the Chapter 2 wagon arrives. *Chapter 2 has been built since this was
  written (2026-12-15, `CHAPTER2_PLAN.md`): the lantern, the Academy and the wagon stop exist now.* Chapter 3
  is not built. Where a step needs it, say so to Drew and build the part that does not.

If you find something else missing, add it to this list in the plan and deal with it the same way.

## Rules

- **Other sessions may be working in this folder.** The tree was clean at `c26a6c3` when this was written.
  Run `git status` before you start and before each step. Never revert, overwrite or tidy changes you did
  not make; if you find some in a file you need, ask Drew before editing it.
- **Commit, push and deploy only when Drew asks.** `npm run deploy` publishes to the live site.
- **Never touch Drew's save.** Test on `http://[::1]:5199/`, not `http://localhost:5199/`. A dev server is
  usually already running; do not start a second.
- **Art.** New drawn art goes through the ChatGPT style thread in Drew's Chrome and the scripts in `tools/`
  (your memory has the details). Ask Drew before each batch. Props are asked for from the front and about
  40 degrees above, and folded in `src/world/relief.js`. Unnamed townsfolk are drawn like the cast; nobody
  appears in the street before their art exists, and the character generator is not a stand-in.
- **Walkability.** Every stair flight keeps clear, visible ground round it. Lanes that lead anywhere are two
  tiles wide. The camera never turns, so tall things go north of walkable ground.
- **No voice-over** for anything new.
- **Adults only** as love interests. Wren and Pell never are.

## What needs Drew's word, and what does not

Drew confirmed five things (`WORLD_PLAN.md` §12). Everything else in the plan is Claude's draft that Drew
has seen in summary and told us to build. Build it as written. Do not stop to re-ask the items in
`WORLD_PLAN.md` §11 one by one.

Stop and ask only for these, and carry on with other work while you wait:

- Anything outward-facing or hard to undo.
- Each art batch.
- Before writing into the game any of the three forks that change a canon story (Nell and Rusk, Odessa and
  Hale, Prue and Hollis), or opening romance for a woman the plan held back.
- A choice the plan does not cover where the wrong guess would cost a step's worth of rework.

When you finish a step, or hit one of those, say plainly what was built, what was verified and how, and
what was skipped.
