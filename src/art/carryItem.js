// The item plane spans about 48 character pixels. Measure its silhouette
// once per loaded icon, leaving the pickup and inventory textures untouched.
const SIZE = 48, SUPPORT = 30;
const offsets = new WeakMap();
const fallback = { x: 0, y: 1 / 3 };

function measure(image) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  ctx.drawImage(image, 0, 0, SIZE, SIZE);
  const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;
  const solid = (x, y) => pixels[(y * SIZE + x) * 4 + 3] >= 128;

  // Centre the lowest eight rows over the palms. Limit the shift for long
  // diagonals such as a staff, whose handle is near a corner of its icon.
  let bottom = -1, left = SIZE, right = -1;
  for (let y = SIZE - 1; y >= 0 && y > bottom - 8; y--) {
    for (let x = 0; x < SIZE; x++) {
      if (!solid(x, y)) continue;
      if (bottom < 0) bottom = y;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  if (bottom < 0) return fallback;
  const dx = Math.max(-8, Math.min(8, Math.round((SIZE - 1 - left - right) / 2)));
  const start = (SIZE - SUPPORT) / 2 - dx;
  // Seat the last solid row over the support one pixel behind its lip.
  // The offset is measured from the grip to the icon centre, positive up.
  for (let y = bottom; y >= 0; y--) {
    for (let x = start; x < start + SUPPORT; x++) {
      if (solid(x, y)) return { x: dx / SIZE, y: (y - SIZE / 2) / SIZE };
    }
  }
  return fallback;
}

export function carryItemOffset(image) {
  if (!image || image.complete === false || !(image.naturalWidth ?? image.width)) return fallback;
  if (!offsets.has(image)) {
    try { offsets.set(image, measure(image)); }
    catch { offsets.set(image, fallback); } // Canvas readback may be unavailable.
  }
  return offsets.get(image);
}
