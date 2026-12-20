#!/bin/sh
# Split each 4x3 source atlas into icons named for the game IDs. Requires ImageMagick 7.
set -eu
dst=public/sprites/skills
mkdir -p "$dst"

row() {
  source=$1 top=$2 bottom=$3 col=0
  shift 3
  for id in "$@"; do
    magick "art-src/skills/$source.png" -crop "362x$((bottom-top))+$((col*362))+$top" +repage \
      -fuzz 8% -trim +repage -filter Lanczos -resize 90x90 -gravity center -background none \
      -extent 96x96 -strip -quality 94 "$dst/$id.webp"
    col=$((col+1))
  done
}

# The last row of the Arts sheet sits a little above the nominal grid line.
row arts   0   355 rift_slash ember_bolt watch_fire ember_riposte
row arts   355 705 hearth_ward cyclone beacon locked
row arts   705 1086 kindled_edge unbroken banked_coals ember_heart
row skills 0   362 swordplay arcana endurance athletics
row skills 362 724 foraging fishing gardening cooking
row skills 724 1086 crafting charm attack dodge
