#!/usr/bin/env python3
"""Turn a generated 4x3 sprite grid (front / back / side-left rows; stand, step, pass, step) on a flat
background into the game's 8x4 character sheet (80x120 frames).

usage: python3 -I process_sheet.py <generated.png> <out_sheet.png> [--height 106] [--colors 48] [--debug dir]
       python3 -I process_sheet.py <pose-grid.png> <out_sheet.png> --poses-into <sheet.png>
         (WORLD_PLAN step 4d: a 3x3 grid, columns standing / sitting / working, rows front / back / side-left; the
          standing column sets the scale against the sheet's own standing frames; sitting and working go to sheet
          columns 8 and 9, so the sheet becomes 10 frames wide)
       python3 -I process_sheet.py <generated.png> <out_sheet.png> --posed
         (WORLD_PLAN step 4e: one 6x3 grid, stand, three walking, sitting, working; the 10-frame sheet in one go)
       python3 -I process_sheet.py <combo-grid.png> <out_sheet.png> --combo-into <posed sheet.png>
         (WORLD_PLAN step 4f, companions: a 5x3 grid, stand, wind-up, thrust, wide sweep, overhead; written with the
          posed sheet into the full 13-frame sheet: thrust in column 4, the combo in 8-10, sitting and working in 11-12)
       python3 -I process_sheet.py <diag-grid.png> <out_sheet.png> --diag-into <hero sheet.png> [--diag-right]
         (three-quarter rows for a hero: a 4x2 grid, stand and three walking; rows front three-quarter and back
          three-quarter, facing left (--diag-right if they face right). The sheet keeps its four rows and columns and
          gains rows 4-7: down-left, up-left, then down-right, up-right mirrored, so it becomes 8 rows tall. Scaled to
          the hero's height on the sheet and snapped to its palette. Columns 0-3 and 5-7 are written; the game fills the
          attack and combo columns of these rows from the side rows)
       python3 -I process_sheet.py <walk-grid.png> <out_sheet.png> --walk8-into <hero sheet.png> --facing left
         (an eight-frame walk for one facing: a 4x2 grid read left to right, top row first: contact, down, passing,
          up, then the same on the other foot. Written to sheet columns 11-18 of that facing's row, and mirrored into
          its partner row (left/right, down-left/down-right, up-left/up-right); the sheet becomes 19 columns wide.
          Scaled so the walk matches the height of the row's own three walk frames, snapped to the sheet's palette.
          --debug writes walk8.png (old four frames above the new eight) and walk.gif (both cycles, at game speed))
       python3 -I process_sheet.py <sheet.png> <ref.png> --ref
         (the picture to attach to a pose-grid prompt: the sheet's standing and three walking frames, rows front,
          back and side facing left, enlarged 4x on flat magenta)
"""
import sys, argparse, site
sys.path.append(site.getusersitepackages())  # Pillow lives in the user site; -I leaves it off the path
from collections import deque
from PIL import Image

FW, FH = 80, 120
ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--height', type=int, default=106)
ap.add_argument('--colors', type=int, default=48)
ap.add_argument('--rows', type=int, default=3); ap.add_argument('--cols', type=int, default=4)
ap.add_argument('--debug', default=None)
ap.add_argument('--poses-into', default=None, help='existing 8-column game sheet: add sitting and working columns from a 3x3 pose grid')
ap.add_argument('--attack-into', default=None, help='existing game sheet: the grid is stand + 3 combo poses per row, written into columns 8-10')
ap.add_argument('--posed', action='store_true', help='a 6x3 grid: stand, 3 walking, sitting, working')
ap.add_argument('--combo-into', default=None, help='a posed 10-column sheet: the grid is stand, wind-up, thrust, sweep, overhead (5x3)')
ap.add_argument('--diag-into', default=None, help='a hero sheet: the grid is stand + 3 walking, rows front and back three-quarter (4x2), added as rows 4-7')
ap.add_argument('--diag-right', action='store_true', help='with --diag-into: the figures in the grid face right, not left')
ap.add_argument('--walk8-into', default=None, help='a hero sheet: the grid is an 8-frame walk cycle (4x2) for one facing, written to columns 11-18')
ap.add_argument('--facing', default='left', choices=['down', 'up', 'left', 'downleft', 'upleft'], help='with --walk8-into: the facing the grid is drawn for')
ap.add_argument('--ref', action='store_true', help='src is a game sheet: write its stand and walk frames (front, back, side) 4x on magenta, to attach to a prompt')
a = ap.parse_args()
if a.ref:
    sh = Image.open(a.src).convert('RGBA')
    ref = Image.new('RGBA', (FW * 4, FH * 3), (255, 0, 255, 255))
    for r in range(3):
        for c in range(4):
            ref.alpha_composite(sh.crop((c * FW, r * FH, (c + 1) * FW, (r + 1) * FH)), (c * FW, r * FH))
    ref.convert('RGB').resize((FW * 16, FH * 12), Image.NEAREST).save(a.out)
    print('  wrote', a.out, (FW * 16, FH * 12))
    sys.exit(0)
