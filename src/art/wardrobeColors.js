// Skin, hair, weapon steel and cloth can share a hue. These are the actual
// cloth and accent swatches in the two separately quantized sets of drawings.
// The order in each group runs from the deepest fold to its lit edge.
const fabrics = {
  hero: [
    ['211634 27203e 322b53 3c4069 4c5276 626a91', '64172c 821b31 a51e36 bf2437 d8313d e34443 ef4541 ff6949'],
    ['3a1835 4a2545 572a47 5f2951 553352 6d334d 754b6a 8c556c', '4c0d2e 661936 731837 891a3c 901b44 912846 a71e49 a3273e a72848 b5304e c93351 c83753 d23467 d9485b dc5061 e24f5e e24e61 e35562'],
  ],
  hero_frost: [
    ['2c2b3f 373a4f 404b62 5a4b62 5d5d74', '7b4f65 905e71 936a7b b08692 bc969d cdabad d9b2b3 eac2b8 e8c5c3 ebcec8 f3d3cd f7dace f9e1d6 fbece3'],
    ['35233b 382945 3a334d 50455b 575069 686479', '88566a 92556f 986679 a76778 ab7189 a97787 b67988 b38991 b98895 c58b96 c7959b ca9aa3 d39aa5 d7a7aa d3a9ad dcb4b5 e6b9b7 eac3bd ecc7c3 f4cbc5 ecd1d0 f8d5ca f9dbd3 fce4d8 fae7d4 f7e8e0'],
  ],
  hero_ranger: [
    ['37292d 3b3231 513d3b 564d3e 655542 6d6248 88694d', '471d28 55272e 60292d 6b3131 793433 78413f 8b4a40 974e40 a75343 b66c4f ca7350'],
    ['39242b 3a2732 4d322e 493537 58453c 594847 6a5646 765948 79634a 786453 916951', '461b29 511925 57252c 672b35 6b2c30 773739 843b3b 8f3b3c 883c43 89433c 894644 94483d 974944 995548 a7553e a75749 ac574e b86855 c97357'],
  ],
  hero_ember: [
    ['5e1e29 772b30 882e32 993735 b23c34 b94e3b ca4c35 d04f37', '9f5641 b15e44 c06b49 d37c50 e4925c e4a370 fab85e f6c88a fadaaa'],
    ['561b2a 6a1b31 881b37 762a36 903137 8e3945 ad3838 a93547 af4a3b c43d41 c94a3a d0513b ca5348', 'a95647 b5653d b9644a ca6d3d d58752 ea9558 f9af5c fbb665 f3a972 f9c797 fcd6a9'],
  ],
  hero_duelist: [
    ['450e26 56142b 561a2a 6e1a31 782433 892437 96273a 9f293c a8353f', '9d4d3f ac6651 be624b c88461 dfaa88 f6b56e fbc47d fadbb0 fcebc8'],
    ['370c25 46131d 52142f 56182b 66172e 681834 771a37 871c3b 772937 87263b 911c46 962e3d 923143 a72b43 a7303d ae3546', 'a74c3d a95649 b7584a c76955 d9845a d38d72 e99668 e3a36f f5a66b fab778 f9c974 fdc47d fdc786 fdd497 f8dfb5 f8decb'],
  ],
  hero_rose: [
    ['3d2b3c 5a4150 675d74 8d8598 8d94b3 9a97aa', '8e605d a4675c c18167 c0897f c2978c ddad91 f2bb89 f2cdb6 fbe2c5 feefd4 fdf3df'],
    ['4b3042 51314b 605468 6f526e 745c84 796a87 8c758e 8e739c 938899 998fa9 ab96a8', '98635c b36f6b b98478 c88679 cc948c d79888 d3a594 d9a697 e6aa96 edae91 f6b898 fac598 fad5b8 fde6cb feebd3 fef1d7'],
  ],
};

// Seven ink-to-highlight steps let trim, embroidery and plate use the same dyes.
const ramps = {
  Crimson: '290e21 53152f 81223c b33147 d54a59 f17665 ffc294',
  Honey: '341628 723028 9c4d2a c77a31 e8a443 f6d975 fff0bc',
  Moss: '171621 26302c 384835 5d7444 889e55 bacc78 f4e8b1',
  Tide: '0f1224 17303c 1e4d54 267376 42a699 83d5b2 d0f3d2',
  Lapis: '111127 202447 2d416b 39659b 5891cb 87c1ec d5e7ff',
  Iris: '1b1029 392043 52316c 724f9b 9c70be ce9dd8 f1d3ef',
  Rose: '321327 672442 9a4061 c75976 e78293 ffafa8 ffe0c4',
  Chestnut: '210f20 45202c 68332b 904533 b9693d db985d ffdda1',
  Ash: '14101f 221e2f 302f42 414357 61667e 9197ad d2cfdf',
  Pearl: '292037 4c4057 77667a ab9897 d7beb1 f0dcc5 fff6e0',
  Steel: '131127 25263e 424761 697591 99abc3 cbdcea fffff0',
  Bronze: '201527 3c2a30 6b4636 91623d b78d52 eec875 fff0b0',
};
const rgb = (s) => Number.parseInt(s, 16);
export const DYES = Object.fromEntries(Object.entries(ramps).map(([name, row]) => [name, row.split(' ').map(rgb)]));

export const GARBS = {
  traveler_garb: {},
  riding_tunic: { cloth: 'Moss', trim: 'Honey', pad: 'cape' },
  winter_shawl: { cloth: 'Crimson', trim: 'Pearl', pad: 'fur' },
  leather_vest: { cloth: 'Chestnut', pad: 'leather' },
  iron_mail: { cloth: 'Steel', pad: 'plate' },
  scale_coat: { cloth: 'Moss', trim: 'Bronze', pad: 'scale' },
  warding_mantle: { cloth: 'Iris', trim: 'Lapis', pad: 'silk' },
};

// Partial coverage on edge pixels keeps the ink and the drawing's warm reflected light.
function mix(a, b, k) {
  const channel = (shift) => Math.round((a >> shift & 255) * (1 - k) + (b >> shift & 255) * k);
  return channel(16) << 16 | channel(8) << 8 | channel(0);
}

export function fabricMap(id, work, cloth, trim) {
  const swatches = fabrics[id]?.[Number(work)];
  if (!swatches) return null;
  const map = new Map();
  for (const [part, ramp] of [cloth, trim].entries()) {
    if (!ramp) continue;
    const colors = swatches[part].split(' ').map(rgb);
    for (const [j, src] of colors.entries()) {
      const shade = 0.8 + 4.35 * j / (colors.length - 1), i = Math.floor(shade);
      const color = mix(ramp[i], ramp[i + 1], shade - i);
      map.set(src, { part, color: mix(src, color, 0.93) });
    }
  }
  // The front scarf's hand-drawn trailing end uses its own red fold shades.
  if (id === 'hero' && !work && trim) {
    for (const [src, match] of [[0x70172e, 0x64172c], [0x681633, 0x64172c], [0x971a32, 0x821b31],
      [0x9c1c32, 0xa51e36], [0xc1273a, 0xbf2437], [0xea3b3b, 0xef4541]]) map.set(src, map.get(match));
  }
  return map;
}
