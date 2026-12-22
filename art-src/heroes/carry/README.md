# Carry animation

Open `carry.aseprite` and play a walk or sprint tag to preview one direction. The first 25 frames have one standing pose and four steps per direction. The last 40 have eight running poses per direction. Both sections use front, back, left, down-left and up-left order. The game mirrors the three left-facing groups and uses the Wanderer's timed idle for the face and torso.

Edit **Near arm** and **Far arm** to change the pose. The palms sit under the ends of the leather **Support**. In the front idle pose the fingertips are 33 pixels above the shoulders, close to the length of the resting arms. The far arm sits behind the head. Its fingertips sit on **Near arm** where they meet the support in profile and diagonal views. Keep the sloped cuff and the glove highlight continuous as the elbow moves.

The support's top edge is 30 pixels wide. Keep that width in sync with `SUPPORT` in `src/art/carryItem.js`. The game measures each loaded icon once to place its lower edge on the strip. **Coat and belt** fills in the profile where the lowered arm used to be. **Scarf** belongs to the Wanderer. The locked hero and cake layers are preview references. The game supplies the current outfit, gait and held item.

Use the six seven-color ramps in palette slots 1–42 for the coat, rolled sleeves, gloves, skin, piping and scarf. The wardrobe swaps those colors for the player's dyes. Each cel on the hidden **Registration** layer has a magenta origin and a cyan point where the item rests. Move the cyan point with the hands and the support.

After saving, run these commands from the project root to update the game and check the animation.

```sh
aseprite -b art-src/heroes/carry/carry.aseprite --script tools/pack_carry.lua
npm run check:work
```
