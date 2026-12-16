# Hearthmark voice cast

Generated 2026-12-10 with the ElevenLabs connector, model `eleven_v4`, one take per line. Every line was then regenerated with v4 emotion tags (`[nervous]`, `[whispers]`, `[pause]` and so on, stacked and with CAPS emphasis). The tags are only in the text sent to ElevenLabs, not in the game's dialogue text. The connector has no stability ("Creative") slider, so tags and punctuation are the only expression controls.
Clips are in `public/vo/` (68 MP3s, 7 MB). `src/data/vo_index.js` maps `"speaker:text"` to each clip
and is hooked in at `src/main.js` (dialogue) and `src/ui/title.js` (opening narration).

I picked voices from each premade voice's name and description. I cannot hear them, so audition
the clips and tell me which to swap.

| Speaker | ElevenLabs voice | voice_id | Why | Lines |
|---|---|---|---|---|
| narrator (INTRO and scene narration) | George, warm captivating storyteller (British) | JBFqnCBsd6RMkjVDRZzb | storyteller register | 14 |
| system (Hearthmark voice) | River, relaxed neutral | SAz9YHcvj6GT2YYXdXww | detached, unlike the narrator | 12 |
| mira | Jessica, playful bright warm (replaced Sarah, EXAVITQu4vr4xnSDxMaL, who read as robotic) | cgSgspJ2msm6clMCkdW9 | flustered, warm assessor; the most heavily tagged lines | 15 |
| sable | Lily, velvety actress (British) | pFZP5JQG7iQjIQuC4Bku | cool, guarded A-rank | 10 |
| garrick | Adam, dominant firm | pNInz6obpgDQGcFmaJgB | gruff blacksmith | 7 |
| lio | Laura, enthusiast with a quirky attitude (replaced Jessica, cgSgspJ2msm6clMCkdW9) | FGY2WhTYpPnrIDTdsKH5 | nervous, expressive herbalist (`story/README.md` writes Lio as she, a placeholder until confirmed). Lines use v4 emotion tags such as `[nervous]`, `[delighted]`, `[softly]`, `[warmly]`; the tags are not in the game text | 5 |
| tobin | Bill, wise mature (old) | pqHfZKP75CvOlQylNhV4 | elderly provisioner | 5 |
| player | none | n/a | silent protagonist | 0 |

## What is voiced
- All of `INTRO`, every narrator and system line in `SCENES`.
- Mira, Sable, Garrick, Lio and Tobin lines from the main scenes (assessment, tremor_brief, sable_meet, warden_defeated, rank_up), the side quest offers and turn-ins, and the 3-heart event scenes.

## Not voiced
- 8 lines containing `{name}` (the player's chosen name), e.g. Mira's "Welcome ... You must be {name}". Playing them would need either a recorded name or a generic version.
- Player lines, everyday talk (now in `src/data/talk/`), barks, and shop or UI text.
- Everything written after Chapter 1: Chapter 2, the talk system's lines, supper, and every heart event other
  than the four voiced 3-heart scenes (Mira, Garrick, Lio, Tobin). New writing is text only for now. Never change
  the text of a voiced line: the index matches clips by their exact text.

## Regenerating or adding clips
Name a clip `<speaker>_<scene>_<NN>.mp3` (NN is the line's index in the scene array; see the header of
`tools/build_vo_index.mjs`), drop it in `public/vo/`, then run `node tools/build_vo_index.mjs`.
ElevenLabs account budget after this run: about 8,600 of 31,319 characters left this month (1 credit per character, tags included).
Source flow with every take: https://elevenlabs.io/app/flows/Sy5jahO1dmVEZ93AlWql
