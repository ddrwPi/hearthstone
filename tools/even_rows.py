"""Even out a 6x3 pose grid whose rows were drawn at different sizes: each row strip is scaled so its standing
figure (leftmost) is as tall as the shortest row's. usage: even_rows.py <grid.png> <out.png>"""
import sys, site
sys.path.append(site.getusersitepackages())
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); W, H = im.size; px = im.load()
bg = px[2, 2]
def fg(p): return abs(p[0] - bg[0]) + abs(p[1] - bg[1]) + abs(p[2] - bg[2]) > 120
rows = []
for r in range(3):
    y1, y2 = r * H // 3, (r + 1) * H // 3
    ys = [y for y in range(y1, y2) for x in range(0, W // 6, 2) if fg(px[x, y])]
    rows.append((y1, y2, max(ys) - min(ys) + 1))
target = min(h for _, _, h in rows)
print('standing heights', [h for _, _, h in rows], 'target', target)
res = Image.new('RGB', (W, H), bg)
for y1, y2, h in rows:
    strip = im.crop((0, y1, W, y2)); f = target / h
    if abs(f - 1) > 0.01:
        strip = strip.resize((round(W * f), round((y2 - y1) * f)), Image.LANCZOS)
    res.paste(strip, ((W - strip.width) // 2, y1 + ((y2 - y1) - strip.height) // 2))
res.save(out)
