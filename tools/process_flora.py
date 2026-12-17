#!/usr/bin/env python3
"""Turn a generated grid of trees or bushes on a flat magenta background into game-ready flora sprites.

Each plant is keyed out, scaled to the game's texel density, palette-reduced and saved as
public/sprites/flora/<kind>_<n>.png with its trunk centred on the bottom edge. Broadleaf trees are also
recoloured into the autumn / blossom / chaos kinds. The tool then measures every sprite (how tall the bare
trunk is, how wide the canopy) and writes src/art/flora_sheets.js (merging with what is already there), which the map builder reads to decide
where a tree may stand without hiding the way, and the canopy fade reads to know where the trunk ends.

usage: python3 -I tools/process_flora.py <grid.png> [--rows 2] [--cols 4] [--kinds oak,oak,oak,oak,pine,pine,pine,pine]
                                         [--heights oak=5.6,pine=6.2] [--ppu 32] [--colors 64] [--skip 3,7]
  trees:  python3 -I tools/process_flora.py art-src/trees.png
  bushes: python3 -I tools/process_flora.py art-src/bushes.png --kinds bush,bush,bush,bush,berry,herb,bush,bush
  props:  python3 -I tools/process_flora.py art-src/props.png --kinds rock,rock,rock,ore,ore,crystal,stump,stump
  small:  python3 -I tools/process_flora.py art-src/small.png --kinds grass,grass,grass,moonpetal,flower,flower,flower,flower
  fountain: python3 -I tools/process_flora.py art-src/fountain.png --rows 1 --cols 1 --kinds fountain --heights fountain=2.9 --ppu 72
  plaza: python3 -I tools/process_flora.py art-src/plaza_props.png --rows 1 --cols 4 --kinds stele,waypoint,noticeboard,cart --heights stele=3.6,waypoint=2.4,noticeboard=2.3,cart=2.2 --ppu 48
  combat: python3 -I tools/process_flora.py art-src/combat_props.png --rows 1 --cols 4 --kinds rack,target,gong,standard --heights rack=1.7,target=1.6,gong=2.2,standard=3.4 --ppu 48
  artisan: python3 -I tools/process_flora.py art-src/artisan_props.png --kinds appraiser,displaycase,curioshelf,shopsign,scrapheap,salvagebench,grindstone,ingots --heights appraiser=1.9,displaycase=1.4,curioshelf=2.5,shopsign=2.5,scrapheap=1.4,salvagebench=1.4,grindstone=1.4,ingots=1.0 --ppu 48
  tavern: python3 -I tools/process_flora.py art-src/tavern_props.png --kinds barkeep,patrons,dicetable,hearth,bard,kegs,lanternpole,tavernsign --heights barkeep=2.2,patrons=1.7,dicetable=2.0,hearth=2.5,bard=1.7,kegs=1.6,lanternpole=2.8,tavernsign=2.6 --ppu 48
  gate quarter: python3 -I tools/process_flora.py art-src/gatequarter_props.png --kinds gatearch,pylon,guard,gateboard,chest,supplies,brazier,healersign --heights gatearch=3.0,pylon=2.4,guard=2.1,gateboard=2.0,chest=1.0,supplies=1.4,brazier=1.6,healersign=2.6 --ppu 48
  gardens: python3 -I tools/process_flora.py art-src/gardens_props.png --kinds altar,menhir,rosearch,flowerbed,memorial,stonelantern,studydesk,booksign --heights altar=1.6,menhir=2.4,rosearch=2.7,flowerbed=1.0,memorial=1.9,stonelantern=1.7,studydesk=1.9,booksign=2.6 --ppu 48
  residential: python3 -I tools/process_flora.py art-src/residential_props.png --kinds petcat,petdog,petrabbit,kennel,innsign,bathsign,tub,trough --heights petcat=0.62,petdog=0.66,petrabbit=0.5,kennel=1.4,innsign=2.6,bathsign=2.6,tub=1.4,trough=1.3 --ppu 48
  bureau: python3 -I tools/process_flora.py art-src/bureau_furniture.png --kinds counter,bookshelf,lectern,assaycrystal,door,armchair,table,throne --heights counter=1.5,bookshelf=2.5,lectern=1.5,assaycrystal=2.5,door=2.8,armchair=1.5,table=1.3,throne=2.2 --ppu 48
  forecourt: python3 -I tools/process_flora.py art-src/forecourt.png --rows 1 --cols 3 --kinds statue,desk,urn --heights statue=3.2,desk=1.25,urn=1.2 --ppu 48
  home dressing: python3 -I tools/process_flora.py art-src/home_dressing.png --kinds rubble,fallenbeam,washstand,wardrobe,guestbed,keep_basket,blackcat_sit,blackcat_sleep --heights rubble=1.1,fallenbeam=1.96,washstand=1.13,wardrobe=1.56,guestbed=1.36,keep_basket=0.62,blackcat_sit=0.6,blackcat_sleep=0.36 --ppu 48
  keepsakes 1: python3 -I tools/process_flora.py art-src/home_keepsakes1.png --kinds keep_jar,keep_moonpetal,keep_irons,keep_lamp,keep_whetstone,keep_cinder,keep_cert,keep_koi --heights keep_jar=0.42,keep_moonpetal=0.56,keep_irons=1.0,keep_lamp=1.0,keep_whetstone=0.2,keep_cinder=0.26,keep_cert=0.5,keep_koi=0.46 --ppu 48
  keepsakes 2: python3 -I tools/process_flora.py art-src/home_keepsakes2.png --kinds keep_pennant,keep_token,rug_rush,rug_red,hanging_plain,hanging_red,tablelaid,windowsill --heights keep_pennant=0.8,keep_token=0.56,rug_rush=2.6,rug_red=2.6,hanging_plain=1.4,hanging_red=1.4,tablelaid=0.53,windowsill=0.99 --ppu 48
  cellar (Chapter 2): python3 -I tools/process_flora.py art-src/cellar_props.png --rows 2 --cols 4 --kinds cellarladder,hearthfoot,keeperlantern,cellarshelf,cellarpost,trunk,chessbox,lanternpost --heights cellarladder=2.7,hearthfoot=2.5,keeperlantern=0.45,cellarshelf=1.9,cellarpost=2.7,trunk=0.8,chessbox=0.85,lanternpost=1.7 --ppu 48
  halls (Chapter 2): python3 -I tools/process_flora.py art-src/halls_props.png --rows 1 --cols 4 --kinds coach,covered,chesstable,candle --heights coach=2.5,covered=1.15,chesstable=0.9,candle=0.32 --ppu 48
  keepsakes 3 (Chapter 2): python3 -I tools/process_flora.py art-src/home_keepsakes3.png --rows 1 --cols 2 --kinds keep_codebook,keep_cosy --heights keep_codebook=0.34,keep_cosy=0.38 --ppu 48
  keepsakes 4 (talk step 6): python3 -I tools/process_flora.py art-src/home_keepsakes4.png --rows 1 --cols 3 --kinds keep_coin,keep_jug,keep_drawing --heights keep_coin=0.22,keep_jug=0.3,keep_drawing=0.44 --ppu 48
  animals (world step 4b): python3 -I tools/process_flora.py art-src/animals.png --rows 3 --cols 4 --kinds sparrow,sparrowup,sparrowdown,pigeon,hen,henpeck,rooster,chick,duck,crow,butterfly,butterflyshut --heights sparrow=0.3,sparrowup=0.38,sparrowdown=0.3,pigeon=0.42,hen=0.6,henpeck=0.52,rooster=0.78,chick=0.26,duck=0.42,crow=0.48,butterfly=0.26,butterflyshut=0.28 --ppu 48
  home furniture: python3 -I tools/prep_home_furniture.py, then python3 -I tools/process_flora.py art-src/home_furniture_fit.png --rows 1 --cols 10 --kinds bed,bedroll,bramchair,stool,suppertable,stool,longtable,coldgrate,greathearth,cellarhatch --heights bed=1.30,bedroll=0.78,bramchair=1.37,stool=0.66,suppertable=1.44,longtable=1.42,coldgrate=1.9,greathearth=2.15,cellarhatch=0.91 --ppu 48
  world step 4e (bar and desk with nobody at them, the letterbox flag down and up): python3 -I tools/process_flora.py art-src/props_4e.png --rows 1 --cols 4 --kinds barcounter,appraisaldesk,letterbox,letterbox --heights barcounter=2.2,appraisaldesk=1.9,letterbox=1.45 --ppu 48
(needs Pillow and numpy)
"""
import sys, argparse, site, os, json, colorsys
sys.path.append(site.getusersitepackages())  # -I leaves the user site off the path
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src')
ap.add_argument('--rows', type=int, default=2); ap.add_argument('--cols', type=int, default=4)
ap.add_argument('--kinds', default='oak,oak,oak,oak,pine,pine,pine,pine')
ap.add_argument('--ppu', type=int, default=32, help='sprite pixels per world unit')
ap.add_argument('--heights', default='', help='world height of the tallest plant of a kind, e.g. oak=5.6,pine=6.2')
ap.add_argument('--colors', type=int, default=64)
ap.add_argument('--skip', default='', help='comma-separated cell indices (row-major) to leave out')
ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'public', 'sprites', 'flora'))
ap.add_argument('--manifest', default=os.path.join(os.path.dirname(__file__), '..', 'src', 'art', 'flora_sheets.js'))
a = ap.parse_args()
kinds = a.kinds.split(','); skip = {int(s) for s in a.skip.split(',') if s}
HEIGHTS = {'oak': 5.6, 'pine': 6.2, 'bush': 1.75, 'berry': 1.6, 'herb': 1.2, 'rock': 1.15, 'ore': 1.25, 'crystal': 1.6,
           'stump': 1.0, 'grass': 0.66, 'flower': 0.62, 'moonpetal': 0.95}
