#!/bin/sh
# Rebuild the opening cels with ImageMagick 7 and libwebp's cwebp.
set -eu
cd "$(dirname "$0")"
out=../../../public/intro
mkdir -p "$out"

# Keep the full composition aligned with the canvas coordinates, even on
# source frames whose aspect ratio differs from 16:9 by a pixel.
for cel in \
  01-highfire 02-sundering 03-grip 04-witnesses 05-blink 06-gust 07-settle \
  08-chaos 09-road 10-rift 11-hound 11a-prowl 12-strength 12a-before \
  13-rescue 14-marks 15b-palm 16-ranks 17-station 18-wealth 19-worth \
  20-steps 21-registry 22-summons 23-emberhollow 24-gate
do
  case "$cel" in
    0*|10-*) src=../anime-v1/frames ;;
    *) src=frames ;;
  esac
  magick "$src/$cel.png" -filter Lanczos -resize '1440x810!' png:- |
    cwebp -quiet -q 88 -m 5 -sharp_yuv -o "$out/$cel.webp" -- -
done
