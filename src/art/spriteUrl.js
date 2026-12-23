// Where a drawn sprite is loaded from: spriteUrl('flora/oak_0') is public/sprites/flora/oak_0.png. The PNGs are what the
// art tools write and read. A build turns each into a lossless WebP, the same pixels in well under half the size, and
// ships those instead (vite.config.js, which also sets __SPRITE_EXT__).
const EXT = typeof __SPRITE_EXT__ === 'undefined' ? '.png' : __SPRITE_EXT__;
export const spriteUrl = (name) => `sprites/${name.replace(/\.png$/, '')}${EXT}`;
