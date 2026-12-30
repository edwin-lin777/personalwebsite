// Paints the homepage sunset into a grid of RGBA cells: a low sun over water, thin cloud streaks,
// and a fisherman on a pier. sunset-background.tsx turns the cells into halftone dots.
// X runs 0..aspect and Y runs 0..1, so shapes keep their proportions at any width.
// Where things sit, measured against the page: the sun's X, the fisherman's seat, which way he
// faces (1 is toward the right) and his size. The horizon follows the seat.
export type Layout = { sunX: number; seatX: number; seatY: number; facing: 1 | -1; scale: number };
export type Grid = { cols: number; rows: number; aspect: number; cells: Uint8ClampedArray; mask: Uint8Array | null; layout: Layout };

const SUN_RADIUS = .085, HORIZON_ABOVE_SEAT = .065;
// Sky colour stops from the top of the frame down to the horizon: position, then red, green, blue.
const SKY = [0, 26, 30, 66, .3, 64, 58, 104, .55, 150, 84, 108, .75, 232, 124, 88, .9, 252, 170, 86, 1, 255, 216, 142];
const sky = [0, 0, 0];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function hash(x: number, y: number) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
const fbm = (x: number, y: number) => noise(x, y) * .5 + noise(x * 2.03 + 7.1, y * 2.03 + 3.7) * .3 + noise(x * 4.07 + 1.9, y * 4.07 + 9.2) * .2;
const ridged = (x: number, seed: number) => 1 - Math.abs(2 * noise(x, seed) - 1);

function skyAt(k: number) {
  let i = 4;
  while (i < SKY.length - 4 && k > SKY[i]) i += 4;
  const a = i - 4, f = clamp01((k - SKY[a]) / (SKY[i] - SKY[a]));
  sky[0] = lerp(SKY[a + 1], SKY[i + 1], f); sky[1] = lerp(SKY[a + 2], SKY[i + 2], f); sky[2] = lerp(SKY[a + 3], SKY[i + 3], f);
}
function segmentDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
  const k = clamp01((wx * vx + wy * vy) / (vx * vx + vy * vy || 1));
  return Math.hypot(wx - vx * k, wy - vy * k);
}

// The fisherman and his pier as a mask. He faces the sun; the pier runs behind him to the edge.
function silhouette(g: Grid) {
  const { cols, rows, aspect } = g, { seatX, seatY: SEAT, facing, scale } = g.layout, cell = aspect / cols;
  const rod = Math.max(.0035, .55 * cell / scale);
  // Torso, head, thigh, arm, shin, rod: each a rounded segment measured from where he sits.
  const parts = [[0, 0, -.01, -.08, .017], [-.003, -.105, -.003, -.105, .019], [0, 0, .045, .002, .011],
    [-.005, -.06, .035, -.04, .008], [.045, .002, .05, .055, .009], [.03, -.038, .405, -.195, rod]];
  const mask = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const ahead = ((x + .5) * cell - seatX) * facing, Y = (y + .5) / rows;
    const deck = Y > SEAT && Y < SEAT + .02 && ahead < .05, post = Y >= SEAT + .02 && ahead < .04 && (.04 - ahead) % .17 < .016;
    let inside = deck || post;
    const lx = ahead / scale, ly = (Y - SEAT) / scale;
    if (!inside && lx > -.06 && lx < .42 && ly > -.21 && ly < .07) {
      for (const [ax, ay, bx, by, r] of parts) if (segmentDistance(lx, ly, ax, ay, bx, by) < r) { inside = true; break; }
    }
    if (inside) mask[y * cols + x] = 1;
  }
  return mask;
}

