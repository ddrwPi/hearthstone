import { createRequire } from 'node:module';
const { createCanvas, loadImage, GlobalFonts } = createRequire(import.meta.url)('@napi-rs/canvas');
import { existsSync } from 'node:fs';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { INTRO_ART, createIntroPainter } from '../../../src/art/intro.js';

const font = '/System/Library/Fonts/Supplemental/Georgia Bold.ttf';
if (existsSync(font)) GlobalFonts.registerFromPath(font, 'Georgia');
const root = resolve(import.meta.dirname, '..');
const frames = await Promise.all(
  INTRO_ART.map((key, i) => loadImage(resolve(root, i < 10 ? 'anime-v1' : 'anime-full', 'frames', key + '.png'))),
);
const width = 1920;
const canvas = createCanvas(width, (width * 9) / 16);
const frame = createIntroPainter(canvas, frames, createCanvas(1672, 941));

for (let i = 0; i < 54 * 24; i++) {
  frame(i);
  if (!process.stdout.write(canvas.data())) await once(process.stdout, 'drain');
  if (i % 120 === 0) console.error('frame', i);
}
