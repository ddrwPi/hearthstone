#!/bin/sh
# Split the source atlases into horizontal strips for the billboard renderer.
# Source gutters differ by row. Use one scale per creature so crouches stay low.
set -eu
dst=public/sprites/enemies
mkdir -p "$dst"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

frame() {
  # Crop, trim transparent margins, bottom-align the feet, then register the pivot.
  magick "art-src/enemies/$source.png" -crop "$1" +repage -channel A -threshold 60% +channel \
    -trim +repage -filter Lanczos -resize "$scale%" -gravity South -background none \
    -extent "$size${2:-+0+0}" "$tmp/$idx.png"
  idx=$((idx + 1))
}
strip() {
  magick "$tmp"/*.png +append -channel A -threshold 50% +channel -strip "PNG32:$dst/$1.png"
  rm "$tmp"/*.png
  idx=0
}
row() {
  source=$1 size=$2 scale=$3 idx=0
  name=$4
  shift 4
  for crop in "$@"; do frame "$crop"; done
  if [ "$source" = hounds ]; then
    # Append the four phases of the gallop. Lift the two airborne frames.
    source=stride
    case "$name" in
      hound) y=0 height=300 ;;
      brindle) y=300 height=295 ;;
      greymaw) y=595 height=292 ;;
    esac
    frame "448x$height+0+$y"
    frame "442x$height+448+$y"
    frame "426x$height+890+$y" +0-5
    frame "458x$height+1316+$y" +0-8
  fi
  strip "$name"
}

# Columns: idle, moving, wind-up, strike.
row small 66x52 18 mote 362x340+0+0 362x340+362+0 351x340+724+0 373x340+1075+0
row small 76x68 21 thorn 362x360+0+340 362x360+362+340 351x360+724+340 373x360+1075+340
row small 68x68 19 wisp 362x386+0+700 362x386+362+700 351x386+724+700 373x386+1075+700
row hounds 114x68 24 hound 433x286+0+0 462x286+433+0 438x286+895+0 441x286+1333+0
row hounds 114x68 24 brindle 433x287+0+286 462x287+433+286 438x287+895+286 441x287+1333+286
row hounds 114x68 24 greymaw 433x314+0+573 462x314+433+573 438x314+895+573 441x314+1333+573
row cragback 110x86 15 cragback 685x500+0+0 717x500+685+0 685x622+0+500 717x622+685+500

# The Warden's blade changes sides. Center the boots, leaving space for the overhead slam.
source=warden size=320x204 scale=40
frame 507x462+0+0 +19+0
frame 501x462+507+0 +1+0
frame 528x462+1008+0 -30+0
frame 552x562+0+462 +14+0
frame 456x562+552+462 -13+0
frame 528x562+1008+462 -16+0
strip warden
