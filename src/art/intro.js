// The same shot timings drive the New Game canvas and the high-resolution film.
// All positions are in the original camera field, 1672 by 940.5.
export const INTRO_ART = [
  '01-highfire',
  '02-sundering',
  '03-grip',
  '04-witnesses',
  '05-blink',
  '06-gust',
  '07-settle',
  '08-chaos',
  '09-road',
  '10-rift',
  '11a-prowl',
  '11-hound',
  '12a-before',
  '12-strength',
  '13-rescue',
  '14-marks',
  '15b-palm',
  '16-ranks',
  '17-station',
  '18-wealth',
  '19-worth',
  '20-steps',
  '21-registry',
  '22-summons',
  '23-emberhollow',
  '24-gate',
];

export function createIntroRenderer(canvas) {
  const scratch = document.createElement('canvas');
  const pictures = INTRO_ART.map(() => new Image());
  const draw = createIntroPainter(canvas, pictures, scratch, { fadeOut: false });
  const ready = Promise.all(
    pictures.map(
      (im, i) =>
        new Promise((resolve, reject) => {
          im.decoding = 'async';
          im.onload = () => resolve();
          im.onerror = () => reject(new Error('Missing intro cel: ' + INTRO_ART[i]));
          im.src = 'intro/' + INTRO_ART[i] + '.webp';
        }),
    ),
  ).then(() => Promise.all(pictures.slice(0, 2).map((im) => im.decode())));
  return {
    ready,
    draw: (seconds) => draw(Math.floor(seconds * 24)),
    dispose() {
      for (const im of pictures) im.removeAttribute('src');
      scratch.width = 0;
    },
  };
}

