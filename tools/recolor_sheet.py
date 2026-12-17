#!/usr/bin/env python3
"""Recolour a finished character sheet (WORLD_PLAN.md §6, unnamed townsfolk): new hair, skin or cloth from the same
drawn body, so twelve drawn people give thirty-odd faces.

Each --swap moves every colour near a source colour by the same shift in hue, saturation and brightness that turns
the source into the target, so the drawn shading survives. Colours are matched in RGB within the tolerance
(default 38); a pixel matched by two swaps takes the nearer source.

usage:
  python3 -I tools/recolor_sheet.py <sheet.png> --palette            # the sheet's main colours, to pick sources
  python3 -I tools/recolor_sheet.py <sheet.png> <out.png> --swap '#6a4a2a>#2a3a5a' [--swap '#c08060>#8a5a3a:30']

A swap is 'source>target' or 'source>target:tolerance'.
A --band 'lo-hi>target' (or 'lo-hi/minsat>target', or 'lo-hi/minsat/vlo-vhi>target') takes every colour whose hue
is between lo and hi degrees (and saturation at least minsat, default 0.25, and brightness from vlo to vhi, 0-1) and moves it as the band's average shade moves to target: the way to move a
whole cloth with all its shades. Bands are applied before swaps.
"""
import sys, site, argparse, colorsys
sys.path.append(site.getusersitepackages())  # Pillow lives in the user site; -I leaves it off the path
from collections import Counter
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out', nargs='?')
ap.add_argument('--swap', action='append', default=[])
ap.add_argument('--band', action='append', default=[])
ap.add_argument('--palette', action='store_true')
a = ap.parse_args()


def hexrgb(h):
    h = h.strip().lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


im = Image.open(a.src).convert('RGBA')
px = im.load(); W, H = im.size

if a.palette:
    c = Counter(px[x, y][:3] for y in range(H) for x in range(W) if px[x, y][3] > 128)
    for rgb, n in c.most_common(40):
        h, s, v = colorsys.rgb_to_hsv(*(k / 255 for k in rgb))
        print(f'#{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}  {n:6d}  hue {h * 360:5.0f}  sat {s:.2f}  val {v:.2f}')
    sys.exit(0)

if not a.out or not (a.swap or a.band): ap.error('give an output file and at least one --swap (or --palette)')
swaps = []
for s in a.swap:
    src, rest = s.split('>'); tgt, tol = (rest.split(':') + ['38'])[:2]
    S, T = hexrgb(src), hexrgb(tgt)
    sh, ss, sv = colorsys.rgb_to_hsv(*(k / 255 for k in S)); th, ts, tv = colorsys.rgb_to_hsv(*(k / 255 for k in T))
    swaps.append({'src': S, 'tol': float(tol), 'dh': th - sh, 'ks': ts / max(ss, 1e-3), 'kv': tv / max(sv, 1e-3)})

hsv = lambda rgb: colorsys.rgb_to_hsv(*(k / 255 for k in rgb))
counts = Counter(px[x, y][:3] for y in range(H) for x in range(W) if px[x, y][3] > 128)
bands = []
for b in a.band:
    rng, tgt = b.split('>'); parts = rng.split('/'); rng, smin, vr = parts[0], (parts[1:2] or ['0.25'])[0], (parts[2:3] or ['0-1'])[0]
    lo, hi = (float(v) / 360 for v in rng.split('-')); smin = float(smin); vlo, vhi = (float(v) for v in vr.split('-'))
    inb = lambda rgb, lo=lo, hi=hi, smin=smin, vlo=vlo, vhi=vhi: (lo <= hsv(rgb)[0] <= hi if lo <= hi else (hsv(rgb)[0] >= lo or hsv(rgb)[0] <= hi)) and hsv(rgb)[1] >= smin and vlo <= hsv(rgb)[2] <= vhi
    members = [c for c in counts if inb(c)]
    if not members: print(f'band {b}: no colours'); continue
    # The band's middle: its shades averaged by how much of the sheet each covers (hue round the circle).
    tot = sum(counts[c] for c in members); import math
    cx = sum(math.cos(hsv(c)[0] * 6.2832) * counts[c] for c in members); cy = sum(math.sin(hsv(c)[0] * 6.2832) * counts[c] for c in members)
    sh = (math.atan2(cy, cx) / 6.2832) % 1; ss = sum(hsv(c)[1] * counts[c] for c in members) / tot; sv = sum(hsv(c)[2] * counts[c] for c in members) / tot
    th, ts, tv = hsv(hexrgb(tgt))
    bands.append({'in': inb, 'dh': th - sh, 'ks': ts / max(ss, 1e-3), 'kv': tv / max(sv, 1e-3)})
    print(f'band {b}: {len(members)} colours, middle hue {sh * 360:.0f} sat {ss:.2f} val {sv:.2f}')

def shift(rgb, w):
    h, s, v = hsv(rgb)
    r, g, b = colorsys.hsv_to_rgb((h + w['dh']) % 1, min(1, s * w['ks']), min(1, v * w['kv']))
    return (round(r * 255), round(g * 255), round(b * 255))

cache = {}
def recolour(rgb):
    if rgb in cache: return cache[rgb]
    for w in bands:
        if w['in'](rgb): cache[rgb] = shift(rgb, w); return cache[rgb]
    best, bd = None, 1e9
    for w in swaps:
        d = sum((p - q) ** 2 for p, q in zip(rgb, w['src'])) ** 0.5
        if d <= w['tol'] and d < bd: best, bd = w, d
    cache[rgb] = shift(rgb, best) if best else rgb; return cache[rgb]

n = 0
for y in range(H):
    for x in range(W):
        p = px[x, y]
        if p[3] == 0: continue
        q = recolour(p[:3])
        if q != p[:3]: px[x, y] = q + (p[3],); n += 1
im.save(a.out)
print(f'wrote {a.out}: {n} pixels recoloured, {len([c for c in cache if cache[c] != c])} of {len(cache)} colours')
