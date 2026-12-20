# Hearthmark score

These twelve instrumentals came from [ElevenLabs Music v2](https://elevenlabs.io/app/flows/kBU6A3xV7kGpMji55XMr). The game ships with 48 kHz stereo loops mastered at 160 kbps and [repacked without re-encoding](SOUND_EFFECTS.md#file-size). Each cue measures about −19.5 LUFS, with the quieter pieces near −20.5 LUFS. The game plays them locally and needs no ElevenLabs credentials.

| Title | Loop | Where it plays | ElevenLabs generation |
| --- | --- | --- | --- |
| Emberhollow | [hearth.mp3](public/music/hearth.mp3) | Daytime in Emberhollow | `hIm68T72NugQxrgyYV92` |
| Ashes and Hearth | [title.mp3](public/music/title.mp3) | Title, roof raising, Rank E and gate clears | `t8mmOJBlKS75pTyYCwtI` |
| A Second Place | [home.mp3](public/music/home.mp3) | Home, nights in town and Wren's walk back | `XtSod43tkHgbCINwqpy5` |
| One More Round | [tavern.mp3](public/music/tavern.mp3) | Grand Tavern before the fires fail | `jL5MeMV5JMo4IlQSBffv` |
| The Whisperwood | [forest.mp3](public/music/forest.mp3) | Whisperwood and Deepwood exploration | `R4Q6kpV3d4TzhUHVOWVm` |
| White Cloth | [search.mp3](public/music/search.mp3) | First tremor and the search for Wren | `F5Q5ZSByCNswEpC2WOMX` |
| The West Gate | [battle.mp3](public/music/battle.mp3) | West gate, active combat, trials and the rescue at the log | `h8BLqpzUd4EUwAHFvHXw` |
| Ten Years at the Door | [boss.mp3](public/music/boss.mp3) | Rift Warden, gate guardians and Old Brindle | `KdLnmtAWsynSW3zqJHcW` |
| Violet Glass | [rift.mp3](public/music/rift.mp3) | The Rift, gate dungeons and the pit | `JAFRgX1WTbj6abQAGZyk` |
| Your Move, Tobin Reed | [memory.mp3](public/music/memory.mp3) | Opening narration, the Warden's release, Bram and Tobin | `2luEq9fBsEURTBmhCTUo` |
| In the Ledger | [bureau.mp3](public/music/bureau.mp3) | Assay, audit, Auction House and Lisle's arrival | `B6MUb3AsY7nMKV4j6Ym5` |
| Seven Fires Out | [frost.mp3](public/music/frost.mp3) | Cold spots, unlit cellar and the cracked ward | `T52Fwsz9lJrw0CdQhizq` |

## Scoring a scene

[The score selector](src/systems/score.js) resolves the music as the player moves, fights or reads. Add a scene key to `sceneMusic` to score a conversation. To change cues within a scene, place `{ fx: 'music:home' }` before the line where the change belongs. The cue clears when the dialogue finishes. For a change that spans several conversations and movements on stage, use `{ set: 'music', to: 'home' }` in the stage directions. The stage clears its flags when it exits.

[The player](src/core/music.js) loads cues on demand, crossfades them on the game's audio clock and keeps the last two loops decoded. The Music slider controls all cues. Voice clips use the Effects slider. The score drops to 72% while reading and 42% under voice acting.

Run `node tools/checks/music.mjs` to check the cue files and story transitions.
