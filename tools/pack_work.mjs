// node tools/pack_work.mjs hero [hero_frost ...] [--report] [--dry-run] [--partial]
// ImageMagick 7 handles PNG I/O. Each <hero>_{down,up,left}.png has four action rows and four poses.
// --partial leaves missing directions transparent. Use --output DIR for previews or --dry-run to write nothing.
// Optional art-src/heroes/work/pack.json (or --config FILE), with one-based pose numbers:
// {"hero":{"left":{"scale":1.02,"chop":{"dx":1,"3":{"feet":[795,917],"dy":-1,"scale":0.98}}}}}
// scale multiplies and dx/dy add at hero, direction, action and pose levels. feet is an absolute source
// pixel. A pose's optional box [left,top,right,bottom] replaces the automatic cut, right and bottom exclusive.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values: opt, positionals: heroes } = parseArgs({ allowPositionals: true, options: {
  input: { type: 'string', default: 'art-src/heroes/work' }, output: { type: 'string', default: 'public/sprites/work' },
  config: { type: 'string' }, report: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, partial: { type: 'boolean' },
} });
if (!heroes.length) throw Error('Usage: node tools/pack_work.mjs hero [hero_frost ...] [--report] [--dry-run] [--partial]');
const config = opt.config || join(opt.input, 'pack.json');
const tweaks = (opt.config || existsSync(config)) ? JSON.parse(readFileSync(config, 'utf8')) : {};
const faces = ['down', 'up', 'left'], actions = ['plant', 'water', 'chop', 'mine'];
const fw = 200, fh = 168, width = 4 * fw, height = 12 * fh;
const magick = (args, input) => execFileSync('magick', args, { input, maxBuffer: 96 << 20 });
function load(path) {
  const pam = magick([path, '-colorspace', 'sRGB', '-alpha', 'on', '-type', 'TrueColorAlpha', '-depth', '8', 'PAM:-']);
  const end = pam.indexOf('ENDHDR\n') + 7, header = pam.toString('ascii', 0, end);
  const w = +header.match(/WIDTH (\d+)/)[1], h = +header.match(/HEIGHT (\d+)/)[1];
  const rgba = pam.subarray(end);
  if (rgba.length !== w * h * 4) throw Error('Expected an RGBA image: ' + path);
  return { w, h, rgba };
}

// Key the flat background first, then clean darker magenta only along its border to keep purple clothing.
function key({ w, h, rgba }) {
  const fg = new Uint8Array(w * h);
  for (let i = 0; i < fg.length; i++) {
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    fg[i] = rgba[i * 4 + 3] >= 128 && !(Math.min(r, b) > 150 && Math.min(r, b) - g > 100 && Math.abs(r - b) < 94);
  }
  for (let pass = 0; pass < 3; pass++) {
    const edge = [];
    for (let i = 0; i < fg.length; i++) {
      if (!fg[i] || (fg[i - 1] && fg[i + 1] && fg[i - w] && fg[i + w])) continue;
      const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2], violet = Math.min(r, b);
      if (violet > g + 26 && violet > Math.max(r, b) * 0.6 && g < violet * 0.65) edge.push(i);
    }
    for (const i of edge) fg[i] = 0;
  }
  return fg;
}

