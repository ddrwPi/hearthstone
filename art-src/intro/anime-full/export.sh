#!/bin/bash
# Standalone master only. The game draws its own frames from public/intro.
set -eu -o pipefail
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 mix.py ../../.. "$tmp"
node render.mjs | ffmpeg -loglevel error -y \
  -f rawvideo -pix_fmt rgba -s:v 1920x1080 -r 24 -i - -i "$tmp/mix.wav" -i narration.srt \
  -map 0:v:0 -map 1:a:0 -map 2:s:0 \
  -vf "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+lanczos,format=yuv420p" \
  -c:v libx264 -profile:v high -level 4.1 -preset fast -crf 15 -tune animation -g 48 \
  -color_primaries bt709 -colorspace bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 224k -ar 48000 -c:s mov_text -disposition:s:0 0 \
  -metadata:s:s:0 language=eng -metadata:s:a:0 language=eng -metadata:s:s:0 handler_name="English narration" \
  -metadata title="Hearthmark | The Sundering" -metadata comment="Hearthmark original anime opening • ElevenLabs score and sound design" \
  -movflags +faststart "$tmp/Hearthmark-intro.mp4"
node captions.mjs "$tmp/Hearthmark-intro.mp4"
mv "$tmp/Hearthmark-intro.mp4" .
mv "$tmp/Hearthmark-music-and-effects.mp3" .