export function createIntroPainter(canvas, frames, maskCanvas, { fadeOut = true } = {}) {
  const [
    night,
    scar,
    grip,
    mother,
    blink,
    gust,
    settle,
    fall,
    path,
    tear,
    prowl,
    hound,
    before,
    strength,
    rescue,
    marks,
    assay,
    ranks,
    station,
    wealth,
    worth,
    steps,
    registry,
    summons,
    town,
    gate,
  ] = frames;
  const outW = canvas.width;
  const c = canvas.getContext('2d', { alpha: false });
  maskCanvas.width = 1672;
  maskCanvas.height = 941;
  const W = 1672,
    H = 940.5,
    CX = W / 2,
    CY = H / 2,
    FPS = 24;
  const TAU = Math.PI * 2,
    { sin, cos, abs, exp, sqrt, pow } = Math;
  function clamp(t, min = 0, max = 1) {
    return Math.max(min, Math.min(max, t));
  }
  function ramp(a, b, t) {
    return clamp((t - a) / (b - a));
  }
  function mix(a, b, p) {
    return a + (b - a) * p;
  }
  function smooth(a, b, t) {
    const p = ramp(a, b, t);
    return p * p * (3 - 2 * p);
  }
  function eout(a, b, t) {
    return 1 - pow(1 - ramp(a, b, t), 3);
  }
  function bell(x, w) {
    return exp((-x * x) / (w * w));
  }
  function hit(t, d) {
    return t >= 0 ? exp(-t / d) : 0;
  }
  function random(i) {
    const t = sin(i * 242.71 + 54.342) * 45397.152;
    return t - Math.floor(t);
  }
  function hash(i, p = 0) {
    return random(i * 153.757 + p * 20.2);
  }
  function within(f) {
    c.save();
    f();
    c.restore();
  }
  function img(im) {
    c.drawImage(im, 0, 0, W, H);
  }
  function polygon(p) {
    c.beginPath();
    c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) c.lineTo(...p[i]);
    c.closePath();
  }
  function solid(p, col, alpha = 1) {
    if (alpha <= 0) return;
    c.save();
    polygon(p);
    c.globalAlpha *= clamp(alpha);
    c.fillStyle = col;
    c.fill();
    c.restore();
  }
  function stroke(p, col, w, alpha = 1) {
    if (alpha <= 0) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineJoin = 'miter';
    c.beginPath();
    c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) c.lineTo(...p[i]);
    c.stroke();
    c.restore();
  }
  function veil(color, amount, blend = 'source-over') {
    if (amount < 0.001) return;
    c.save();
    c.globalCompositeOperation = blend;
    c.globalAlpha *= clamp(amount);
    c.fillStyle = color;
    c.fillRect(-300, -300, W + 600, H + 600);
    c.restore();
  }
  function glow(x, y, r, hue, alpha, aspect = 1) {
    if (alpha < 0.002 || r < 0.1) return;
    c.save();
    c.translate(x, y);
    c.scale(1, aspect);
    c.globalCompositeOperation = 'screen';
    c.globalAlpha *= clamp(alpha);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, hue);
    g.addColorStop(0.25, hue + '9a');
    g.addColorStop(0.6, hue + '30');
    g.addColorStop(1, hue + '00');
    c.fillStyle = g;
    c.fillRect(-r, -r, r * 2, r * 2);
    c.restore();
  }
  function shine(x, y, r, opacity, col = '#fff3ff') {
    if (opacity < 0.01) return;
    c.save();
    c.translate(x, y);
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = clamp(opacity);
    glow(0, 0, r * 0.67, col, 0.6);
    const w = r * 0.035;
    solid(
      [
        [-r, 0],
        [-w, -w],
        [0, -0.68 * r],
        [w, -w],
        [r, 0],
        [w, w],
        [0, 0.68 * r],
        [-w, w],
      ],
      col,
    );
    c.restore();
  }
  function cam(zoom, fx, fy, dx = 0, dy = 0, r = 0) {
    fx = clamp(fx, (CX + dx + 2) / zoom, W - (CX - dx + 2) / zoom);
    fy = clamp(fy, (CY + dy + 2) / zoom, H - (CY - dy + 2) / zoom);
    c.translate(CX + dx, CY + dy);
    c.rotate(r);
    c.scale(zoom, zoom);
    c.translate(-fx, -fy);
  }
  function flicker(t) {
    return 0.6 + 0.15 * sin(t * 12.3) + 0.1 * sin(t * 21.1 + 2.5) + 0.08 * sin(t * 33) + 0.07 * sin(t * 27.7 + 2.03);
  }
  function embers(t, group = 0) {
    const fire = group === 0;
    for (let i = 0; i < (fire ? 74 : 40); i++) {
      const phase = (t / (1.4 + hash(i) * 2.3) + hash(i, 1)) % 1,
        seed = hash(i, 2),
        depth = hash(i, 7);
      const speed = 0.62 + depth * 0.68,
        sway = sin(i + phase * 5) * 22 * speed;
      const x = (fire ? 54 + seed * 105 : seed * W) + sway + phase * (fire ? 170 : 290) * speed;
      const y = (fire ? 727 : 1040) - phase * (fire ? 310 + hash(i, 5) * 335 : 760 + hash(i, 5) * 870) * speed;
      const size = (fire ? 0.66 : 1.25) * (1 + pow(depth, 3) * 4) * (1.1 - phase * 0.55);
      const a = smooth(0, 0.12, phase) * smooth(1, 0.6, phase) * (0.72 + 0.24 * sin(i + phase * 16));
      if (x < 0 || y < 0 || x > W || y > H || a < 0.03) continue;
      c.save();
      c.translate(x, y);
      c.rotate(0.31 + 0.67 * sin(phase * 8 + i * 4));
      const s = size;
      if (s > 1.3) glow(0, 0, s * 4.1, '#ff6518', a * 0.72);
      solid(
        [
          [-s * 0.65, 0],
          [0.3 * s, -s * 2.6],
          [s * 0.65, -s * 0.3],
          [-0.35 * s, s * 1.8],
        ],
        i % 4 ? '#ffac4c' : '#ff732a',
        a,
      );
      if (s > 1.2)
        solid(
          [
            [-s * 0.22, 0],
            [s * 0.42, -s * 1.9],
            [0.36 * s, -s * 0.15],
            [-0.35 * s, s],
          ],
          '#fff5bb',
          a,
        );
      c.restore();
    }
  }
  // The fire, window glints and river play independently of the camera.
  function lights(t) {
    const f = flicker(t);
    glow(105, 690, 178 + f * 41, '#fb590e', 0.17 + 0.28 * f);
    glow(115, 642, 67 + 53 * f, '#ffb331', 0.18 + f * 0.3, 1.35);
    for (let i = 0; i < 13; i++) {
      const u = (t * (1.08 + hash(i) * 0.83) + hash(i, 1)) % 1;
      const x = 60 + hash(i, 3) * 83 + u * 21 + 13 * sin(t * 3.9 + i * 2.4),
        y = 709 - u * (85 + hash(i, 5) * 91);
      const a = sin(Math.PI * u),
        s = 4 + hash(i, 6) * 6;
      solid(
        [
          [x - s, y + 16],
          [x + s * 0.35, y - 5],
          [x + s * 1.9, y - s * 3.4],
          [x + s * 0.7, y],
          [x + s * 0.87, y + 6],
          [x, y + 21],
        ],
        '#ffe08a',
        a * 0.65,
      );
    }
    embers(t);
    for (const [x, y] of [
      [1564, 619],
      [1342, 651],
      [1642, 651],
    ])
      glow(x, y, 30, '#fe7139', 0.15 + 0.43 * flicker(t + x));
    for (let i = 0; i < 22; i++) {
      const u = hash(i, 2),
        y = 870 + u * 73,
        x = 1097 + hash(i, 0) * 371 + u * 67,
        s = hash(i, 9) * 18 + 3;
      const alpha = pow(0.5 + 0.5 * sin(i * 11 + t * (2.7 + hash(i, 1) * 5.3)), 3);
      solid(
        [
          [x - s, y],
          [x, y - 1],
          [x + s, y],
          [x, y + 1],
        ],
        i % 3 ? '#ffdfa8' : '#e4e1ff',
        0.55 * alpha,
      );
    }
    for (const [i, [x, y]] of [
      [512, 639],
      [1428, 752],
      [777, 700],
      [561, 589],
      [361, 711],
      [1256, 694],
      [1116, 872],
      [1328, 881],
    ].entries())
      shine(x, y, 10 + i * 0.57, 0.58 * pow(0.5 + 0.5 * sin(i * 10.8 + t * 2.9), 4), '#ffe491');
  }
  function particles(t, base, count, strength = 1) {
    for (let i = 0; i < count; i++) {
      const u = (t * (0.17 + hash(i) * 0.34) + hash(i, 1)) % 1;
      const x = base + (hash(i, 2) - 0.5) * W * 0.96 + sin(u * 6.1 + i * 2.8) * 49;
      const y = 792 - u * 770;
      const a = pow(sin(u * Math.PI), 1.2) * (0.48 + 0.41 * sin(i + t * 3.18)) * strength;
      const s = 0.75 + 2.94 * pow(hash(i, 5), 3);
      solid(
        [
          [x - s * 0.68, y + 0.45 * s],
          [x + 0.29 * s, y - 1.8 * s],
          [x + 0.56 * s, y],
          [x - 0.32 * s, y + 1.1 * s],
        ],
        '#e8ceff',
        a,
      );
      if (s > 1.9) glow(x, y, s * 4, '#b07eff', a * 0.7);
    }
  }
  // Local pinpoints along the exact edges of the generated sky scar.
  const seam = [
    [1189, 606],
    [1156, 553],
    [1123, 531],
    [1106, 504],
    [1010, 488],
    [987, 417],
    [868, 381],
    [724, 342],
    [711, 234],
    [664, 198],
    [517, 154],
    [492, 125],
    [141, -4],
  ];
  function along(p) {
    const k = clamp(p) * (seam.length - 1),
      i = Math.min(seam.length - 2, Math.floor(k));
    return [mix(seam[i][0], seam[i + 1][0], k - i), mix(seam[i][1], seam[i + 1][1], k - i)];
  }
  // A near-to-far wipe following an oblique wavefront, plus discrete reflection flashes.
  const m = maskCanvas.getContext('2d');
  function gradedMatte(layer, gradient) {
    m.clearRect(0, 0, W, 941);
    m.drawImage(layer, 0, 0, W, 941);
    m.globalCompositeOperation = 'destination-in';
    m.fillStyle = gradient;
    m.fillRect(0, 0, W, 941);
    m.globalCompositeOperation = 'source-over';
    c.drawImage(maskCanvas, 0, 0, W, H);
  }
  function skyBreak(t) {
    img(night);
    const a = t - 3.405;
    for (let i = 0; i < 39; i++) {
      const x = 60 + hash(i) * 1556,
        y = hash(i, 3) * 393;
      shine(x, y, 1.4 + hash(i, 5) * 5, 0.75 * pow(0.5 + 0.5 * sin(i * 5.7 + t * (1.6 + hash(i, 1) * 2.4)), 4));
    }
    glow(1189, 606, 109, '#b078ff', 0.72 * bell(a - 0.031, 0.098), 0.74);
    if (a >= 0) {
      const p = clamp(
        0.034 +
          0.27 * eout(0, 0.18, a) +
          0.18 * smooth(0.14, 0.27, a) +
          0.247 * eout(0.265, 0.51, a) +
          0.28 * smooth(0.455, 0.72, a),
      );
      const [x, y] = along(p);
      const radius = Math.hypot(x - 1189, y - 606);
      if (a < 0.74) {
        const r = radius + 40 * smooth(0.55, 0.71, a),
          start = Math.max(0, r - 100),
          end = r + 122;
        const g = m.createRadialGradient(1189, 606, start, 1189, 606, end);
        for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, 'rgba(0,0,0,' + (1 - smooth(0.09, 0.93, i / 12)) + ')');
        gradedMatte(scar, g);
      } else img(scar);
      if (p < 1) {
        const k = p * (seam.length - 1);
        const pts = [...seam.slice(0, Math.floor(k) + 1), [x, y]];
        stroke(pts, '#c378ff', 6, 0.35);
        stroke(pts, '#ffffff', 1.8, 0.86);
        shine(x, y, 61 + 37 * sin(a * 25), 0.89);
        glow(x, y, 175, '#ba77ff', 0.77);
      }
      const glass = t - 4.1666;
      for (let i = 0; i < 13; i++) {
        const [x, y] = seam[i];
        const st = hit(glass - i * 0.031, 0.41),
          flick = pow(0.5 + 0.5 * sin(4 * t + i * 1.81), 4);
        const v = smooth(i - 0.33, i + 0.22, p * 12);
        glow(x, y, 126 + 53 * st, '#a358ff', (0.15 + st * 0.41 + 0.105 * flick) * v, 0.77);
        shine(x, y, 12 + 38 * st, (0.27 * flick + 0.74 * st) * v);
      }
      glow(1117, 554, 383, '#b27aff', 0.5 * bell(a - 0.154, 0.16), 0.64);
      glow(783, 354, 930, '#a965ff', 0.38 * hit(glass, 0.43), 0.58);
      if (glass >= 0) {
        shatter(glass);
        particles(glass, 815, 59, smooth(0, 0.6, glass) * 0.85);
      }
      veil('#d8caff', 0.24 * hit(glass, 0.14) + 0.08 * hit(a, 0.14), 'screen');
    }
    lights(t);
  }
  // Small pieces of the sky rotate in depth. Their highlights change as the normal turns.
  function glass(x, y, s, phi, theta, a) {
    if (a < 0.01 || x < -120 || x > W + 120 || y > H + 120 || y < -120) return;
    c.save();
    c.translate(x, y);
    c.rotate(phi);
    c.scale(s * (0.07 + 0.93 * abs(cos(theta))), s);
    const flash = pow(abs(sin(theta + 0.3)), 6);
    c.globalAlpha = clamp(a);
    solid(
      [
        [-0.52, -0.11],
        [0.21, -1.23],
        [0.41, 0.32],
        [-0.18, 1.17],
      ],
      flash > 0.62 ? '#f8e6ff' : '#b17bff',
      0.44 + 0.41 * flash,
    );
    solid(
      [
        [-0.52, -0.11],
        [0.21, -1.23],
        [-0.18, 1.17],
      ],
      '#33216f',
      0.49,
    );
    solid(
      [
        [-0.52, -0.11],
        [0.21, -1.23],
        [-0.389, -0.062],
        [-0.18, 1.17],
      ],
      '#fffaff',
      0.95,
    );
    stroke(
      [
        [0.21, -1.23],
        [0.41, 0.32],
        [-0.18, 1.17],
      ],
      '#f4eaff',
      0.055 + 0.03 * flash,
      0.93,
    );
    stroke(
      [
        [-0.5, -0.11],
        [0.4, 0.32],
      ],
      '#f8e7ff',
      0.042,
      0.8,
    );
    c.restore();
  }
  function shatter(t) {
    for (let i = 0; i < 46; i++) {
      const u = t - 0.26 * hash(i, 1);
      if (u < 0) continue;
      const [sx, sy] = along(0.06 + hash(i) * 0.89),
        d = hash(i, 6);
      const v = pow(u, 0.56) * (75 + 190 * d);
      const vx = hash(i, 2) * 2 - 1,
        vy = hash(i, 3) * 1.7 - 0.69;
      const x = sx + v * vx,
        y = sy + v * vy + u * u * 27;
      const s = (1.4 + pow(d, 3) * 14) * (0.4 + pow(u, 0.35) * 0.78);
      glass(
        x,
        y,
        s,
        i + u * (1.6 * vx + 0.42),
        i * 4 + u * (1.3 + d * 3.1),
        smooth(0, 0.15, u) * smooth(2.2, 0.75, u) * 0.85,
      );
    }
  }
  function establish(t) {
    const p = 1 - pow(1 - clamp(t / 3.39), 1.72);
    const j = t - 4.1666,
      r = t - 3.41;
    const power = hit(j, 0.17) * 8 + hit(r, 0.13) * 2.9;
    const z = mix(1.48, 1.031, p) + 0.025 * hit(j, 0.24) + 0.035 * smooth(4.27, 6.12, t);
    const fx = mix(571, 830, p) + 13 * smooth(4.4, 6, t),
      fy = mix(613, 470, p) - 9 * smooth(4.4, 6, t);
    within(() => {
      cam(z, fx, fy, power * cos(t * 97), power * sin(t * 126));
      skyBreak(t);
    });
    veil('#0a051a', 0.13 * (1 - smooth(0.4, 3.35, t)));
  }
  // Full-frame cuts. A silent insert on the hand, then the response to the gust.
  function underFire(t, strength) {
    const pulse = 0.8 + 0.2 * flicker(t);
    glow(40, 807, 398, '#ff7b2c', strength * pulse);
    glow(1421, 752, 126, '#ffa03e', 0.085 * pulse);
    for (let k = 0; k < 40; k++) {
      const v = hash(k, 1),
        u = (hash(k, 0) + t * (0.27 + 0.19 * hash(k, 3))) % 1;
      const scale = 0.7 + 1.72 * v;
      const drift = smooth(5.93, 6.54, t) * (0.24 + hash(k, 4) * 0.51);
      const x = (k < 26 ? 10 + hash(k, 5) * 310 : 1416 + hash(k, 6) * 430) + 110 * u - 420 * drift * u;
      const y = (k < 26 ? 855 : 795) - u * (430 + v * 536) + 37 * sin(u * 4 + k);
      const opacity = 0.95 * sin(Math.PI * u) * (0.7 + 0.3 * sin(6 * t + k));
      if ((x > 183 && x < 1292 && v < 0.88) || opacity < 0.04 || x < 0 || y < 0) continue;
      within(() => {
        c.translate(x, y);
        c.rotate(0.14 + 0.4 * sin(k * 8 + u * 7) - drift);
        c.scale(scale, scale);
        glow(0, 0, 6, '#ff701e', opacity * 0.39);
        solid(
          [
            [-0.91, 0.83],
            [0.04, -2.73],
            [0.86, -0.95],
            [0.12, 1.69],
          ],
          k % 2 ? '#ffae49' : '#ffda90',
          opacity * 0.92,
        );
      });
    }
  }
  function fingers(t) {
    const a = t - 5.08333,
      p = eout(0, 0.83, a);
    within(() => {
      cam(1.015 + 0.036 * p, 836 - 12 * p, 471 - 10 * p);
      img(grip);
      glow(150, 300, 755, '#e85113', 0.036 + 0.046 * flicker(t));
      glow(1180, -50, 810, '#906ce4', 0.08 + 0.05 * smooth(5.22, 5.79, t));
    });
  }
  // The whole expression changes on each key. Hold the face and let the kerchief follow.
  // Use the background plate without overlaid doubles at the ear or hairline.
  function holdFace(plate, eyelid) {
    for (const [x, y, a, b] of eyelid
      ? [
          [750, 210, 61, 85],
          [859, 355, 32, 64],
        ]
      : [[859, 355, 32, 64]]) {
      const msk = m.createRadialGradient(x, y, a, x, y, b);
      msk.addColorStop(0, '#000');
      msk.addColorStop(0.78, '#0001');
      msk.addColorStop(1, '#0000');
      gradedMatte(plate, msk);
    }
  }
  function reaction(t) {
    const n = Math.round(t * 24) - 138;
    const j = smooth(5.885, 6.105, t),
      p = smooth(5.74, 7.49, t);
    const gustLift = bell(t - 6.165, 0.185);
    const strike = bell(t - 7.445, 0.18);
    within(() => {
      cam(1.013 + 0.041 * p + 0.006 * gustLift, 837 - 6 * p, 470 - 13 * p, -2.8 * gustLift, 1.3 * gustLift);
      const plate = n < 7 ? mother : n < 10 ? blink : n < 17 ? gust : settle;
      const hairCel =
        n >= 14 && n < 17
          ? settle
          : (n >= 17 && n < 20) || (n >= 30 && n < 34)
            ? blink
            : (n >= 23 && n < 27) || n >= 37
              ? gust
              : plate;
      img(hairCel);
      if (hairCel !== plate) holdFace(plate, hairCel === blink);
      underFire(t, 0.205 - 0.095 * j);
      // Light from the fracture runs across the upper edge of the cels.
      glow(1517, -130, 1108, '#956ee7', 0.16 + 0.25 * gustLift + 0.24 * strike);
      glow(913, 90, 408, '#ac85fa', 0.045 + 0.098 * gustLift + 0.17 * strike);
      if (n < 7 || n >= 10) {
        glow(764, 210, 18, '#ecd6ff', 0.11 + 0.42 * strike);
        glow(764, 210, 6, '#fbf3ff', 0.07 + 0.61 * strike);
      }
    });
    veil('#c7beff', 0.075 * gustLift + 0.085 * strike, 'screen');
  }
  function stream(t) {
    const a = t - 7.42;
    const h = smooth(8.265, 8.68, t),
      hold = hit(t - 8.416, 0.135);
    const z = 1.14 - 0.113 * eout(7.43, 8.29, t) + 0.082 * h + 0.077 * smooth(8.51, 9.72, t);
    const fly = clamp((t - 8.41) / 1.23);
    const fx = 839 + 26 * fly,
      fy = 428 + 42 * eout(7.36, 8.31, t) + 36 * h + 20 * fly;
    within(() => {
      cam(z, fx, fy, 4 * hold * sin(t * 75), 5 * hold * sin(t * 105));
      img(fall);
      glow(770, 241, 513, '#c286ff', 0.19 + 0.055 * sin(11 * t), 0.59);
      glow(938, 697, 555, '#d6abff', 0.13 + 0.26 * h + 0.16 * hold, 0.98);
      for (const [i, [x, y]] of [
        [438, 146],
        [799, 271],
        [1077, 251],
        [535, 181],
        [1225, 302],
        [622, 380],
        [1131, 385],
        [616, 854],
      ].entries()) {
        const ph = pow(0.5 + 0.5 * cos(7.9 * a + i * 1.51), 5);
        shine(x, y, 15 + 26 * ph, 0.16 + 0.55 * ph);
      }
    });
    // Lines and shards are emitted downwards toward the reader, then fall out of frame.
    for (let i = 0; i < 116; i++) {
      let time = a * 0.45 + 1.12 * fly + 0.08 * h;
      const u = (time * (0.38 + 0.72 * hash(i, 1)) + hash(i)) % 1;
      const deep = hash(i, 5);
      const dist = pow(u, 1.7);
      const x0 = 142 + hash(i, 2) * 1380,
        y0 = 120 + 136 * sin(((x0 - 130) * Math.PI) / 1440);
      const dx = (x0 - 758) * 1.22 + 205;
      const dy = 685 + hash(i, 7) * 580;
      const x = x0 + dist * dx,
        y = y0 + dist * dy;
      const a0 = smooth(0.01, 0.24, u) * smooth(1, 0.76, u);
      if (i % 4 === 0) {
        glass(x, y, (0.19 + 1.55 * dist) * (5 + pow(deep, 3) * 45), 0.5 * i + 2.28 * u, 3.5 * i + u * 4, a0 * 0.87);
      } else {
        const len = (0.029 + 0.108 * deep) * (0.6 + 0.73 * h) * (0.36 + dist * 1.73);
        const w = (deep * 1.93 + 0.65) * (0.44 + dist);
        solid(
          [
            [x - len * dx, y - len * dy],
            [x - w, y],
            [x + 0.24 * len * dx, y + 0.24 * len * dy],
            [x + w, y],
          ],
          i % 5 ? '#f2e2ff' : '#240e59',
          a0 * (0.24 + h * 0.24),
        );
      }
    }
    veil('#dfcfff', 0.22 * hold, 'screen');
  }
  function stubble(t) {
    for (let i = 0; i < 55; i++) {
      const u = clamp((t - hash(i, 4) * 0.36) / 1.88);
      if (!u) continue;
      const f = sqrt(u),
        d = hash(i, 1),
        direction = hash(i, 0) * 2 - 1;
      const x = 1037 + direction * (94 + f * 442) * (0.54 + d),
        y = 747 - f * (102 + hash(i, 3) * 436) + u * u * 34;
      const s = (1 + pow(d, 3) * 12) * f;
      c.save();
      c.translate(x, y);
      c.rotate(i + direction * (f + u) * 1.4);
      const h = 0.17 + 0.95 * abs(cos(i * 3 + f * 2.2));
      c.scale(s, s * h);
      solid(
        [
          [-1, 0.31],
          [-0.52, -0.57],
          [0.22, -0.21],
          [1.13, 0.49],
          [0.19, 0.71],
        ],
        '#100926',
        0.98,
      );
      solid(
        [
          [-1, 0.31],
          [-0.52, -0.57],
          [0.22, -0.21],
          [1.13, 0.49],
          [-0.17, -0.024],
          [-0.52, -0.31],
        ],
        '#da9dff',
        0.93,
      );
      c.restore();
    }
  }
  function road(t) {
    const age = t - 10.82,
      impact = hit(age, 0.127),
      w = smooth(10.47, 10.857, t);
    const a = clamp((t - 9.542) / 3.06);
    const z = 1.014 + 0.098 * a + 0.056 * impact;
    const step = hit(age, 0.18);
    within(() => {
      cam(z, 838 + 23 * a, 470 + 11 * a, 6.28 * step * sin(age * 142), 4.96 * step * cos(age * 94));
      if (age < 0.24) {
        img(path);
        glow(1027, 756, 164, '#b371ff', 0.86 * w, 0.19);
        glow(1027, 745, 320, '#b47bff', 0.59 * w);
        if (age > -0.156) {
          const prog = smooth(-0.156, 0.033, age);
          const sx = 1028 + prog * 145,
            sy = 746 - 761 * prog;
          const thick = 1.1 + 3 * prog;
          stroke(
            [
              [1028, 746],
              [sx, sy],
            ],
            '#bc6fff',
            thick * 4.5,
            0.42,
          );
          stroke(
            [
              [1028, 746],
              [sx, sy],
            ],
            '#fbecff',
            thick,
            0.94,
          );
          shine(sx, sy, 120, 0.96);
        }
      }
      if (age >= 0) {
        if (age < 0.24) {
          const k = eout(0, 0.235, age),
            r = 5 + 1445 * k;
          const g = m.createLinearGradient(1169 - r, -0.185 * r, 1169 + r, 0.185 * r);
          g.addColorStop(0, '#0000');
          g.addColorStop(0.21, '#000c');
          g.addColorStop(0.39, '#000');
          g.addColorStop(0.61, '#000');
          g.addColorStop(0.79, '#000c');
          g.addColorStop(1, '#0000');
          gradedMatte(tear, g);
        } else img(tear);
        const flare = 0.25 + 0.08 * sin(t * 17) + 0.055 * sin(t * 29);
        glow(1029, 757, 327, '#ba6aff', 0.45 + flare, 0.18);
        glow(1028, 757, 205, '#f1c8ff', 0.38 + flare, 0.042);
        shine(1029, 757, 46 + 100 * impact, 0.74);
        for (let i = 0; i < 11; i++) {
          const y = i * 72;
          const side = sin(i * 2.64) > 0 ? -1 : 1;
          const x = 1169 - y * 0.184 + side * 60 * sin((y / 745) * Math.PI);
          glow(x, y, 144, '#a441ff', 0.124 + 0.12 * flicker(t + i));
          const u = pow(0.5 + 0.5 * cos(5.6 * t + i * 0.59), 5);
          shine(x, y, 8 + u * 26, 0.68 * u);
        }
        stubble(age);
        particles(t, 1127, 127, smooth(0, 0.4, age));
      }
      glow(331, 487, 98, '#ff883b', (0.19 + 0.31 * flicker(t * 1.1)) * (1 - w * 0.47));
      glow(329, 490, 36, '#ffae61', 0.36 * flicker(t));
      if (age < 0) particles(t, 811, 40, 0.45);
    });
    veil('#b182ff', 0.16 * bell(age, 0.15), 'screen');
    veil('#e9d9ff', 0.32 * impact, 'screen');
  }

  // Droplets and grain follow ballistic arcs. Brightest at the edge facing the light.
  function scatter(t, x0, y0, width, height, tint, n) {
    for (let i = 0; i < n; i++) {
      const age = t - 0.17 * hash(i, 3);
      if (age < 0) continue;
      const d = hash(i, 2),
        u = age / (0.54 + 0.49 * d);
      if (u > 1) continue;
      const dx = (i % 2 ? 1 : -1) * width * (0.21 + 0.79 * hash(i, 6));
      const h = height * (0.12 + 0.88 * hash(i, 4)),
        x = x0 + dx * (0.12 + u),
        y = y0 - 4 * h * u * (1 - u);
      const s = (1 + 4 * d * d) * (0.45 + 0.55 * sin(Math.PI * u));
      within(() => {
        c.translate(x, y);
        c.rotate(Math.atan2(-4 * h * (1 - 2 * u), dx));
        c.scale(s, s);
        solid(
          [
            [-2, 0],
            [0.21, -0.74],
            [1, 0.08],
            [0.15, 0.7],
          ],
          tint,
          0.9 * smooth(1, 0.78, u),
        );
        stroke(
          [
            [-1.2, -0.25],
            [0.28, -0.6],
            [0.77, -0.14],
          ],
          '#fffdf6',
          0.34,
          0.7 * smooth(1, 0.78, u),
        );
      });
    }
  }
  function motes(t, x0, y0, w, h, color, count, intensity = 1) {
    for (let i = 0; i < count; i++) {
      const u = (hash(i, 7) + t * (0.16 + 0.34 * hash(i, 5))) % 1;
      const alpha = intensity * pow(sin(Math.PI * u), 2) * (0.66 + 0.32 * sin(t * 4.8 + i));
      if (alpha < 0.03) continue;
      const x = x0 + w * (hash(i, 6) - 0.5) + 25 * sin(u * 5 + i) + 42 * u,
        y = y0 - h * u;
      const s = 0.75 + 2.35 * pow(hash(i), 2);
      solid(
        [
          [x - s, y],
          [x, y - 1.4 * s],
          [x + s, y],
          [x, y + 1.4 * s],
        ],
        color,
        alpha,
      );
      if (s > 2) glow(x, y, 5 * s, color, alpha * 0.62);
    }
  }
  function hunt(t) {
    const a = t - 13.75,
      p = ramp(12.56, 13.75, t),
      slam = hit(a, 0.13),
      rush = smooth(14.74, 15.65, t);
    within(() => {
      if (a < 0) {
        cam(1.01 + 0.147 * p * p, 836 + 6 * p, 470 + 23 * p);
        img(prowl);
        glow(175, 432, 129, '#ffa33d', 0.4 * flicker(t));
        glow(1256, 716, 299, '#ca73ff', 0.29 + 0.17 * sin(14 * t), 0.32);
        for (const x of [813, 887]) glow(x, 440, 21, '#ff335e', 0.11 + 0.43 * p);
        particles(t, 1222, 83, 0.86);
        return;
      }
      cam(
        1.036 + 0.1 * eout(0, 1.84, a) + 0.38 * rush,
        836 - 127 * eout(0, 1.9, a) - 162 * rush,
        480 + 24 * rush,
        10 * slam * cos(112 * a),
        12 * slam * sin(153 * a),
      );
      img(hound);
      scatter(a, 844, 889, 550, 201, '#dea9ff', 58);
      glow(839, 872, 338, '#e198ff', 0.58 * hit(a, 0.38), 0.25);
      for (const [x, y] of [
        [457, 494],
        [622, 480],
      ]) {
        glow(x, y, 61, '#ff1035', 0.24 + 0.51 * bell(t - 15.055, 0.22), 0.6);
        glow(x, y, 13, '#ff5353', 0.27 + 0.25 * flicker(t));
      }
      glow(1319, 728, 202, '#d199ff', 0.17 + 0.09 * cos(t * 16), 0.28);
      particles(t, 1013, 78, 0.7);
    });
    veil('#d9bbff', 0.14 * slam, 'screen');
  }
  // The two axle drawings agree everywhere except the miller's forearm.
  // The light travels from her sleeve to her wrist before the wide reveal.
  function firstLight(t) {
    const rise = smooth(15.53, 17.93, t),
      a = t - 17.94,
      flaring = hit(a, 0.22),
      p = smooth(17.63, 18.06, t);
    within(() => {
      cam(
        1.038 + 0.136 * rise - 0.079 * eout(17.94, 18.82, t),
        839 + 53 * rise,
        470 + 37 * rise,
        1.2 * rise * sin(t * 21),
        1.9 * rise * sin(t * 23) + 7 * flaring,
      );
      if (p < 1) img(before);
      if (p > 0 && p < 1) {
        const y = 860 - 665 * p;
        const g = m.createLinearGradient(0, y - 32, 0, y + 28);
        g.addColorStop(0, '#0000');
        g.addColorStop(1, '#000');
        gradedMatte(strength, g);
        glow(964 - 128 * p, y, 100, '#bbffff', 0.62 * sin(p * Math.PI));
      } else if (p >= 1) img(strength);
      glow(906, 670, 108, '#96efff', 0.43 * bell(t - 17.74, 0.23));
      glow(857, 511, 187, '#5cdbff', p * (0.25 + 0.55 * flaring), 1.85);
      glow(1353, 317, 296, '#ffc967', 0.28 + 0.06 * sin(t * 3), 0.58);
      for (let i = 0; i < 18; i++) {
        const u = (t * 0.98 + hash(i)) % 1;
        const x = 350 + 220 * hash(i, 1) - 155 * u,
          y = 279 + 759 * u * u;
        const s = 1.1 + 3.7 * hash(i, 2);
        solid(
          [
            [x - s, y - s],
            [x + 1.4 * s, y - 1.5 * s],
            [x + s, y + s],
            [x - 0.4 * s, y + 1.1 * s],
          ],
          i % 2 ? '#ffcf72' : '#67442a',
          0.84 * sin(Math.PI * u),
        );
      }
      motes(t, 863, 763, 246, 528, '#ccffff', 28, p);
    });
    veil('#b9faff', 0.17 * flaring, 'screen');
  }
  function lift(t) {
    const p = eout(18.79, 20.84, t),
      a = t - 19.12;
    within(() => {
      cam(1.39 - 0.374 * p, 869 - 28 * p, 365 + 99 * p, 0, 4 * hit(a, 0.25) * sin(t * 73));
      img(rescue);
      glow(821, 269, 97, '#67e9ff', 0.31 + 0.28 * hit(a, 0.4));
      motes(t, 809, 320, 92, 175, '#b4faff', 18, 0.84);
      glow(1358, 252, 332, '#ffc268', 0.24 + 0.12 * p, 0.68);
      scatter(a, 221, 893, 320, 166, '#e4aa50', 51);
      for (let i = 0; i < 34; i++) {
        const u = (a * 0.84 + hash(i) + 1) % 1;
        const x = 115 + hash(i, 3) * 132 - 190 * u,
          y = 493 + 406 * u * u;
        const s = 1.1 + hash(i, 1) * 3.2;
        solid(
          [
            [x, y - 1.6 * s],
            [x + 0.78 * s, y],
            [x, y + 1.48 * s],
            [x - 0.7 * s, y],
          ],
          '#ffd778',
          sin(Math.PI * u),
        );
      }
      motes(t, 453, 883, 777, 310, '#ffdc99', 74, 0.91);
    });
  }
  function awaken(t) {
    const p = smooth(21.22, 24.98, t);
    within(() => {
      cam(1.185 - 0.09 * p, 732 + 168 * p, 439 + 58 * p);
      img(marks);
      glow(1089, 197, 336, '#ffba58', 0.29, 0.71);
      for (const [x, y, color, at] of [
        [625, 509, '#affa79', 21.395],
        [1019, 719, '#ffab3e', 22.34],
      ]) {
        const u = t - at,
          bloom = hit(u, 0.39);
        glow(x, y, 134 + 71 * bloom, color, 0.18 + 0.45 * bloom + 0.07 * sin(u * 5));
        glow(x, y, 44, color, 0.25 + 0.36 * bloom);
        motes(t, x - 16, y + 29, 89, 239, color, 25, smooth(-0.15, 0.45, u));
      }
    });
  }
  function measurement(t) {
    const p = eout(24.68, 28.71, t),
      pulse = bell(t - 26.475, 0.36);
    within(() => {
      cam(1.015 + 0.187 * p, 834 - 74 * p, 470 - 59 * p);
      img(assay);
      motes(t, 1035, 627, 374, 632, '#ffe196', 45, 0.53);
      glow(641, 516, 81, '#acff87', 0.19 + 0.43 * bell(t - 25.84, 0.31));
      glow(754, 377, 168, '#77ff9f', 0.12 + 0.36 * pulse, 1.85);
      // A narrow reflection climbs the facets as the crystal responds to the hand.
      within(() => {
        polygon([
          [627, 509],
          [648, 241],
          [777, 65],
          [837, 177],
          [854, 303],
          [852, 550],
          [775, 678],
          [686, 678],
        ]);
        c.clip();
        c.globalCompositeOperation = 'screen';
        const y = 711 - 842 * smooth(25.67, 26.69, t);
        const g = c.createLinearGradient(676, y + 53, 747, y - 77);
        for (const [k, col] of [
          [0, '#d6ffd800'],
          [0.47, '#baffef32'],
          [0.53, '#fcfffbb5'],
          [0.6, '#daffe92b'],
          [1, '#deffe500'],
        ])
          g.addColorStop(k, col);
        c.fillStyle = g;
        c.fillRect(583, 36, 369, 646);
      });
      shine(777, 69, 66, 0.93 * bell(t - 26.485, 0.14), '#ebffe2');
      shine(821, 307, 38, 0.82 * bell(t - 26.18, 0.14), '#d4ffda');
    });
  }
  function badges(t) {
    const p = eout(27.51, 29.11, t),
      tap = hit(t - 28.085, 0.09);
    const positions = [189, 406, 622, 839, 1057, 1276, 1495];
    const beats = [29.18, 29.807, 29.935, 30.063, 30.191, 30.319, 30.535];
    const colors = ['#ff5256', '#c693ff', '#ff9426', '#ffd04d', '#8fffb2', '#9de0ff', '#dfd7d5'];
    within(() => {
      cam(1.103 - 0.089 * p, 836, 465, 0, 4 * tap);
      img(ranks);
      c.font = 'bold 63px Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const [i, x] of positions.entries()) {
        const pass = bell(t - beats[i], i === 0 ? 0.179 : i === 6 ? 0.133 : 0.084);
        const col = colors[i];
        glow(x, 435, 122, col, 0.055 + 0.49 * pass, 1.5);
        shine(x - 26, 393, 59, pass * 0.92, '#fff7df');
        const label = 'SABCDEF'[i];
        c.fillStyle = '#070518';
        c.fillText(label, x + 1, 677);
        const foil = c.createLinearGradient(0, 639, 0, 702);
        foil.addColorStop(0, '#ffe9b4');
        foil.addColorStop(0.55, '#f0cf86');
        foil.addColorStop(1, '#b7834d');
        c.fillStyle = foil;
        c.fillText(label, x, 674);
        glow(x, 669, 91, col, 0.45 * pass);
      }
      motes(t, 284, 610, 392, 557, '#ffe2a4', 25, 0.38);
    });
  }
  function staircase(t) {
    // Start high on the court, then find the ash pin in the shade below.
    const p = smooth(31.87, 35.94, t);
    within(() => {
      cam(1.315 - 0.21 * sin(p * Math.PI), 655 + 391 * p, 366 + 206 * p);
      img(station);
      glow(214, 88, 669, '#ffcf89', 0.16 - 0.095 * p);
      motes(t, 333, 733, 765, 630, '#ffdd9c', 42, 0.66);
      shine(353, 238, 26, 0.82 * bell(t - 32.88, 0.155), '#fff3be');
      shine(1085, 801, 13, 0.42 * bell(t - 35.29, 0.129), '#d5eaff');
    });
  }
  function pay(t) {
    // Keep the table, rim and vanishing point fixed through the cut on "Worth".
    const gold = t < 37.292,
      u = ramp(35.91, 38.85, t);
    within(() => {
      cam(1.031 + 0.087 * u, 833, 475 + 31 * u);
      img(gold ? wealth : worth);
      if (gold) {
        for (const [i, [x, y]] of [
          [606, 243],
          [523, 339],
          [804, 619],
          [1051, 556],
          [453, 415],
          [565, 711],
        ].entries()) {
          const a = bell(t - 36.09 - i * 0.154, 0.115);
          shine(x, y, 22 + a * 32, a * 0.91, '#fff4cb');
        }
        glow(456, 513, 138, '#ff5428', 0.16 * bell(t - 36.61, 0.34));
      }
    });
    veil('#080b19', 0.38 * smooth(38.36, 38.91, t));
  }

  // From "You Awakened" to the gate the camera sees only the work left behind,
  // the Bureau's records and the place named in its letter. No avatar is drawn.
  function doorstep(t) {
    const p = ramp(38.875, 41.75, t),
      pulse = bell(t - 39.64, 0.24) + 0.56 * bell(t - 40.84, 0.29);
    within(() => {
      cam(1.012 + 0.147 * p, 835 - 92 * p, 470 + 12 * p);
      img(steps);
      const power = 0.56 + 0.49 * flicker(t) + 0.4 * pulse;
      glow(667, 411, 88 + 72 * pulse, '#ff8317', power * 0.68);
      glow(667, 412, 20, '#fff9a2', power * 0.89);
      glow(628, 777, 125, '#ff8721', power * 0.52, 0.24);
      motes(t, 655, 422, 36, 132, '#ffb248', 16, 0.92);
      // Rain is layered at two depths with separate circles in the standing water.
      for (let i = 0; i < 213; i++) {
        const near = hash(i, 8) > 0.75;
        const u = (hash(i) + t * (near ? 1.57 : 0.94)) % 1;
        const x = hash(i, 3) * (W + 81) - 67 * u,
          y = u * (H + 118) - 49;
        const len = (near ? 54 : 26) * (0.58 + 0.91 * hash(i, 2));
        stroke(
          [
            [x, y],
            [x - len * 0.076, y + len],
          ],
          near ? '#bbdfff' : '#9bb3e7',
          near ? 1.62 : 0.88,
          (near ? 0.24 : 0.16) * (0.65 + 0.32 * cos(i + u * 6.3)),
        );
      }
      for (let i = 0; i < 28; i++) {
        const x = 65 + hash(i, 3) * 865,
          y = 746 + hash(i, 9) * 191;
        if (y < 788 && x > 754) continue;
        const u = (hash(i, 6) + t * (1.3 + 0.64 * hash(i, 7))) % 1;
        const radius = 4 + sqrt(u) * (21 + hash(i, 5) * 41);
        c.strokeStyle = abs(x - 626) < 86 ? '#ffc667' : '#b7d8ff';
        c.globalAlpha = 0.48 * (1 - u) * (1 - u);
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(x, y, radius, radius * 0.146, 0, 0, TAU);
        c.stroke();
      }
      c.globalAlpha = 1;
    });
    veil('#080b19', 0.38 * (1 - smooth(38.875, 39.36, t)));
  }
  function ledger(t) {
    const p = eout(41.71, 45.88, t);
    within(() => {
      cam(1.035 + 0.226 * p, 847 + 141 * p, 481 + 75 * p);
      img(registry);
      const glowPulse = 0.36 + 0.53 * bell(t - 42.24, 0.3) + 0.1 * cos(t * 4);
      glow(1326, 637, 119, '#ffaf31', glowPulse);
      glow(1326, 637, 248, '#ff8816', 0.36 * glowPulse);
      motes(t, 1308, 681, 91, 191, '#ffd270', 13, 0.86);
      glow(1578, 87, 349, '#ff941e', 0.08 + 0.1 * flicker(t));
      shine(1388, 101, 20, 0.54 * bell(t - 44.08, 0.2), '#ffdc8d');
    });
  }
  function letter(t) {
    const p = eout(45.54, 48.93, t),
      thump = hit(t - 45.66, 0.087);
    within(() => {
      cam(1.215 - 0.19 * p, 771 + 75 * p, 526 - 58 * p, 0, 5 * thump);
      img(summons);
      shine(282, 627, 33, 0.76 * bell(t - 45.8, 0.16), '#ffe790');
      motes(t, 1225, 634, 635, 654, '#fff3d5', 48, 0.61);
      glow(1293, 73, 544, '#ffd294', 0.17 + 0.16 * p);
    });
    veil('#ffedcb', 0.32 * smooth(48.075, 48.5, t), 'screen');
  }
  function breeze(t, petals) {
    for (let i = 0; i < (petals ? 19 : 12); i++) {
      const u = (hash(i, 1) + t * (0.133 + 0.07 * hash(i, 4))) % 1,
        k = hash(i);
      const x = hash(i, 3) * 2015 - 476 + 427 * u + 97 * sin(6.2 * u + i);
      const y = -63 + 1098 * u + 23 * sin(11.5 * u + i * 2);
      const length = (petals ? 4 : 7) + pow(k, 3) * (petals ? 11 : 15);
      const hue = petals ? '#ffccd6' : i % 2 ? '#bac548' : '#82952d';
      within(() => {
        c.translate(x, y);
        c.rotate(i + sin(u * 8 + i) * 1.13 + 0.62 * u);
        c.scale(length, length * (0.09 + 0.84 * abs(sin(i + 13 * u))));
        solid(
          [
            [-1, 0],
            [-0.36, -0.35],
            [0.16, -0.38],
            [1, -0.14],
            [0.51, 0.22],
            [-0.14, 0.34],
          ],
          hue,
          0.91,
        );
        solid(
          [
            [-0.94, 0],
            [1, -0.14],
            [0.51, 0.22],
            [-0.14, 0.34],
          ],
          petals ? '#fff7ef' : '#fff889',
          0.7,
        );
      });
    }
  }
  function chimney(t, x, y, r) {
    for (let i = 0; i < 10; i++) {
      const u = (i * 0.1 + t * (0.34 + 0.05 * sin(i))) % 1;
      const wx = x + r * (u * 1.03 + 0.09 * sin(7 * u + t * 1.41));
      glow(wx, y - u * r * 1.52, (0.18 + 0.39 * u) * r, '#fffcee', 0.17 * sin(Math.PI * u), 1.22);
    }
  }
  function village(t) {
    const p = ramp(48.46, 51.42, t);
    within(() => {
      cam(1.009 + 0.163 * p, 836 + 90 * p, 469 - 46 * p);
      img(town);
      for (const [x, y, r] of [
        [818, 314, 58],
        [1323, 324, 69],
        [618, 360, 49],
      ])
        chimney(t, x, y, r);
      for (const [i, [x, y]] of [
        [1284, 529],
        [1345, 569],
        [1420, 597],
        [1494, 506],
        [1222, 550],
        [1471, 611],
        [928, 789],
      ].entries()) {
        const a = pow(0.5 + 0.5 * sin(t * 6.1 + i * 14.8), 4);
        shine(x, y, 4 + 9 * a, a * 0.72, '#ebfbff');
      }
      glow(875, 136, 498, '#ffed9c', 0.11);
      breeze(t, false);
    });
    veil('#ffedcb', 0.3 * (1 - smooth(48.42, 48.94, t)), 'screen');
  }
  function arrival(t) {
    const p = ramp(51.41, 54, t);
    within(() => {
      cam(1.011 + 0.104 * p, 838 + 31 * p, 469 - 9 * p);
      img(gate);
      for (const [x, y] of [
        [110, 214],
        [1550, 212],
        [448, 542],
      ]) {
        const fl = flicker(t + x);
        glow(x, y, 106, '#ff9d25', 0.16 + 0.49 * fl);
        glow(x, y, 46, '#ffec96', 0.43 * fl);
        motes(t, x - 18, y + 10, 49, 106, '#ffcd7a', 16, 0.85);
      }
      for (let i = 0; i < 24; i++) {
        const u = (t * 1.47 + hash(i, 4)) % 1;
        const x = [1032, 1046, 1072, 1137, 1163, 1184][i % 6] + (i % 6 < 3 ? -1 : 1) * u * 5;
        const y = 508 + u * u * 53;
        stroke(
          [
            [x, y],
            [x, y + 6 * u + 1],
          ],
          '#e2fbff',
          1.7,
          0.8 * sin(Math.PI * u),
        );
      }
      for (const [i, x] of [1024, 1087, 1151, 1187].entries())
        shine(x, 558, 9, 0.77 * pow(0.5 + 0.5 * sin(i * 4.27 + t * 7.1), 4), '#e2faff');
      chimney(t, 490, 167, 83);
      breeze(t, true);
    });
  }
  function frame(i) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.scale(outW / W, outW / W);
    const t = i / FPS;
    c.fillStyle = '#070514';
    c.fillRect(0, 0, W, H);
    if (i < 122) establish(t);
    else if (i < 138) fingers(t);
    else if (i < 179) reaction(t);
    else if (i < 230) stream(t);
    else if (i < 302) road(t);
    else if (i < 374) hunt(t);
    else if (i < 451) firstLight(t);
    else if (i < 510) lift(t);
    else if (i < 596) awaken(t);
    else if (i < 661) measurement(t);
    else if (i < 762) badges(t);
    else if (i < 862) staircase(t);
    else if (i < 933) pay(t);
    else if (i < 1001) doorstep(t);
    else if (i < 1094) ledger(t);
    else if (i < 1163) letter(t);
    else if (i < 1234) village(t);
    else arrival(t);
    // A restrained vignette, with a short lift from black and a tail beyond the last voiced consonant.
    c.save();
    c.translate(CX, CY);
    c.scale(1, H / W);
    const vignette = c.createRadialGradient(0, 0, 435, 0, 0, 1173);
    vignette.addColorStop(0, '#07031900');
    vignette.addColorStop(0.66, '#06041b16');
    vignette.addColorStop(1, '#05031b67');
    c.fillStyle = vignette;
    c.fillRect(-CX, -CX, W, W);
    c.restore();
    veil('#03020c', 0.87 * (1 - eout(-0.077, 0.5, t)));
    if (fadeOut) veil('#03020c', smooth(53.04, 53.96, t));
  }

  return frame;
}