if a.poses_into: a.cols = 3
if a.posed: a.cols = 6
if a.combo_into: a.cols = 5; a.attack_into = a.combo_into
if a.diag_into: a.cols = 4; a.rows = 2
if a.walk8_into: a.cols = 4; a.rows = 2
WALK8_ROWS = {'down': (0, None), 'up': (1, None), 'left': (2, 3), 'downleft': (4, 6), 'upleft': (5, 7)}

im = Image.open(a.src).convert('RGBA')
W, H = im.size
px = im.load()

# ---- background mask: keyed against the corner colour (falls back to alpha if the file has it)
has_alpha = im.getextrema()[3][0] < 200
corners = [px[2, 2], px[W - 3, 2], px[2, H - 3], px[W - 3, H - 3]]
bg = tuple(sorted(c[i] for c in corners)[1] for i in range(3))


def strict_bg(p):
    if has_alpha:
        return p[3] < 128
    return abs(p[0] - bg[0]) + abs(p[1] - bg[1]) + abs(p[2] - bg[2]) < 110


def fringe(p):  # key-coloured anti-aliasing: strong red+blue, weak green
    return (not has_alpha) and bg[1] < 90 and p[0] > 150 and p[2] > 150 and p[1] < min(p[0], p[2]) * 0.55 and abs(p[0] - p[2]) < 90