HEIGHTS.update({k: float(v) for k, v in (kv.split('=') for kv in a.heights.split(',') if kv)})

im = np.asarray(Image.open(a.src).convert('RGBA')).astype(np.int32)
H, W = im.shape[:2]
rgb = im[..., :3]

# ---- background mask: keyed against the corner colour (or the file's own alpha if it has one)
if im[..., 3].min() < 200:
    bg = im[..., 3] < 128
else:
    corner = np.median(np.array([rgb[2, 2], rgb[2, W - 3], rgb[H - 3, 2], rgb[H - 3, W - 3]]), axis=0)
    bg = np.abs(rgb - corner).sum(axis=2) < 120
    # key-coloured anti-aliasing (strong red+blue, weak green) counts as background when it touches background
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    fringe = (r > 130) & (b > 130) & (g < np.minimum(r, b) * 0.62) & (np.abs(r - b) < 100)
    for _ in range(max(3, W // 300)):
        near = np.zeros_like(bg); near[1:] |= bg[:-1]; near[:-1] |= bg[1:]; near[:, 1:] |= bg[:, :-1]; near[:, :-1] |= bg[:, 1:]
        bg = bg | (near & fringe)
fg = ~bg
# despill: outline pixels next to the key colour pick up a magenta cast; pull red and blue back down to green
edge = np.zeros_like(bg); grow = bg.copy()
for _ in range(max(3, W // 400)):
    n = grow.copy(); n[1:] |= grow[:-1]; n[:-1] |= grow[1:]; n[:, 1:] |= grow[:, :-1]; n[:, :-1] |= grow[:, 1:]; grow = n
edge = grow & fg & ((rgb[..., 0] + rgb[..., 2]) / 2 > rgb[..., 1] * 1.2 + 8) & (rgb[..., 2] > rgb[..., 1] + 12) & (rgb.max(axis=2) < 150)  # dark outline only: leave pink petals alone
cap = (rgb[..., 1] * 1.1 + 8).astype(np.int32)
rgb = rgb.copy(); rgb[..., 0] = np.where(edge, np.minimum(rgb[..., 0], cap + 14), rgb[..., 0]); rgb[..., 2] = np.where(edge, np.minimum(rgb[..., 2], cap), rgb[..., 2])


def bands(profile, want, total):
    """Split a 1-D occupancy profile into `want` runs separated by empty gaps; fall back to equal cells."""
    on = profile > max(2, profile.max() * 0.01)
    runs, start = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and start is None: start = i
        elif not v and start is not None: runs.append([start, i]); start = None
    runs = [r for r in runs if r[1] - r[0] > total * 0.02]      # drop specks
    while len(runs) > want:                                     # merge across the narrowest gap
        k = min(range(len(runs) - 1), key=lambda i: runs[i + 1][0] - runs[i][1])
        runs[k:k + 2] = [[runs[k][0], runs[k + 1][1]]]
    if len(runs) != want:
        runs = [[total * i // want, total * (i + 1) // want] for i in range(want)]
    return runs


cells = []
for (y0, y1) in bands(fg.sum(axis=1), a.rows, H):
    for (x0, x1) in bands(fg[y0:y1].sum(axis=0), a.cols, W):
        sub = fg[y0:y1, x0:x1]; ys = np.where(sub.any(axis=1))[0]; xs = np.where(sub.any(axis=0))[0]
        cells.append((x0 + xs[0], y0 + ys[0], x0 + xs[-1] + 1, y0 + ys[-1] + 1))
assert len(cells) == len(kinds), f'found {len(cells)} plants but --kinds names {len(kinds)}'

# One scale for each family, so trees keep their relative sizes.
tallest = {}
for i, (x0, y0, x1, y1) in enumerate(cells):
    if i not in skip: tallest[kinds[i]] = max(tallest.get(kinds[i], 0), y1 - y0)
want_h = {k: HEIGHTS.get(k, 1.5) for k in tallest}


def recolour(img, hue, sat, val, bark=None, lift=0.0):
    """Shift foliage (green hues) to another hue; optionally tint the rest (bark)."""
    px = np.asarray(img).copy(); out = px.copy()
    for y in range(px.shape[0]):
        for x in range(px.shape[1]):
            r, g, b, al = px[y, x]
            if al == 0: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if 0.135 < h < 0.52 and s > 0.12:       # yellow highlights .. blue-green shadows = leaves
                nh = (hue - (h - 0.33) * 0.35) % 1  # lit leaves lean warm, shaded leaves lean cool
                s = s * (1 - lift * max(0.0, 0.33 - h) * 4)  # optionally wash the highlights out toward white
                nr, ng, nb = colorsys.hsv_to_rgb(nh, min(1, s * sat), min(1, v * val))
            elif bark:
                nr, ng, nb = colorsys.hsv_to_rgb((h + bark[0]) % 1, min(1, s * bark[1]), min(1, v * bark[2]))
            else: continue
            out[y, x] = (int(nr * 255), int(ng * 255), int(nb * 255), al)
    return Image.fromarray(out)


def strip_streams(img, ppu):
    """Find the thin falling-water streams drawn on a fountain, paint them out and return where they were
    ([x from the centre line, bottom, top] in world units) so the game can draw them as moving water instead."""
    px = np.asarray(img).copy(); H_, W_ = px.shape[:2]
    r_, g_, b_, a_ = [px[..., i].astype(int) for i in range(4)]
    wet = (a_ > 0) & (b_ >= r_ - 3) & (np.maximum(np.maximum(r_, g_), b_) > 150)  # blue or white: stone is always warmer than that
    thin = np.zeros_like(wet)
    for y in range(H_):
        x = 0
        while x < W_:
            if not wet[y, x]: x += 1; continue
            x1 = x
            while x1 < W_ and wet[y, x1]: x1 += 1
            if x1 - x <= 3: thin[y, x:x1] = True
            x = x1
    seen = np.zeros_like(thin); out = px.copy(); info = []
    for y0 in range(H_):
        for x0 in range(W_):
            if not thin[y0, x0] or seen[y0, x0]: continue
            stack = [(y0, x0)]; seen[y0, x0] = True; comp = []
            while stack:
                y, x = stack.pop(); comp.append((y, x))
                for dy in range(-12, 13):
                    for dx in (-1, 0, 1):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < H_ and 0 <= xx < W_ and thin[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; stack.append((yy, xx))
            ys = [c[0] for c in comp]; xs = [c[1] for c in comp]
            if max(ys) - min(ys) < 0.25 * ppu or max(xs) - min(xs) > 5: continue  # a glint on the water, not a stream
            for (y, x) in comp:
                def behind(step):
                    xx = x + step
                    while 0 <= xx < W_ and thin[y, xx]: xx += step
                    return px[y, xx].astype(int) if 0 <= xx < W_ and px[y, xx, 3] > 0 else None
                l, r = behind(-1), behind(1)
                out[y, x] = (l + r) // 2 if l is not None and r is not None else 0
            info.append([round((sum(xs) / len(xs) + 0.5 - W_ / 2) / ppu, 3), round((H_ - 1 - max(ys)) / ppu, 3), round((H_ - min(ys)) / ppu, 3)])
    return Image.fromarray(out), sorted(info)


def measure(img, ppu, conifer):
    al = np.asarray(img)[..., 3] > 0; h, w = al.shape
    widths = al.sum(axis=1)[::-1]                    # row widths, bottom row first
    trunk = max(2.0, float(np.median(widths[2:max(4, h // 12)])))
    # the bare trunk ends where the silhouette first gets clearly wider than the trunk and stays that way
    u0 = 0
    for i in range(h - 3):
        if all(widths[i + k] > trunk * 2.2 for k in range(3)): u0 = i; break
    cols = np.where(al[:h - u0].any(axis=0))[0]; cx = w / 2
    hw = max(cx - cols[0], cols[-1] + 1 - cx)
    if not conifer:                                  # a blob: use the typical half-width, not the widest leaf
        half = [max(cx - np.where(r)[0][0], np.where(r)[0][-1] + 1 - cx) for r in al[:h - u0] if r.any()]
        hw = float(np.percentile(half, 85))
    return {'u0': round(u0 / ppu, 2), 'u1': round(h / ppu, 2), 'hw': round(hw / ppu, 2)}


os.makedirs(a.out, exist_ok=True)
manifest, counts = {}, {}
PREFIX = 'export const FLORA_SHEETS = '
if os.path.exists(a.manifest):  # keep the kinds this run does not produce
    old = open(a.manifest).read(); manifest = json.loads(old[old.index(PREFIX) + len(PREFIX):].rstrip().rstrip(';'))
for k in set(kinds) | (set() if 'oak' not in kinds else {'autumn', 'blossom', 'chaos'}) | (set() if 'grass' not in kinds else {'chaosgrass'}): manifest.pop(k, None)
HUE_NUDGE = {'crystal': (0.5, 0.74, 0.12)}
STONE = {'statue': 0.4, 'fountain': 0.4, 'stele': 0.45, 'waypoint': 0.45}
VARIANTS = {'autumn': dict(hue=0.052, sat=1.25, val=1.1), 'blossom': dict(hue=0.94, sat=0.6, val=1.3, lift=0.9),
            'chaos': dict(hue=0.78, sat=0.95, val=0.82, bark=(0.72, 0.9, 0.62))}
for i, (x0, y0, x1, y1) in enumerate(cells):
    kind = kinds[i]
    if i in skip: continue
    crop = np.dstack([rgb[y0:y1, x0:x1], np.where(fg[y0:y1, x0:x1], 255, 0)]).astype(np.uint8)
    scale = want_h[kind] * a.ppu / tallest[kind]
    tw, th = max(1, round((x1 - x0) * scale)), max(1, round((y1 - y0) * scale))
    # premultiplied box downscale so the keyed background never bleeds into edge pixels, then hard alpha
    pm = crop.astype(np.float32); pm[..., :3] *= pm[..., 3:4] / 255
    small = np.dstack([np.asarray(Image.fromarray(pm[..., c].astype(np.uint8)).resize((tw, th), Image.BOX)) for c in range(4)]).astype(np.float32)
    alpha = small[..., 3]; solid = alpha >= 128
    col = np.where(alpha[..., None] > 0, small[..., :3] * 255 / np.maximum(alpha[..., None], 1), 0).clip(0, 255).astype(np.uint8)
    q = Image.fromarray(col).quantize(a.colors, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    out = np.dstack([np.asarray(q), np.where(solid, 255, 0).astype(np.uint8)]); out[~solid] = 0
    # centre the trunk on the canvas, since sprites are anchored at bottom-centre
    base = np.where(solid[-max(2, th // 40):].any(axis=0))[0]; tx = (base[0] + base[-1] + 1) / 2
    half = int(np.ceil(max(tx, tw - tx))); canvas = np.zeros((th, half * 2, 4), np.uint8)
    off = int(round(half - tx)); canvas[:, off:off + tw] = out
    img = Image.fromarray(canvas)
    n = counts.get(kind, 0); counts[kind] = n + 1
    if kind in HUE_NUDGE:  # e.g. generated blue crystals -> the game's chaos violet
        lo_h, hi_h, dh = HUE_NUDGE[kind]; px = np.asarray(img).copy()
        for yy in range(px.shape[0]):
            for xx in range(px.shape[1]):
                r_, g_, b_, al = px[yy, xx]
                if al:
                    h_, s_, v_ = colorsys.rgb_to_hsv(r_ / 255, g_ / 255, b_ / 255)
                    if lo_h < h_ < hi_h and s_ > 0.2: px[yy, xx, :3] = [int(c * 255) for c in colorsys.hsv_to_rgb((h_ + dh) % 1, s_, v_)]
        img = Image.fromarray(px)
    streams = None
    if kind == 'fountain':  # before the stone fix below warms the white water; twice, as a stream can be two pixels wide
        img, s1 = strip_streams(img, a.ppu); img, s2 = strip_streams(img, a.ppu); streams = []
        for st in sorted(s1 + s2):  # merge pieces of the same stream
            if streams and abs(streams[-1][0] - st[0]) < 0.05 and st[1] <= streams[-1][2] + 0.2: streams[-1] = [streams[-1][0], min(streams[-1][1], st[1]), max(streams[-1][2], st[2])]
            else: streams.append(st)
    if kind in STONE:  # generated stone comes out pinkish next to the magenta key: pull it back to a warm grey, keep the moss and any water
        px = np.asarray(img).copy()
        for yy in range(px.shape[0]):
            for xx in range(px.shape[1]):
                r_, g_, b_, al = px[yy, xx]
                if al:
                    h_, s_, v_ = colorsys.rgb_to_hsv(r_ / 255, g_ / 255, b_ / 255)
                    if not (((0.17 < h_ < 0.45 or 0.47 < h_ < 0.72) and s_ > 0.22) or s_ > 0.5): px[yy, xx, :3]  # moss, water and gems keep their colour = [int(c * 255) for c in colorsys.hsv_to_rgb(0.09, s_ * STONE[kind], v_)]
        img = Image.fromarray(px)
    family = [(kind, img)] + ([(k, recolour(img, **v)) for k, v in VARIANTS.items()] if kind == 'oak' else [])
    if kind == 'grass': family.append(('chaosgrass', recolour(img, hue=0.78, sat=0.95, val=0.8)))
    for k, pic in family:
        name = f'{k}_{n}.png'; pic.save(os.path.join(a.out, name))
        entry = {'file': name, 'w': pic.width, 'h': pic.height, 'ppu': a.ppu, **measure(pic, a.ppu, kind == 'pine')}
        if kind == 'pine': entry['tri'] = True
        if streams: entry['streams'] = streams
        manifest.setdefault(k, []).append(entry)
        print(f'{name:16} {pic.width}x{pic.height}  trunk to {entry["u0"]}u, top {entry["u1"]}u, canopy half-width {entry["hw"]}u')

with open(a.manifest, 'w') as f:
    f.write('// Generated by tools/process_flora.py - do not edit by hand. Drawn tree and bush sprites in public/sprites/flora/\n'
            '// and their measured shapes in world units at scale 1 (u0 = top of the bare trunk, u1 = top of the plant, hw =\n'
            '// canopy half-width, tri = cone). Remove a kind (or empty the object) to go back to its procedural sprite.\n'
            + PREFIX + json.dumps(manifest, indent=1) + ';\n')
print('wrote', os.path.relpath(a.manifest))
