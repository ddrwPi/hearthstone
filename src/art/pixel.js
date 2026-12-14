// Low-level pixel-art helpers used by every procedural art generator.
import * as THREE from 'three';

export function rng(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s % 1000003) / 1000003; };
}
export function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export function hex(h) {
  if (Array.isArray(h)) return h;
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const shade = (c, f) => hex(c).map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
export const mix = (a, b, t) => { a = hex(a); b = hex(b); return a.map((v, i) => Math.round(v + (b[i] - v) * t)); };
export const css = (c, a = 1) => { c = hex(c); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
// Hue-shifted shading reads more "pixel art" than plain darkening.
export const shadeWarm = (c, f) => { c = hex(c); return f < 1 ? [c[0] * f * 0.92, c[1] * f * 0.95, Math.min(255, c[2] * f * 1.12 + 8)].map(Math.round) : [Math.min(255, c[0] * f + 10), Math.min(255, c[1] * f + 6), c[2] * f].map(Math.round); };

export class PixelBuffer {
  constructor(w, h) { this.w = w; this.h = h; this.data = new Uint8ClampedArray(w * h * 4); }
  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  set(x, y, c, a = 255) {
    x |= 0; y |= 0; if (!this.inb(x, y)) return; c = hex(c);
    const i = (y * this.w + x) * 4; this.data[i] = c[0]; this.data[i + 1] = c[1]; this.data[i + 2] = c[2]; this.data[i + 3] = a;
  }
  blend(x, y, c, a) {
    x |= 0; y |= 0; if (!this.inb(x, y)) return; c = hex(c);
    const i = (y * this.w + x) * 4; const d = this.data;
    d[i] = d[i] + (c[0] - d[i]) * a; d[i + 1] = d[i + 1] + (c[1] - d[i + 1]) * a; d[i + 2] = d[i + 2] + (c[2] - d[i + 2]) * a; d[i + 3] = Math.max(d[i + 3], 255 * a);
  }
  get(x, y) { if (!this.inb(x, y)) return null; const i = (y * this.w + x) * 4; return [this.data[i], this.data[i + 1], this.data[i + 2], this.data[i + 3]]; }
  alpha(x, y) { if (!this.inb(x, y)) return 0; return this.data[(y * this.w + x) * 4 + 3]; }
  wrapSet(x, y, c, a = 255) { this.set(((x % this.w) + this.w) % this.w, ((y % this.h) + this.h) % this.h, c, a); }
  fill(c) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.set(x, y, c); }
  rect(x0, y0, w, h, c, a = 255) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.set(x, y, c, a); }
  disc(cx, cy, r, c) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y, c); }
  // Auto outline: transparent pixels touching opaque ones become a darkened version of that neighbour.
  outline(factor = 0.28, fixed = null) {
    const src = new Uint8ClampedArray(this.data);
    const A = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h) ? 0 : src[(y * this.w + x) * 4 + 3];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (A(x, y) > 0) continue;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        if (A(x + dx, y + dy) > 128) {
          const i = ((y + dy) * this.w + (x + dx)) * 4;
          const c = fixed ? hex(fixed) : [src[i] * factor, src[i + 1] * factor * 0.9, src[i + 2] * factor * 1.1 + 6];
          this.set(x, y, c); break;
        }
      }
    }
    return this;
  }
  // Draw an ASCII template. palette: char -> colour (or null = skip). '.' and ' ' are transparent.
  template(rows, palette, ox = 0, oy = 0, flip = false) {
    const w = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x]; if (ch === '.' || ch === ' ') continue;
        const col = palette[ch]; if (!col) continue;
        this.set(ox + (flip ? w - 1 - x : x), oy + y, col);
      }
    });
  }
  blit(src, ox, oy, flip = false) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const i = (y * src.w + x) * 4; if (src.data[i + 3] === 0) continue;
      this.set(ox + (flip ? src.w - 1 - x : x), oy + y, [src.data[i], src.data[i + 1], src.data[i + 2]], src.data[i + 3]);
    }
  }
  toCanvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    c.getContext('2d').putImageData(new ImageData(this.data, this.w, this.h), 0, 0); return c;
  }
}

// Tileable value noise for organic variation.
export function noise2(seed, period) {
  const r = rng(seed); const g = []; for (let i = 0; i < period * period; i++) g.push(r());
  const at = (x, y) => g[(((y % period) + period) % period) * period + (((x % period) + period) % period)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const s = (t) => t * t * (3 - 2 * t);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
  };
}

export function toTexture(canvasOrBuf, { repeat = true, units = 1 } = {}) {
  const cv = canvasOrBuf instanceof PixelBuffer ? canvasOrBuf.toCanvas() : canvasOrBuf;
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  t.userData.units = units;
  return t;
}
export function spriteTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace; return t;
}
