// Index roots by tile once per visit. A bucket can hold several kinds of plant from different
// sprite batches. Solid hedges can share those batches but never enter the index.
const AIM = 0.8, PATCH_RADIUS = 1.25;

export class GroundCoverIndex {
  constructor(def, batches) {
    this.def = def;
    this.batches = batches;
    this.cells = new Map();
    this.halfWidth = this.reach = 0;
    batches.forEach(({ list, halfWidth, reach }, batch) => {
      list.forEach((p, slot) => {
        if (!p.scattered) return;
        p.batch = batch; p.slot = slot;
        this.halfWidth = Math.max(this.halfWidth, halfWidth * p.s);
        this.reach = Math.max(this.reach, reach * p.s);
        const key = this.key(p);
        if (!this.cells.has(key)) this.cells.set(key, new Set());
        this.cells.get(key).add(p);
      });
    });
  }

  key(p) { return Math.floor(p.z) * this.def.w + Math.floor(p.x); }

  visit(x0, z0, x1, z1, fn) {
    const { w, d } = this.def;
    for (let z = Math.max(0, Math.floor(z0)); z <= Math.min(d - 1, z1); z++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(w - 1, x1); x++) {
        const roots = this.cells.get(z * w + x);
        if (roots) fn(roots);
      }
    }
  }

  // Fill the gap with the last instance, including its current foliage fade. Only the
  // moved transform needs uploading. The original bounding sphere still encloses the batch.
  remove(p) {
    this.preview(); // Drop any tint before reusing a slot.
    const key = this.key(p), roots = this.cells.get(key);
    roots.delete(p);
    if (!roots.size) this.cells.delete(key);
    const { list, mesh } = this.batches[p.batch], i = p.slot, last = list.pop();
    mesh.count = list.length;
    if (i === list.length) return;
    list[i] = last;
    if (last.scattered) last.slot = i;
    const matrix = mesh.instanceMatrix, fade = mesh.geometry.attributes.aFade;
    matrix.copyAt(i, matrix, list.length);
    matrix.addUpdateRange(i * matrix.itemSize, matrix.itemSize);
    matrix.needsUpdate = true;
    if (fade) { fade.copyAt(i, fade, list.length); fade.needsUpdate = true; }
  }

  // Include plants rooted in front of a building or bed whose projected sprites overhang it.
  clearFootprint(x, z, halfW, halfD) {
    const pad = halfW + this.halfWidth;
    this.visit(x - pad, z - halfD, x + pad, z + halfD + this.reach, (roots) => {
      for (const p of roots) {
        const { halfWidth, reach } = this.batches[p.batch];
        if (Math.abs(p.x - x) <= halfW + halfWidth * p.s && p.z >= z - halfD && p.z - reach * p.s <= z + halfD) this.remove(p);
      }
    });
  }

  // A circle just ahead of the player. Aim at the plant closest to the axe head.
  target(pos, face) {
    if (!this.def.tiles[this.key(pos)]?.clearable) return null;
    const x = pos.x + face.x * AIM, z = pos.z + face.y * AIM;
    let best = null, distance = AIM ** 2;
    this.visit(x - AIM, z - AIM, x + AIM, z + AIM, (roots) => {
      for (const p of roots) {
        if (!p.clearKey) continue;
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (d < distance) { best = p; distance = d; }
      }
    });
    return best;
  }

  // The preview and the axe use the same whole tiles, even when only one root is in range.
  patch(target) {
    const cut = [];
    if (!target?.clearKey || !this.cells.get(this.key(target))?.has(target)) return cut;
    const { x, z } = target, r = PATCH_RADIUS;
    this.visit(x - r, z - r, x + r, z + r, (roots) => {
      for (const p of roots) {
        if (!p.clearKey || (p.x - x) ** 2 + (p.z - z) ** 2 > r ** 2) continue;
        for (const root of roots) if (root.clearKey) cut.push(root);
        break;
      }
    });
    return cut;
  }

  // Warm the selected plants in their existing draw calls. No work while the aim stays put.
  preview(target) {
    if (this.aim === target) return;
    const tint = (p, r, g, b) => {
      const color = this.batches[p.batch].mesh.instanceColor;
      color.setXYZ(p.slot, r, g, b);
      color.addUpdateRange(p.slot * 3, 3);
      color.needsUpdate = true;
    };
    if (this.aim) for (const p of this.marked) tint(p, 1, 1, 1);
    this.aim = target;
    this.marked = this.patch(target);
    for (const p of this.marked) tint(p, 2.6, 2.1, 1.25);
  }

  clearPatch(target) {
    const cut = this.patch(target);
    for (const p of cut) this.remove(p);
    return cut;
  }
}