// Keep a connected figure together even when its tool crosses a nominal grid line.
function split({ w, h }, fg) {
  const owner = new Int8Array(w * h).fill(-1), seen = new Uint8Array(w * h), blobs = [];
  const queue = new Int32Array(w * h);
  for (let i = 0; i < fg.length; i++) {
    if (!fg[i] || seen[i]) continue;
    let n = 1, sx = 0, sy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    queue[0] = i; seen[i] = 1;
    for (let j = 0; j < n; j++) {
      const k = queue[j], x = k % w, y = Math.floor(k / w);
      sx += x; sy += y;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const p = k + dy * w + dx;
        if (x + dx >= 0 && x + dx < w && fg[p] && !seen[p]) { queue[n++] = p; seen[p] = 1; }
      }
    }
    if (n >= 8) blobs.push({ x0, y0, x1, y1, x: sx / n, y: sy / n, pixels: queue.slice(0, n) });
  }
  blobs.sort((a, b) => b.pixels.length - a.pixels.length);
  const main = blobs.slice(0, 16).sort((a, b) => a.y - b.y);
  const grid = actions.flatMap((_, r) => main.slice(4 * r, 4 * r + 4).sort((a, b) => a.x - b.x));
  const clean = grid.length === 16 && grid.every((b, i) => b.pixels.length > blobs[0].pixels.length / 5 &&
    Math.abs(b.x * 4 / w - i % 4 - 0.5) < 0.52 && Math.abs(b.y * 4 / h - Math.floor(i / 4) - 0.5) < 0.52);
  if (clean) {
    grid.forEach((b, i) => { for (const k of b.pixels) owner[k] = i; });
    // Keep small nearby details such as a separated scarf end. Ignore isolated specks in the gutters.
    for (const b of blobs.slice(16)) {
      let best = -1, gap = Math.min(w, h) / 32;
      grid.forEach((a, i) => {
        const d = Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.y0 - b.y1, b.y0 - a.y1));
        if (d < gap) { best = i; gap = d; }
      });
      for (const k of b.pixels) owner[k] = best;
    }
  } else {
    // Where silhouettes touch, cut at the sparsest scanline near each expected gutter.
    console.warn('  Touching or missing figures. Check the cuts in this sheet.');
    const cuts = (n, count) => [0, ...[1, 2, 3].map((i) => {
      const mid = i * n / 4;
      let best, least = Infinity;
      for (let k = Math.ceil(mid - n / 13); k < mid + n / 13; k++) {
        const score = count(k) + Math.abs(k - mid) / n;
        if (score < least) { best = k; least = score; }
      }
      return best;
    }), n];
    const rows = cuts(h, (y) => fg.subarray(y * w, (y + 1) * w).reduce((a, b) => a + b, 0));
    for (let r = 0; r < 4; r++) {
      const cols = cuts(w, (x) => { let n = 0; for (let y = rows[r]; y < rows[r + 1]; y++) n += fg[y * w + x]; return n; });
      for (let c = 0; c < 4; c++) for (let y = rows[r]; y < rows[r + 1]; y++) for (let x = cols[c]; x < cols[c + 1]; x++) {
        if (fg[y * w + x]) owner[y * w + x] = r * 4 + c;
      }
    }
  }
  const frames = Array.from({ length: 16 }, () => []);
  for (let i = 0; i < owner.length; i++) if (owner[i] >= 0) frames[owner[i]].push(i);
  return frames;
}

function measure({ w, h, rgba }, pixels, cfg) {
  if (!pixels.length) throw Error('Empty pose. Specify its source box in pack.json.');
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (const i of pixels) {
    const x = i % w, y = Math.floor(i / w);
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  // Both boots have a substantial dark body above the sole. A blade tip or a lowered hand does not.
  const dark = new Uint16Array(w), bottom = new Uint16Array(w), band = Math.round(h * 0.027);
  for (const i of pixels) {
    const y = Math.floor(i / w);
    if (y < y1 - band) continue;
    const x = i % w, r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    if (g < 105 && r + g + b < 350 && (r > b * 0.87 || b < 90)) dark[x]++;
    bottom[x] = y;
  }
  // Reject narrow runs from the pick's point, spout or fingertips. Keep both boots even in a wide stance.
  function spans(match, minWidth, flat = false) {
    const runs = [];
    for (let x = x0; x <= x1; x++) if (match(x)) {
      const prev = runs.at(-1)?.at(-1);
      if (prev == null || x - prev > 3 || (flat && Math.abs(bottom[x] - bottom[prev]) > 3)) runs.push([]);
      runs.at(-1).push(x);
    }
    return runs.filter((r) => r.length >= minWidth).flat();
  }
  let boots = spans((x) => dark[x] >= band * 0.44, band * 0.4);
  // Light leather or a higher back foot can leave only one dark patch. Find the flat soles in that case.
  if (!boots.length || boots.at(-1) - boots[0] < band * 1.65) {
    const soles = spans((x) => bottom[x] >= y1 - band * 0.75, band * 0.48, true);
    if (soles.length) boots = soles;
  }
  const feet = cfg.feet || (boots.length ? [(boots[0] + boots.at(-1)) / 2, Math.max(...boots.map((x) => bottom[x]))] : [(x0 + x1) / 2, y1]);
  return { pixels, bounds: [x0, y0, x1, y1], feet, cfg };
}

// Average only covered source texels, then make the alpha binary again. This keeps the original pixel
// edges and prevents a magenta halo. Fit the whole tool by translating a frame if it tips below the soles.
function place(image, frame, scale, atlas, col, row, label) {
  const { w, rgba } = image, { pixels, bounds, feet, cfg } = frame;
  const [x0, y0, x1, y1] = bounds;
  scale *= cfg.scale;
  if (![scale, cfg.dx, cfg.dy, feet[0], feet[1]].every(Number.isFinite)) throw Error('Invalid scale, offset or feet for ' + label);
  const dw = Math.round((x1 + 1 - x0) * scale), dh = Math.round((y1 + 1 - y0) * scale);
  if (dw > fw || dh > fh || dw < 1 || dh < 1) throw Error(label + ' does not fit. Check its box or scale in pack.json.');
  const left = Math.round(fw / 2 - (feet[0] + 0.5 - x0) * scale + cfg.dx);
  const top = fh - Math.round((feet[1] + 1 - y0) * scale - cfg.dy);
  const ox = Math.max(0, Math.min(fw - dw, left)), oy = Math.max(0, Math.min(fh - dh, top));
  if (opt.report) console.log(label, 'bounds', bounds.join(','), 'feet', feet.join(','), 'scale', scale.toFixed(4), 'size', dw, dh, 'offset', ox, oy);
  if (Math.abs(ox - left) > 1 || Math.abs(oy - top) > 1) console.warn('  ' + label + ' moved to fit:', ox - left, oy - top);
  const sums = new Float64Array(dw * dh * 4), sx = dw / (x1 + 1 - x0), sy = dh / (y1 + 1 - y0);
  for (const i of pixels) {
    const x = (i % w - x0) * sx, y = (Math.floor(i / w) - y0) * sy;
    for (let j = Math.floor(y); j < Math.min(y + sy, dh); j++) for (let k = Math.floor(x); k < Math.min(x + sx, dw); k++) {
      const area = (Math.min(x + sx, k + 1) - Math.max(x, k)) * (Math.min(y + sy, j + 1) - Math.max(y, j));
      const d = 4 * (j * dw + k);
      for (let c = 0; c < 3; c++) sums[d + c] += area * rgba[i * 4 + c];
      sums[d + 3] += area;
    }
  }
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
    const a = 4 * (y * dw + x), coverage = sums[a + 3];
    if (coverage < 0.45) continue;
    const d = 4 * ((row * fh + oy + y) * width + col * fw + ox + x);
    for (let c = 0; c < 3; c++) atlas[d + c] = Math.round(sums[a + c] / coverage);
    atlas[d + 3] = 255;
  }
}

