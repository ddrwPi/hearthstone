# Hearthmark sound effects

The game uses 197 playable takes built from [ElevenLabs Sound Effects v2](https://elevenlabs.io/app/flows/kBU6A3xV7kGpMji55XMr) for 139 cues, plus five environmental loops. The ten [effects banks](public/sfx) and five [ambient recordings](public/ambience) total about 3 MB. The game needs no ElevenLabs credentials. The offline build includes the recordings.

| Bank | What plays |
| --- | --- |
| Interface | Cursor, confirm, back, error, dialogue, save, equipment, dice, item and coin pickups, objectives and progression. |
| Town | Bell, anvil, carriage horn, tavern clinks, bird calls, wings and pond splashes. |
| World | Stone, wood, grass and dirt footfalls, skids, building, cairns, healing, fire, portals, tremors and story effects. |
| Weapons | Nine equipped weapons, bare hands, Jessamy’s halberd and Rhea’s lance. Swings alternate takes and follow the combo timing. |
| Arts | Five Arts, Riposte’s counter, both forms of Beacon, Kindle, dodges, player reactions and critical hits. |
| Watch-fire | A stereo fire whoosh that follows the spin as the circle forms. |
| Foes | Attacks, reactions and defeats by species, the training dummy, and the Warder, Flanker and Rooter attacks. |
| Boss | The Warden’s awakening, four moves, enrage, impact and collapse. Each named hunt, wild guardian and gate guardian has a separate attack. |
| Team | Six companion techniques and the three friendship embers. |
| Trade | Gathering, gardening, fishing, cooking, crafting, salvaging, forging, brewing and charm. |

## Playback

[The effects player](src/core/effects.js) decodes the interface sounds during startup so the first click has feedback. The first audio gesture unlocks playback and loads the other banks. If an effect is unavailable, the action stays silent. A later action retries a failed download. This keeps a late hit from playing over the next attack.

[Town life](src/systems/townlife.js) selects the outdoor loop by time and weather. Rain replaces the dry outdoor sound in town and also plays on rainy woodland maps. A separate loop follows distance to the plaza fountain. You can hear the Grand Tavern through its door in the evening when the Leisure District is open, and more clearly inside. The loops fade under dialogue and combat. The Effects slider controls all of these sounds and voice clips. Music has its own slider.

The sword swish starts when the arc appears after the wind-up. Each blade has its own texture over a close pass and a wider rush of air. The packer mixes these into each take so a swing uses one playback voice. Rift Slash layers rapid electric chirps over snapping arcs during the dash. The charge fades as the wide cut appears, leaving a short discharge and a steel ring. Long Cut keeps the same pitch, and hitting a wall releases the charge early.

Watch-fire starts when the player casts it. The rush sweeps right, then left, and peaks 420 ms after the cast. A few sparks trail off by 1.08 seconds. The [stereo mix](tools/pack_watch_fire.py) combines the two Ember Bolt takes and the underlying Beacon recording with filtered noise and ember snaps. The older tinder ignition remains a supporting layer in Beacon only.

The enemy determines the impact or defeat sound. Named variants keep the reaction of their species, with a pitch change. Enemy and companion sounds follow distance and stereo position. One sweep can hit a whole pack, so the player limits simultaneous reactions and suppresses repeated copies of the same cue within 55 ms. Damage over time stays quiet until a foe falls.

## Updating recordings

[The take list](tools/sfx_takes.json) gives the ElevenLabs generation IDs for each cue in playback order. The entry `mix:watch-fire` tells the packer to build the stereo sweep from the prepared recordings. The [packer](tools/pack_sfx.py) reads the original MP3s from a directory with one file per generation, named `<generation_id>.mp3`. It trims silence, matches short-term levels, mixes supporting sounds, and writes the banks and [timing index](src/data/sfx_index.js) together. Commit the index with the audio whenever the timings change.

Include the supporting recordings listed in `SWISHES`, `RIFT_LAYERS` and `BEACON_IGNITION` in the originals folder. [The ambience packer](tools/pack_ambience.py) lists the five loop generation IDs, blends their seams and sets individual loudness targets. Both packers use Python 3, NumPy and FFmpeg with libmp3lame. Ordinary builds use the checked-in MP3s.

```sh
python3 tools/pack_sfx.py /path/to/originals
python3 tools/pack_ambience.py /path/to/originals
python3 tools/repack_audio.py
npm run check:sfx
npm run build
```

## File size

After mastering, [the optional repacker](tools/repack_audio.py) uses [go-mp3packer](https://github.com/W-Floyd/go-mp3packer/tree/f063f91dcf9221e284842900323920864520f801) with `-n` to remove unused MP3 frame space. Put its `mp3packer` executable on your path before running the script. The script replaces a file only if it shrinks and FFmpeg decodes it to exactly the same samples. It covers music, ambience and effects. The offline build includes only the finished MP3s.
