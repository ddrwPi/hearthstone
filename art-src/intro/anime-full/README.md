# Hearthmark opening

The 54-second film runs at 24 fps. The New Game sequence and the standalone MP4 share the camera moves, animation and shot boundaries in `src/art/intro.js`. Characters seen before the line “You Awakened” are historical bystanders and workers. From that line onward, keep player identity open. Use the repaired doorstep, Registry, summons and empty village approach. The first in-story view of the hero belongs to the player’s selected sprite at the west gate.

## West Gate

The standalone film ends on a fade. In New Game the town loads beneath the last illustrated shot at 52.5 seconds. Once the last caption clears, the two painted braziers dissolve into the live ones. The camera turns from the road to the selected hero and reaches the current follow view in 3.9 seconds. The shot in `src/ui/westGate.js` is relative to the town’s starting position. If the road or pillars move, check the alignment from that spot.

`Hearthmark-west-gate.mp4` is a 24 fps preview from the game. It starts on the summons and follows a sample character through the opening encounter. The preview advances the dialogue with keyboard input. In play, the player sets the pace.

## Source art

The ten approved opening cels are in `../anime-v1/frames`. The new cels and built-in image generation prompts are in `frames`. The first assay drawing, `15-assay.png`, is reference material. The film uses the corrected `15b-palm.png`. The in-game asset list is `INTRO_ART` in the painter.

## Soundtrack

The two instrumental cues and 13 sound effects came from ElevenLabs. See `elevenlabs/manifest.json` for the selected takes, generation IDs and prompts. The source clips live beside that manifest. Regenerating the mix uses those files locally and spends no credits.

`mix.py` places the seven existing voice recordings and the effects on the film timeline. The first fracture starts at 3.4 seconds, the paw hits water at 13.75, and the second music cue leads into the village reveal at 48.46. The master contains the original narration. `Hearthmark-music-and-effects.mp3` is a listening copy with the voice muted and playback level raised.

The game starts `public/intro/score.mp3` and `public/intro/fx.mp3` once on the narration clock. Seeking moves all three together. The music slider controls the score. The effects slider controls both the effects and the voice, as elsewhere in the game.

## Regeneration

- Run `./pack.sh` with ImageMagick 7 and cwebp to regenerate the game’s WebPs.
- To recreate the standalone film, run `./export.sh` in this folder with Node 22 or later, FFmpeg with libx264, Python 3 with NumPy and SciPy, and `@napi-rs/canvas@1.2.1` available to Node. A separate dependency directory can be supplied with `NODE_PATH`. No export tools are required to run the game.
- To rebuild only the audio, run `python3 mix.py` here. Copy the resulting `score.mp3` and `fx.mp3` to `public/intro/` when updating the game. Use `mix.wav` for the standalone movie.
- After any dialogue edit, keep `narration.srt`, `src/data/introCaptions.js` and the seven cue starts in `src/ui/intro.js` and `mix.py` aligned. Run `node tools/checks/intro.mjs` from the project root.

