#!/bin/sh
# WORLD_PLAN step 4e: copy the downloaded folk art into art-src/folk and make the game's sheets and portraits.
# usage: sh art-src/folk/process.sh <id> [--height N]
cd "$(dirname "$0")/../.." || exit 1
id=$1; shift
cp ~/Downloads/fk_${id}_grid.png art-src/folk/${id}_grid.png 2>/dev/null
cp ~/Downloads/fk_${id}_portrait.png art-src/folk/${id}_portrait.png 2>/dev/null
[ -f art-src/folk/${id}_grid.png ] && python3 -I tools/process_sheet.py art-src/folk/${id}_grid.png public/sprites/${id}.png --posed "$@" | tail -1
[ -f art-src/folk/${id}_portrait.png ] && python3 -c "
import sys, site; sys.path.append(site.getusersitepackages())
from PIL import Image
Image.open('art-src/folk/${id}_portrait.png').convert('RGB').resize((512, 512), Image.LANCZOS).save('public/portraits/${id}.png')
print('portrait public/portraits/${id}.png')"
