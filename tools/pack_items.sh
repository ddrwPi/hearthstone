#!/bin/sh
# Split the source sheets at their transparent gutters. Requires ImageMagick 7.
set -eu
dst=public/sprites/items
mkdir -p "$dst"

row() {
  sheet=$1 top=$2 bottom=$3
  shift 3
  # The stew bowl is wider than the other items in the first column.
  cut1=313 cut2=627 cut3=937
  if [ "$1" = turnip_stew ]; then cut1=338 cut2=639; fi
  if [ "$1" = riding_cloak ]; then cut2=618 cut3=947; fi
  if [ "$1" = linen_wraps ]; then cut3=918; fi
  left=0
  for right in "$cut1" "$cut2" "$cut3" 1254; do
    if [ "$1" = - ]; then break; fi # unused cells at the end of a row
    magick "art-src/items/$sheet.png" -crop "$((right-left))x$((bottom-top))+$left+$top" +repage \
      -fuzz 8% -trim +repage -filter Lanczos -resize 90x90 -gravity center -background none \
      -extent 96x96 -strip -quality 94 "$dst/$1.webp"
    left=$right
    shift
  done
}

row gear 0 312 sun_circlet guard_helm ranger_hood riding_tunic
row gear 312 618 linen_wraps hide_gloves gauntlets winter_shawl
row gear 618 931 riding_boots greaves fur_boots -
row gear 931 1254 riding_cloak silk_cape royal_cape -

row armory 0 310 rusty_sword honed_sword iron_sword fang_sword
row armory 310 626 chaos_blade oak_staff duellist_edge dawnbrand
row armory 626 937 guard_sabre old_guard_sabre traveler_garb leather_vest
row armory 937 1254 iron_mail scale_coat warding_mantle aegis_heart

row treasures 0 317 ember_ring swift_charm seer_band bond_locket
row treasures 317 630 corroded_trinket relic relic_rift gilded_idol
row treasures 630 935 old_coin pottery_shard gold potion
row treasures 935 1254 ether strong_draught steadier night_eye

row supplies 0 314 wood stone iron_ore chaos_shard
row supplies 314 619 herb thornbud moonpetal slime_gel
row supplies 619 936 hound_fang warden_core bram_lantern bram_chess
row supplies 936 1254 berry flour egg honey

row pantry 0 319 minnow trout koi grilled_fish
row pantry 319 633 turnip turnip_seed herb_seed moon_seed
row pantry 633 926 honey_cake hearth_pie bread berry_jam
row pantry 926 1254 turnip_stew herb_tea ale cider