export function paintSunset(g: Grid, t: number) {
  const { cols, rows, aspect, cells: c } = g, { sunX, seatX, seatY: SEAT, facing, scale } = g.layout;
  const HORIZON = SEAT - HORIZON_ABOVE_SEAT, horizon = Math.round(HORIZON * rows), sunY = HORIZON - .02, mid = aspect / 2;
  // Cloud heights were tuned for a horizon at .47 of the frame; rescale them when it sits elsewhere.
  const tuned = .47 / HORIZON;
  const mask = g.mask ??= silhouette(g);

  for (let y = 0; y < horizon; y++) {
    const v = y / rows, w = v * tuned;
    for (let x = 0; x < cols; x++) {
      const X = x / cols * aspect, i = (y * cols + x) * 4, d = Math.hypot(X - sunX, v - sunY), near = Math.exp(-d / .45);
      // The sky is warmer the closer it is to the sun, not only the closer to the horizon.
      skyAt(clamp01(v / HORIZON * (.8 + .2 * near) + .22 * near - .04));
      const halo = Math.exp(-d / .13);
      let R = sky[0] + 90 * halo, G = sky[1] + 70 * halo, B = sky[2] + 30 * halo;
      if (d < SUN_RADIUS) { const low = smooth(sunY - SUN_RADIUS, sunY + SUN_RADIUS, v); R = 255; G = lerp(250, 214, low); B = lerp(220, 130, low); }
      // Thin cloud streaks, dusky on top and lit from underneath near the sun, kept off the sun itself.
      const band = smooth(.05, .22, w) * (1 - smooth(.36, .45, w) * .5);
      const cover = fbm(X * 1.2 + t * .01, w * 15 + 2) - (.66 - .16 * band) - .3 * Math.exp(-d / .1);
      if (cover > 0) {
        const lit = clamp01(near * 1.5) * smooth(.1, .4, w);
        if (cover < .03) { R = lerp(120, 255, lit); G = lerp(96, 186, lit); B = lerp(130, 120, lit); }
        else { R = lerp(52, 176, lit); G = lerp(46, 84, lit); B = lerp(84, 84, lit); }
      }
      // Far shore: a thin dark line that rises into low hills toward the right.
      if (v > HORIZON - .01 - .012 * noise(X * 5, 1) - .035 * smooth(mid + .5, aspect, X) * ridged(X * 2.4, 2.2)) { R = 40; G = 28; B = 50; }
      c[i] = R; c[i + 1] = G; c[i + 2] = B; c[i + 3] = 255;
    }
  }

  // Water: a rippled, darker mirror of the sky, with occasional glints.
  const flicker = Math.floor(t * 6);
  for (let y = horizon; y < rows; y++) {
    const depth = (y - horizon) / (rows - horizon), from = Math.max(0, Math.round(horizon - 1 - (y - horizon) * 1.15));
    const shift = Math.round(Math.sin(y * 1.9 + t * 1.8) * depth * 2.6 * cols / 180);
    for (let x = 0; x < cols; x++) {
      const source = (from * cols + Math.min(cols - 1, Math.max(0, x + shift))) * 4, i = (y * cols + x) * 4;
      const glint = hash(x * .37 + flicker, y * 1.31) > .94 ? 1.35 : 1;
      c[i] = (c[source] * .74 + 8) * glint; c[i + 1] = (c[source + 1] * .74 + 6) * glint; c[i + 2] = (c[source + 2] * .74 + 18) * glint; c[i + 3] = 255;
    }
  }

  // The sun's path on the water: a column of glints that widens toward the viewer.
  const sparkle = Math.floor(t * 5);
  for (let y = horizon; y < rows; y++) {
    const depth = (y - horizon) / (rows - horizon), half = .035 + depth * .16, sway = Math.sin(y * 1.3 + t * 1.5) * .012 * (1 + depth * 3);
    const first = Math.max(0, Math.floor((sunX - half - .05) / aspect * cols)), last = Math.min(cols - 1, Math.ceil((sunX + half + .05) / aspect * cols));
    for (let x = first; x <= last; x++) {
      const off = Math.abs(x / cols * aspect - sunX - sway) / half;
      if (off >= 1) continue;
      const k = (1 - off) * (.35 + .65 * hash(x * .71 + sparkle, y * 1.37)) * (1 - depth * .55), i = (y * cols + x) * 4;
      c[i] += 255 * k; c[i + 1] += 190 * k; c[i + 2] += 110 * k;
    }
  }

  // The pier and fisherman darken the water beneath them, then sit on top as a silhouette.
  const waterline = Math.round((SEAT + .075) * rows);
  for (let y = waterline; y < rows && 2 * waterline - y >= 0; y++) {
    const from = 2 * waterline - y, shift = Math.round(Math.sin(y * 1.9 + t * 1.8) * 1.3);
    for (let x = 0; x < cols; x++) {
      if (!mask[from * cols + Math.min(cols - 1, Math.max(0, x + shift))]) continue;
      const i = (y * cols + x) * 4;
      c[i] *= .42; c[i + 1] *= .42; c[i + 2] *= .46;
    }
  }
  for (let n = 0; n < mask.length; n++) if (mask[n]) { c[n * 4] = 12; c[n * 4 + 1] = 9; c[n * 4 + 2] = 18; }

  // Fishing line from the rod tip down to a bobber, which dips and sends out rings.
  const tipX = seatX + facing * .405 * scale, tipY = SEAT - .195 * scale, bobX = tipX + facing * .03, bobY = SEAT + .03;
  const dip = Math.sin(t * 2.1) * .004, steps = Math.ceil((bobY - tipY) * rows * 1.5);
  const cellAt = (X: number, Y: number) => {
    const x = Math.floor(X / aspect * cols), y = Math.floor(Y * rows);
    return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : (y * cols + x) * 4;
  };
  let previous = -1;
  for (let k = 0; k <= steps; k++) {
    const i = cellAt(lerp(tipX, bobX, k / steps), lerp(tipY, bobY + dip - .01, k / steps));
    if (i >= 0 && i !== previous) { c[i] = lerp(c[i], 214, .5); c[i + 1] = lerp(c[i + 1], 218, .5); c[i + 2] = lerp(c[i + 2], 234, .5); }
    previous = i;
  }
  for (const offset of [0, .5]) {
    const p = (t * .3 + offset) % 1, rx = .02 + p * .12, ry = rx * .2, thick = .7 / rows / ry;
    const x0 = Math.max(0, Math.floor((bobX - rx * 1.3) / aspect * cols)), x1 = Math.min(cols - 1, Math.ceil((bobX + rx * 1.3) / aspect * cols));
    const y0 = Math.max(0, Math.floor((bobY - ry * 1.6) * rows)), y1 = Math.min(rows - 1, Math.ceil((bobY + ry * 1.6) * rows));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const ring = Math.hypot(((x + .5) / cols * aspect - bobX) / rx, ((y + .5) / rows - bobY) / ry);
      if (Math.abs(ring - 1) > thick) continue;
      const i = (y * cols + x) * 4, w = (1 - p) * 120;
      c[i] += w; c[i + 1] += w; c[i + 2] += w;
    }
  }
  const float = cellAt(bobX, bobY + dip), cap = cellAt(bobX, bobY + dip - 1 / rows);
  if (float >= 0) { c[float] = 255; c[float + 1] = 84; c[float + 2] = 70; }
  if (cap >= 0) { c[cap] = 250; c[cap + 1] = 250; c[cap + 2] = 250; }
}