isbg = [[strict_bg(px[x, y]) for x in range(W)] for y in range(H)]
# Fringe pixels only count as background within a few pixels of real background, so magenta-leaning
# costume colours (purple capes, violet eyes) inside the figure survive.
for _ in range(max(2, W // 400)):
    add = []
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if not isbg[y][x] and (isbg[y - 1][x] or isbg[y + 1][x] or isbg[y][x - 1] or isbg[y][x + 1]) and fringe(px[x, y]):
                add.append((x, y))
    for x, y in add:
        isbg[y][x] = True
mask = [[not isbg[y][x] for x in range(W)] for y in range(H)]

# ---- connected components (8-neighbour, with a small gap tolerance so loose scarf tails stay attached)
GAP = max(2, W // 300)
seen = [[False] * W for _ in range(H)]
comps = []
for y0 in range(0, H):
    for x0 in range(0, W):
        if not mask[y0][x0] or seen[y0][x0]:
            continue
        q = deque([(x0, y0)]); seen[y0][x0] = True
        x1 = x2 = x0; y1 = y2 = y0; n = 0
        while q:
            x, y = q.popleft(); n += 1
            x1 = min(x1, x); x2 = max(x2, x); y1 = min(y1, y); y2 = max(y2, y)
            for dy in range(-GAP, GAP + 1):
                for dx in range(-GAP, GAP + 1):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < W and 0 <= yy < H and mask[yy][xx] and not seen[yy][xx]:
                        seen[yy][xx] = True; q.append((xx, yy))
        comps.append([x1, y1, x2, y2, n])

big = max(c[4] for c in comps)
comps = [c for c in comps if c[4] > big * 0.12]
print(f'{W}x{H} bg={bg} alpha={has_alpha} sprites found: {len(comps)}')

# ---- order into rows/cols
if len(comps) == a.rows * a.cols:
    comps.sort(key=lambda c: (c[1] + c[3]) / 2)
    grid = [sorted(comps[r * a.cols:(r + 1) * a.cols], key=lambda c: c[0]) for r in range(a.rows)]
else:
    print('  component count is off; falling back to an even grid')
    grid = []
    for r in range(a.rows):
        row = []
        for c in range(a.cols):
            cx1, cy1, cx2, cy2 = c * W // a.cols, r * H // a.rows, (c + 1) * W // a.cols - 1, (r + 1) * H // a.rows - 1
            xs = [x for y in range(cy1, cy2 + 1) for x in range(cx1, cx2 + 1) if mask[y][x]]
            ys = [y for y in range(cy1, cy2 + 1) for x in range(cx1, cx2 + 1) if mask[y][x]]
            row.append([min(xs), min(ys), max(xs), max(ys), len(xs)])
        grid.append(row)

# ---- pull the mask in a little: the generated edge is anti-aliased into the key colour
ERODE = max(1, round(W / 700))
for _ in range(ERODE):
    nm = [row[:] for row in mask]
    for y in range(1, H - 1):
        r0, r1, r2 = mask[y - 1], mask[y], mask[y + 1]
        for x in range(1, W - 1):
            if r1[x] and not (r0[x] and r2[x] and r1[x - 1] and r1[x + 1]):
                nm[y][x] = False
    mask = nm

# ---- one scale for the whole sheet, from the standing sprites
stand_h = max(row[0][3] - row[0][1] + 1 for row in grid)
max_w = max(c[2] - c[0] + 1 for row in grid for c in row[:1 if a.attack_into or a.poses_into else 4])   # attack poses may run wider
if (a.poses_into or a.combo_into or a.diag_into) and a.height == 106:   # match the person's height on their own sheet: the tallest of its standing frames
    _b = Image.open(a.poses_into or a.combo_into or a.diag_into).convert('RGBA')
    a.height = max(max((y for y in range(FH) for x in range(FW) if _b.getpixel((x, r * FH + y))[3]), default=0) - min((y for y in range(FH) for x in range(FW) if _b.getpixel((x, r * FH + y))[3]), default=0) + 1 for r in range(3))
scale = min(a.height / stand_h, (FW - 2) / max_w)
if a.walk8_into:   # no standing frame in a walk grid: match the median height of the row's own walk frames instead
    _b = Image.open(a.walk8_into).convert('RGBA'); _r = WALK8_ROWS[a.facing][0]

    def _h(col):
        ys = [y for y in range(FH) for x in range(FW) if _b.getpixel((col * FW + x, _r * FH + y))[3]]
        return max(ys) - min(ys) + 1 if ys else 0
    if a.facing == 'left':
        target = sorted(_h(c) for c in (1, 2, 3))[1]
        source = sorted(c[3] - c[1] + 1 for row in grid for c in row)[len(grid) * len(grid[0]) // 2]
    else:   # towards or away from the camera a stride reaches down the picture: size the passing steps (3 and 7, feet together) like the standing frame
        target = _h(0)
        source = sum(row[2][3] - row[2][1] + 1 for row in grid) / len(grid)
    max_w = max(c[2] - c[0] + 1 for row in grid for c in row)
    scale = min(target / source, (FW - 2) / max_w)
    print(f'  walk height on the sheet {target}px, in the grid {source}px, scale {scale:.4f}')
print(f'  stand height {stand_h}px, widest {max_w}px, scale {scale:.4f}')


def cut(c):
    x1, y1, x2, y2, _ = c
    crop = im.crop((x1, y1, x2 + 1, y2 + 1)).copy()
    cp = crop.load()
    for y in range(crop.height):
        for x in range(crop.width):
            if not mask[y1 + y][x1 + x]:
                cp[x, y] = (0, 0, 0, 0)
            else:
                p = cp[x, y]; cp[x, y] = (p[0], p[1], p[2], 255)
    w, h = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
    # premultiplied box downscale keeps edge colours clean, then alpha is made hard again
    pm = Image.new('RGBA', crop.size); pmp = pm.load()
    for y in range(crop.height):
        for x in range(crop.width):
            r, g, b, al = cp[x, y]; pmp[x, y] = (r * al // 255, g * al // 255, b * al // 255, al)
    sm = pm.resize((w, h), Image.BOX); sp = sm.load()
    for y in range(h):
        for x in range(w):
            r, g, b, al = sp[x, y]
            sp[x, y] = (min(255, r * 255 // al), min(255, g * 255 // al), min(255, b * 255 // al), 255) if al >= 128 else (0, 0, 0, 0)
    # any key colour left in the silhouette pixels becomes dark outline ink
    edge = []
    for y in range(h):
        for x in range(w):
            r, g, b, al = sp[x, y]
            if not al or not (r > g + 45 and b > g + 35):
                continue
            if any(not (0 <= x + dx < w and 0 <= y + dy < h) or sp[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                edge.append((x, y, (max(30, int(r * 0.26)), max(18, int(g * 0.5)), max(34, int(b * 0.22)), 255)))
    for x, y, c in edge:
        sp[x, y] = c
    return sm


sprites = [[cut(c) for c in row] for row in grid]
if a.walk8_into:   # the grid's outlines are measured before the key is pulled in: check the cut frames and correct once
    got = (sorted((lambda b: b[3] - b[1])(s.getbbox()) for row in sprites for s in row)[len(grid) * len(grid[0]) // 2] if a.facing == 'left'
           else round(sum((lambda b: b[3] - b[1])(row[2].getbbox()) for row in sprites) / len(sprites)))
    if got != target:
        scale *= target / got
        sprites = [[cut(c) for c in row] for row in grid]
        print(f'  cut frames came out {got}px, rescaled to {scale:.4f}')

# ---- shared palette across the sheet (keeps frames consistent and the pixels crisp)
strip = Image.new('RGB', (sum(s.width for row in sprites for s in row), max(s.height for row in sprites for s in row)), (0, 0, 0))
x = 0
for row in sprites:
    for s in row:
        strip.paste(s.convert('RGB'), (x, 0)); x += s.width
pal = strip.quantize(colors=a.colors, method=Image.MEDIANCUT, dither=Image.NONE)
if a.attack_into or a.poses_into or a.diag_into or a.walk8_into:   # reuse the existing sheet's colours so the new poses match the walk frames
    base = Image.open(a.attack_into or a.poses_into or a.diag_into or a.walk8_into).convert('RGBA')
    flat = Image.new('RGB', base.size, (0, 0, 0)); flat.paste(base.convert('RGB'), mask=base.split()[3])
    pal = flat.quantize(colors=a.colors, method=Image.MEDIANCUT, dither=Image.NONE)


def snap(s):
    q = s.convert('RGB').quantize(palette=pal, dither=Image.NONE).convert('RGBA')
    qp, sp = q.load(), s.load()
    for y in range(s.height):
        for x in range(s.width):
            if sp[x, y][3] == 0:
                qp[x, y] = (0, 0, 0, 0)
    return q


sprites = [[snap(s) for s in row] for row in sprites]


def frame(s, y=None):
    f = Image.new('RGBA', (FW, FH), (0, 0, 0, 0))
    sp = s.load()
    top = max(1, int(s.height * (0.22 if a.combo_into else 0.4)))  # centre on the head and shoulders so limbs don't make it jitter (a companion's weapon is at shoulder height: the head alone)
    xs = [x for y in range(top) for x in range(s.width) if sp[x, y][3]]
    cx = (min(xs) + max(xs)) / 2 if xs else s.width / 2
    if s.width > FW or s.height > FH:      # an attack pose can overrun the frame: keep the body, trim the excess
        x0 = max(0, min(s.width - FW, round(cx - FW / 2))) if s.width > FW else 0
        y0 = max(0, s.height - FH)
        s = s.crop((x0, y0, min(s.width, x0 + FW), s.height)); cx -= x0
    ox = round(FW / 2 - cx); ox = max(0, min(FW - s.width, ox))
    f.alpha_composite(s, (ox, FH - s.height if y is None else y))
    return f


def breathe(f):
    """Idle: the upper body sinks one pixel, feet stay planted."""
    ys = [y for y in range(FH) for x in range(FW) if f.getpixel((x, y))[3]]
    top, bot = min(ys), max(ys)
    hip = top + int((bot - top) * 0.62)
    g = f.copy()
    upper = f.crop((0, 0, FW, hip))
    g.paste((0, 0, 0, 0), (0, 0, FW, hip))
    g.alpha_composite(upper, (0, 1))
    return g


if a.poses_into:
    # Sitting (grid column 1) and working (grid column 2) go to sheet columns 8 and 9.
    out = Image.new('RGBA', (FW * 10, FH * 4), (0, 0, 0, 0))
    out.paste(base.crop((0, 0, FW * 8, FH * 4)), (0, 0))
    for sr, gr in enumerate([0, 1, 2, 2]):
        for k in range(2):
            f = frame(sprites[gr][k + 1])
            if sr == 3:
                f = f.transpose(Image.FLIP_LEFT_RIGHT)
            out.paste(f, ((8 + k) * FW, sr * FH))
    out.save(a.out)
    print('  wrote', a.out, out.size)
    sys.exit(0)

if a.combo_into:
    # A companion's attacks: thrust -> column 4 (ATTACK) and 8.. as the combo; the posed sheet's sitting and working move to 11-12.
    out = Image.new('RGBA', (FW * 13, FH * 4), (0, 0, 0, 0))
    out.paste(base.crop((0, 0, FW * 8, FH * 4)), (0, 0))
    out.paste(base.crop((FW * 8, 0, FW * 10, FH * 4)), (FW * 11, 0))
    for sr, gr in enumerate([0, 1, 2, 2]):
        for col, k in ((4, 2), (8, 1), (9, 3), (10, 4)):   # thrust, wind-up, sweep, overhead
            f = frame(sprites[gr][k])
            if sr == 3:
                f = f.transpose(Image.FLIP_LEFT_RIGHT)
            out.paste(f, (col * FW, sr * FH))
    out.save(a.out)
    print('  wrote', a.out, out.size)
    sys.exit(0)

if a.diag_into:
    # Grid row 0 (front three-quarter) -> sheet row 4 down-left, row 1 (back three-quarter) -> row 5 up-left; mirrored,
    # rows 6 down-right and 7 up-right. A grid facing right (--diag-right) goes the other way round.
    if base.height not in (FH * 4, FH * 8):
        sys.exit(f'  {a.diag_into} is {base.width}x{base.height}: expected a sheet 4 rows ({FH * 4}) or 8 rows ({FH * 8}) tall')
    out = Image.new('RGBA', (base.width, FH * 8), (0, 0, 0, 0))
    out.paste(base.crop((0, 0, base.width, FH * 4)), (0, 0))
    for gr in range(2):
        stand, w1, w2, w3 = [frame(s) for s in sprites[gr]]
        cols = {0: stand, 1: w1, 2: w2, 3: w3, 5: breathe(stand), 6: breathe(stand), 7: stand}
        for flip in (False, True):
            sr = 4 + gr + (2 if flip != a.diag_right else 0)
            for c, f in cols.items():
                out.paste(f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f, (c * FW, sr * FH))
    out.save(a.out)
    print('  wrote', a.out, out.size)
    if a.debug:   # the eight facings, standing and walking, in the order the creator turns through them
        import os
        os.makedirs(a.debug, exist_ok=True)
        bgc = Image.new('RGBA', out.size, (60, 72, 58, 255)); bgc.alpha_composite(out)
        prev = Image.new('RGBA', (FW * 4, FH * 8))
        for i, r in enumerate([0, 6, 3, 7, 1, 5, 2, 4]):
            prev.paste(bgc.crop((0, r * FH, FW * 4, (r + 1) * FH)), (0, i * FH))
        prev.resize((FW * 4 * 2, FH * 8 * 2), Image.NEAREST).save(os.path.join(a.debug, 'diag.png'))
    sys.exit(0)

if a.walk8_into:
    row, partner = WALK8_ROWS[a.facing]
    if base.width not in (FW * 11, FW * 19) or base.height not in (FH * 4, FH * 8) or row >= base.height // FH:
        sys.exit(f'  {a.walk8_into} is {base.width}x{base.height}: expected 11 or 19 columns, and 8 rows for a three-quarter facing')
    out = Image.new('RGBA', (FW * 19, base.height), (0, 0, 0, 0))
    out.paste(base, (0, 0))
    # The game plays four of the eight frames, JRPG fashion: a step (1), passing (3), the other step (5), passing (7).
    # The two steps get the same head height, the taller one standing on the ground line (at contact both feet are
    # down; the lowest pixel is the nearer foot), so neither step bobs more than the other. Each passing frame has its
    # head one pixel higher, so the body rides up as the legs pass, and never reaches below the ground line. The
    # in-between frames (2, 4, 6, 8), unused, stand on the ground line.
    flat = [s for r in sprites for s in r]; bb = [s.getbbox() for s in flat]
    ys = [FH - b[3] for b in bb]
    head = min(ys[k] + bb[k][1] for k in (0, 4))
    for k in (0, 4):
        ys[k] = head - bb[k][1]
    for k in (2, 6):
        ys[k] = min(head - 1 - bb[k][1], FH - bb[k][3])
    frames = [frame(s, y) for s, y in zip(flat, ys)]
    # Stand on the row's own baseline (its walk frames may keep a pixel or two below the feet), so stopping doesn't shift him.
    lift = FH - max(base.crop((c * FW, row * FH, (c + 1) * FW, (row + 1) * FH)).getbbox()[3] for c in (0, 1, 2, 3))
    if lift > 0:
        frames = [(lambda g: (g.paste(f.crop((0, lift, FW, FH)), (0, 0)), g)[1])(Image.new('RGBA', (FW, FH), (0, 0, 0, 0))) for f in frames]
    for k, f in enumerate(frames):
        out.paste(f, ((11 + k) * FW, row * FH))
        if partner is not None:
            out.paste(f.transpose(Image.FLIP_LEFT_RIGHT), ((11 + k) * FW, partner * FH))
    out.save(a.out)
    print('  wrote', a.out, out.size)
    if a.debug:
        import os
        os.makedirs(a.debug, exist_ok=True)
        bgc = Image.new('RGBA', out.size, (60, 72, 58, 255)); bgc.alpha_composite(out)
        cell = lambda c: bgc.crop((c * FW, row * FH, (c + 1) * FW, (row + 1) * FH))
        old = [cell(c) for c in (1, 2, 3, 0)]; new = [cell(11 + k) for k in range(8)]
        prev = Image.new('RGBA', (FW * 8, FH * 2), (60, 72, 58, 255))
        for i, f in enumerate(old): prev.paste(f, (i * 2 * FW, 0))
        for i, f in enumerate(new): prev.paste(f, (i * FW, FH))
        prev.resize((FW * 8 * 3, FH * 2 * 3), Image.NEAREST).save(os.path.join(a.debug, 'walk8.png'))
        # One second at walking pace (8 old frames a second), old cycle left, new right: twice round each.
        gif = []
        for t in range(16):
            g = Image.new('RGBA', (FW * 2, FH), (60, 72, 58, 255))
            g.paste(old[(t // 2) % 4], (0, 0)); g.paste(new[t % 8], (FW, 0))
            gif.append(g.resize((FW * 2 * 3, FH * 3), Image.NEAREST).convert('P', palette=Image.ADAPTIVE))
        gif[0].save(os.path.join(a.debug, 'walk.gif'), save_all=True, append_images=gif[1:], duration=62, loop=0, disposal=2)
    sys.exit(0)

if a.attack_into:
    # Combo poses: generated columns 1-3 (wind-up, wide slash, finisher) go to sheet columns 8-10.
    out = Image.new('RGBA', (FW * 11, FH * 4), (0, 0, 0, 0))
    out.paste(base.crop((0, 0, FW * 8, FH * 4)), (0, 0))
    for sr, gr in enumerate([0, 1, 2, 2]):
        for k in range(3):
            f = frame(sprites[gr][k + 1])
            if sr == 3:
                f = f.transpose(Image.FLIP_LEFT_RIGHT)
            out.paste(f, ((8 + k) * FW, sr * FH))
    out.save(a.out)
    print('  wrote', a.out, out.size)
    if a.debug:
        import os
        os.makedirs(a.debug, exist_ok=True)
        bgc = Image.new('RGBA', out.size, (60, 72, 58, 255)); bgc.alpha_composite(out)
        prev = Image.new('RGBA', (FW * 4, FH * 4))
        prev.paste(bgc.crop((FW * 4, 0, FW * 5, FH * 4)), (0, 0)); prev.paste(bgc.crop((FW * 8, 0, FW * 11, FH * 4)), (FW, 0))
        prev.resize((FW * 4 * 2, FH * 4 * 2), Image.NEAREST).save(os.path.join(a.debug, 'combo.png'))
    sys.exit(0)

sheet = Image.new('RGBA', (FW * (10 if a.posed else 8), FH * 4), (0, 0, 0, 0))
order = [0, 1, 2]  # generated rows: front, back, side-left  ->  sheet rows: down, up, left, right(mirror)
for sr, gr in enumerate([0, 1, 2, 2]):
    fr = [frame(s) for s in sprites[gr]]
    stand, w1, w2, w3 = fr[:4]
    attack = fr[4] if len(fr) > 4 and not a.posed else w1
    cols = [stand, w1, w2, w3, attack, breathe(stand), breathe(stand), stand] + (fr[4:6] if a.posed else [])
    for c, f in enumerate(cols):
        if sr == 3:
            f = f.transpose(Image.FLIP_LEFT_RIGHT)
        sheet.alpha_composite(f, (c * FW, sr * FH))
sheet.save(a.out)
print('  wrote', a.out, sheet.size)

if a.debug:
    import os
    os.makedirs(a.debug, exist_ok=True)
    bgc = Image.new('RGBA', sheet.size, (60, 72, 58, 255)); bgc.alpha_composite(sheet)
    bgc.crop((0, 0, FW * 5, FH * 4)).resize((FW * 5 * 2, FH * 4 * 2), Image.NEAREST).save(os.path.join(a.debug, 'preview.png'))