for (const hero of heroes) {
  const atlas = Buffer.alloc(width * height * 4);
  let read = 0;
  for (const [dir, face] of faces.entries()) {
    const path = join(opt.input, hero + '_' + face + '.png');
    if (!existsSync(path) && opt.partial) continue;
    console.log(path);
    const image = load(path), fg = key(image), poses = split(image, fg);
    const frames = poses.map((pixels, i) => {
      const actor = tweaks[hero], sheet = actor?.[face], row = sheet?.[actions[Math.floor(i / 4)]], pose = row?.[i % 4 + 1];
      const cfg = { scale: 1, dx: 0, dy: 0 };
      for (const o of [actor, sheet, row, pose]) if (o) {
        cfg.scale *= o.scale ?? 1; cfg.dx += o.dx ?? 0; cfg.dy += o.dy ?? 0;
        if (o.feet) cfg.feet = o.feet;
      }
      if (pose?.box) {
        const [l, t, r, b] = pose.box;
        if (![l, t, r, b].every(Number.isInteger) || l < 0 || t < 0 || l >= r || t >= b || r > image.w || b > image.h) {
          throw Error('Invalid pose box in ' + path + ': ' + pose.box);
        }
        pixels = [];
        for (let y = t; y < b; y++) for (let x = l; x < r; x++) if (fg[y * image.w + x]) pixels.push(y * image.w + x);
      }
      return measure(image, pixels, cfg);
    });
    // The opening plant and water poses set the body's scale for the whole sheet. Neither raised tools
    // nor kneeling poses should change the size of the character.
    const standing = [frames[0], frames[4]].map((f) => f.feet[1] + 1 - f.bounds[1]);
    const scale = 102 / Math.max(...standing);
    frames.forEach((frame, i) => {
      const action = Math.floor(i / 4);
      place(image, frame, scale, atlas, i % 4, action * 3 + dir, [hero, face, actions[action], i % 4 + 1].join('.'));
    });
    read++;
  }
  if (!read) throw Error('No source sheets found for ' + hero);
  if (opt['dry-run']) continue;
  mkdirSync(opt.output, { recursive: true });
  const dest = join(opt.output, hero + '.png');
  magick(['-size', width + 'x' + height, '-depth', '8', 'RGBA:-', '-strip', '+dither', '-colors', '96', 'PNG:' + dest], atlas);
  console.log('Wrote ' + dest);
}
