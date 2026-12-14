#!/usr/bin/env python3
"""Fit the generated Home furniture sheet (art-src/home_furniture.png) to the rooms before it is turned into
sprites, and write the result as art-src/home_furniture_fit.png, one row of ten pieces on magenta.

The sheet's eight pieces are drawn from the south and about 40 degrees above, which is the game camera's own
angle, so the game can fold each picture over real depth (src/world/relief.js). Three of them need work first:

- the supper table is drawn with a stool at each end. The stools are cut off and become pieces of their own, so
  each can stand where a guest sits;
- the long table is drawn about twice as wide as it is deep. Its plain middle (between the legs and the
  candlestick) is stretched so it seats four;
- the great hearth is drawn tall and narrow. It is widened by a quarter.

usage: python3 -I tools/prep_home_furniture.py
then:  python3 -I tools/process_flora.py art-src/home_furniture_fit.png --rows 1 --cols 10 --ppu 48 \\
         --kinds bed,bedroll,bramchair,stool,suppertable,stool,longtable,coldgrate,greathearth,cellarhatch \\
         --heights bed=1.30,bedroll=0.78,bramchair=1.37,stool=0.66,suppertable=1.44,longtable=1.42,coldgrate=1.9,greathearth=2.15,cellarhatch=0.91
(needs Pillow and numpy)
"""
import sys, site, os
sys.path.append(site.getusersitepackages())  # -I leaves the user site off the path
import numpy as np
from PIL import Image

HERE = os.path.dirname(__file__)
SRC = os.path.join(HERE, '..', 'art-src', 'home_furniture.png')
OUT = os.path.join(HERE, '..', 'art-src', 'home_furniture_fit.png')
KEY = (255, 0, 255)

im = Image.open(SRC).convert('RGB'); px = np.asarray(im).astype(np.int32); H, W = px.shape[:2]
corner = np.median(np.array([px[2, 2], px[2, W - 3], px[H - 3, 2], px[H - 3, W - 3]]), axis=0)
fg = np.abs(px - corner).sum(axis=2) >= 120


def runs(profile, want):
    """The `want` widest runs of occupied positions in a 1-D profile, in order."""
    on = profile > max(2, profile.max() * 0.01); out, start = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and start is None: start = i
        elif not v and start is not None: out.append((start, i)); start = None
    out = sorted(sorted(out, key=lambda r: r[0] - r[1])[:want])
    assert len(out) == want, f'found {len(out)} runs, wanted {want}'
    return out


cells = []
for (y0, y1) in runs(fg.sum(axis=1), 2):
    for (x0, x1) in runs(fg[y0:y1].sum(axis=0), 4):
        ys = np.where(fg[y0:y1, x0:x1].any(axis=1))[0]
        cells.append(im.crop((x0, y0 + ys[0], x1, y0 + ys[-1] + 1)))
bed, bedroll, chair, supper, longtable, grate, hearth, hatch = cells


def occupied(img):
    a = np.asarray(img).astype(np.int32); return np.abs(a - corner).sum(axis=2) >= 120


def trim(img):
    m = occupied(img); ys = np.where(m.any(axis=1))[0]; xs = np.where(m.any(axis=0))[0]
    return img.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))


def largest(img):
    """Keep only the biggest connected shape: a cut leaves slivers of the neighbouring piece behind."""
    m = occupied(img); h, w = m.shape; label = np.zeros((h, w), np.int32); sizes = [0]
    for sy, sx in zip(*np.where(m)):
        if label[sy, sx]: continue
        n = len(sizes); stack = [(sy, sx)]; label[sy, sx] = n; count = 0
        while stack:
            y, x = stack.pop(); count += 1
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not label[yy, xx]: label[yy, xx] = n; stack.append((yy, xx))
        sizes.append(count)
    a = np.asarray(img).copy(); a[label != int(np.argmax(sizes))] = KEY
    return trim(Image.fromarray(a))


def split_stools(img):
    """Cut the supper table from the stool at each end, at the thinnest column near where they meet."""
    col = occupied(img).sum(axis=0); w = img.width
    def cut(lo, hi): lo, hi = int(w * lo), int(w * hi); return lo + int(np.argmin(col[lo:hi]))
    a, b = cut(0.20, 0.26), cut(0.74, 0.80)
    return largest(img.crop((0, 0, a, img.height))), largest(img.crop((a, 0, b, img.height))), largest(img.crop((b, 0, w, img.height)))


def stretch_parts(img, parts, factor):
    """Stretch the column ranges in `parts` (fractions of the width) by `factor`, leaving the rest as drawn."""
    w, h = img.size; edges = sorted({0, w, *[int(w * f) for p in parts for f in p]})
    grow = {(int(w * a), int(w * b)) for a, b in parts}; pieces = []
    for x0, x1 in zip(edges, edges[1:]):
        part = img.crop((x0, 0, x1, h))
        pieces.append(part.resize((round((x1 - x0) * factor), h), Image.LANCZOS) if (x0, x1) in grow else part)
    out = Image.new('RGB', (sum(p.width for p in pieces), h), KEY); x = 0
    for p in pieces: out.paste(p, (x, 0)); x += p.width
    return out


stool_l, table, stool_r = split_stools(supper)
a = np.asarray(table).copy(); m = occupied(table)                       # nothing of the table is wider than its top:
top = m[: table.height // 3]; xs = np.where(top.any(axis=0))[0]         # clear what is left of a stool leg outside it
a[:, : xs[0]] = KEY; a[:, xs[-1] + 1:] = KEY; table = trim(Image.fromarray(a))
longtable = stretch_parts(longtable, [(0.20, 0.42), (0.64, 0.80)], 2.1)   # the plank top and stretcher either side of the candlestick
hearth = hearth.resize((round(hearth.width * 1.25), hearth.height), Image.LANCZOS)

row = [bed, bedroll, chair, stool_l, table, stool_r, longtable, grate, hearth, hatch]
gap = 60; hh = max(c.height for c in row) + gap * 2
sheet = Image.new('RGB', (sum(c.width + gap for c in row) + gap, hh), KEY); x = gap
for c in row: sheet.paste(c, (x, hh - gap - c.height)); x += c.width + gap
sheet.save(OUT)
print(f'wrote {os.path.relpath(OUT)}: {sheet.width}x{sheet.height}, {len(row)} pieces')
