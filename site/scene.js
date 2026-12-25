// The archery range: a small 3D world drawn as pixel art on one low-resolution canvas, scaled up by whole pixels.
// Units are roughly meters. x is right, y is up, z runs from the archer (negative) to the target (0).
import { RINGS, landingRadius } from './logic.js';

// Dusk in the brand's navy, white and red. Red never stands for a side (CLAUDE.md section 1).
const C = {
  ink: '#0B1730', navy: '#1F3566', cream: '#F4F2EC', shade: '#C9C6BE', red: '#C8102E', bright: '#FF5C6C', wood: '#8A5A3C', woodDark: '#573626',
  straw: '#D9A65B', strawDark: '#A8743A',
};
const SKY = ['#0B1730', '#12234A', '#1F3A6B', '#3D618F', '#86A0B4', '#F0CFA6', '#FF9A76', '#F0525C'];
const GRASS = ['#163A35', '#1A443C'];
const LANE = ['#25594A', '#2C6552'];

const BOARD_Y = 1.5;
const BOARD_R = 0.9;
const ARCHER = { x: 0, y: 1.7, z: -26 };

/** Fixed direction per arrow, so where it lands shows how far off it was but not over or under. */
const ANGLES = [150, 335, 250];
const FALLEN_X = [-1, 1, 0.35];

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => clamp01(t) ** 2 * (3 - 2 * clamp01(t));
const mixView = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], t)]));

/** Repeatable random numbers, so the scenery is the same on every visit. */
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext('2d')];
}

// ---- Crisp drawing: whole pixels only, so nothing blurs when it's scaled up. ----

const px = (g, x, y, w, h, color) => {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
};

function disc(g, cx, cy, rx, ry, color) {
  g.fillStyle = color;
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
    const half = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
    const left = Math.round(cx - half);
    g.fillRect(left, y, Math.max(1, Math.round(cx + half) - left), 1);
  }
}

/** Fills a convex shape given as [x, y] points. */
function poly(g, points, color) {
  g.fillStyle = color;
  const ys = points.map((p) => p[1]);
  const top = Math.max(0, Math.ceil(Math.min(...ys)));
  const bottom = Math.min(g.canvas.height, Math.max(...ys));
  for (let y = top; y <= bottom; y++) {
    let lo = Infinity;
    let hi = -Infinity;
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      if (y1 === y2 || y < Math.min(y1, y2) || y > Math.max(y1, y2)) return;
      const x = x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
      lo = Math.min(lo, x);
      hi = Math.max(hi, x);
    });
    if (hi >= lo) g.fillRect(Math.round(lo), y, Math.max(1, Math.round(hi - lo)), 1);
  }
}

/** A line that can change thickness from one end to the other. */
function rod(g, [x1, y1, w1], [x2, y2, w2], color) {
  g.fillStyle = color;
  const steps = Math.min(500, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const w = Math.max(1, Math.round(lerp(w1, w2, t)));
    g.fillRect(Math.round(lerp(x1, x2, t) - w / 2), Math.round(lerp(y1, y2, t) - w / 2), w, w);
  }
}

// ---- Scenery made once ----

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Sky, stars, the Capitol and the Washington Monument. The horizon is the bottom edge. */
function paintBackdrop(w, h) {
  const [canvas, g] = makeCanvas(w, h);
  const W = canvas.width;
  const H = canvas.height;
  const rand = seeded(76);
  const glow = Math.min(H, 190);
  for (let y = 0; y < H; y++) {
    // The warm colors stay near the horizon however tall the screen is.
    const up = (H - y) / glow;
    const v = (SKY.length - 1) * (1 - clamp01(up)) ** 1.15;
    const i = Math.min(SKY.length - 2, Math.floor(v));
    px(g, 0, y, W, 1, SKY[i]);
    g.fillStyle = SKY[i + 1];
    for (let x = 0; x < W; x++) if ((v - i) * 16 > BAYER[(y % 4) * 4 + (x % 4)]) g.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < W / 3; i++) px(g, rand() * W, rand() * (H - glow * 0.62), 1, 1, rand() > 0.7 ? '#FFFFFF' : '#7F97C4');

  // Far city, then the two landmarks either side of center.
  const mid = W / 2;
  for (let x = 0; x < W; x += 5 + Math.floor(rand() * 7)) px(g, x, H - 5 - rand() * 7, 9, 14, '#8E3B4C');
  capitol(g, Math.round(mid - Math.min(48, W * 0.13 + 22)), H - 3);
  monument(g, Math.round(mid + Math.min(56, W * 0.13 + 28)), H - 3);
  for (let x = -4; x < W; x += 3 + Math.floor(rand() * 4)) disc(g, x, H, 5, 4 + rand() * 4, rand() > 0.5 ? '#173A3A' : '#1B443F');
  return canvas;
}

function capitol(g, cx, base) {
  const lit = '#FFE9CF';
  const mid = '#D9B9A6';
  const dark = '#9A7C86';
  const box = (x, y, w, h, c) => px(g, cx + x, base - y, w, h, c);
  box(-39, 15, 78, 15, mid);
  box(-39, 16, 78, 1, lit);
  for (let x = -37; x < 38; x += 4) box(x, 12, 2, 10, dark);
  for (let x = -35; x < 38; x += 8) box(x, 9, 1, 3, '#FFC857');
  box(-16, 21, 32, 21, mid);
  box(-16, 22, 32, 1, lit);
  for (let x = -14; x < 15; x += 4) box(x, 18, 2, 16, dark);
  box(-12, 29, 24, 8, mid);
  for (let x = -11; x < 12; x += 3) box(x, 28, 1, 6, dark);
  box(-13, 30, 26, 1, lit);
  for (let y = 0; y < 15; y++) {
    const half = Math.round(11 * Math.sqrt(1 - (y / 15.5) ** 2));
    box(-half, 31 + y, half * 2, 1, mid);
    box(-half, 31 + y, Math.max(1, half * 0.6), 1, lit);
    box(Math.round(half * 0.55), 31 + y, Math.max(1, half * 0.45), 1, dark);
  }
  box(-3, 50, 6, 5, mid);
  box(-3, 50, 2, 5, lit);
  box(-1, 55, 2, 5, dark);
}

function monument(g, cx, base) {
  for (let y = 0; y < 66; y++) {
    const half = y > 60 ? Math.max(0.5, (66 - y) / 2) : 4 - y / 45;
    px(g, cx - half, base - y, half * 2, 1, '#D9B9A6');
    px(g, cx - half, base - y, half, 1, '#FFE9CF');
  }
}

/** Round leafy trees, lit from the sunset behind them. Later tones are hazier, for trees further away. */
const TREE_TONES = [
  ['#0C2426', '#12332F', '#1B4A3C', '#2F6B4C'],
  ['#143034', '#1C423F', '#295A4B', '#4A7F5B'],
];
function paintTree(seed, tones) {
  const [canvas, g] = makeCanvas(72, 92);
  const rand = seeded(seed);
  rod(g, [36, 91, 8], [36, 50, 5], '#3A2A2A');
  rod(g, [36, 62, 4], [52, 42, 2], '#3A2A2A');
  rod(g, [36, 66, 4], [20, 44, 2], '#3A2A2A');
  const blobs = Array.from({ length: 15 }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    return [36 + Math.cos(a) * d * 22, 34 + Math.sin(a) * d * 20, 9 + rand() * 6];
  });
  tones.forEach((tone, i) => {
    for (const [x, y, r] of blobs) disc(g, x - i * 1.4, y - i * 2.2, Math.max(1, r - i * 2.6), Math.max(1, r - i * 2.8), tone);
  });
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = blobs[Math.floor(rand() * blobs.length)];
    px(g, x + (rand() - 0.6) * r * 1.5, y + (rand() - 0.6) * r * 1.5, 2, 1, tones[1 + Math.floor(rand() * 3)]);
  }
  return canvas;
}

function plant() {
  const rand = seeded(1776);
  const things = [];
  for (let z = -25; z <= 8; z += 2.1) {
    for (const side of [-1, 1]) {
      things.push({ kind: 'tree', x: side * (4.6 + rand() * 1.6), z: z + rand(), h: 4 + rand() * 1.8, art: Math.floor(rand() * 3) });
      things.push({ kind: 'tree', x: side * (8 + rand() * 9), z: z + rand(), h: 4 + rand() * 2.5, art: Math.floor(rand() * 3) });
    }
  }
  for (let i = 0, z = -23; z <= 4; z += 4.5, i++) {
    for (const side of [-1, 1]) things.push({ kind: 'flag', x: side * 2.9, z, side, color: (i + (side > 0)) % 2 ? C.red : C.cream });
  }
  for (let i = 0; i < 260; i++) things.push({ kind: 'tuft', x: (rand() - 0.5) * 16, z: -26 + rand() * 32, white: rand() > 0.85 });
  return things.sort((a, b) => b.z - a.z);
}

// ---- Arrows ----

const DIGITS = { 1: '010110010010111', 2: '111001111100111', 3: '111001011001111' };

/** Where arrow `slot` ends up: its tip, and the end of its shaft. */
function restingPlace(slot, offBy) {
  const r = landingRadius(offBy);
  if (r === null) {
    const x = FALLEN_X[slot];
    return { tip: { x, y: 0, z: -0.35 }, tail: { x: x - Math.sign(x) * 0.12, y: 0.55, z: -0.85 }, fallen: true };
  }
  const a = (ANGLES[slot] * Math.PI) / 180;
  const x = BOARD_R * r * Math.cos(a);
  const y = BOARD_Y + BOARD_R * r * Math.sin(a);
  return { tip: { x, y, z: 0 }, tail: { x: x + 0.2, y: y + 0.2, z: -0.75 }, fallen: false };
}

function drawArrow(g, project, { tip, tail }, { spin = 0.5, label = 0 } = {}) {
  const at = (t, dx = 0, dy = 0) =>
    project({ x: lerp(tail.x, tip.x, t) + dx, y: lerp(tail.y, tip.y, t) + dy, z: lerp(tail.z, tip.z, t) });
  const a = at(0);
  const b = at(1);
  if (!a || !b) return;
  const thick = (p) => p[2] * 0.03;
  const edge = (p) => [p[0], p[1], thick(p) + 2];
  rod(g, edge(b), edge(a), C.ink);
  rod(g, [b[0], b[1], thick(b)], [a[0], a[1], thick(a)], '#E9C48F');
  for (let i = 0; i < 3; i++) {
    const angle = spin + (i * Math.PI * 2) / 3;
    const [ox, oy] = [Math.cos(angle) * 0.085, Math.sin(angle) * 0.085];
    const vane = [at(0.02), at(0.02, ox, oy), at(0.2, ox, oy), at(0.32)];
    if (!vane.every(Boolean)) continue;
    // Outlined, so red and white feathers both show up on any ring.
    vane.forEach((p, j) => rod(g, [p[0], p[1], 3], [vane[(j + 1) % 4][0], vane[(j + 1) % 4][1], 3], C.ink));
    poly(g, vane, i === 0 ? C.cream : i === 1 ? C.bright : C.red);
  }
  disc(g, a[0], a[1], Math.max(1, a[2] * 0.022), Math.max(1, a[2] * 0.022), C.cream);
  if (label) {
    const [x, y] = [Math.round(a[0]) + 5, Math.round(a[1]) - 5];
    disc(g, x, y, 6.5, 6.5, C.ink);
    disc(g, x, y, 5.5, 5.5, '#FFFFFF');
    [...DIGITS[label]].forEach((on, i) => on === '1' && px(g, x - 1 + (i % 3), y - 2 + Math.floor(i / 3), 1, 1, C.ink));
  }
}

// ---- The renderer ----

const world = { things: null, trees: null };

/** Draws one frame. `view` is the camera: position x, y, z, zoom f, and where straight ahead sits on the screen (px, py). */
function render(g, view, { offBys, backdrop, flying = null, burst = null, bow = null, time = 0 }) {
  const { width: W, height: H } = g.canvas;
  world.things ??= plant();
  world.trees ??= [0, 1, 2].map((i) => TREE_TONES.map((tones) => paintTree(11 + i * 7, tones)));
  g.imageSmoothingEnabled = false;
  const horizon = Math.round(view.py);
  const project = (p) => {
    const depth = p.z - view.z;
    if (depth < 0.12) return null;
    const s = view.f / depth;
    return [view.px + (p.x - view.x) * s, view.py - (p.y - view.y) * s, s];
  };

  px(g, 0, 0, W, H, SKY[0]);
  g.drawImage(backdrop, Math.round(view.px - backdrop.width / 2 - view.x * 3), horizon - backdrop.height);
  drawClouds(g, view, time);
  // The monument's blinking light.
  if (Math.floor(time * 1.2) % 2) px(g, view.px + Math.min(56, backdrop.width * 0.13 + 28) - view.x * 3 - 1, horizon - 66, 2, 2, C.bright);

  // Ground, one row at a time: mown stripes, then the lane with its chalk edges.
  for (let y = Math.max(0, horizon); y < H; y++) {
    const depth = (view.f * view.y) / (y - view.py + 0.5);
    const stripe = Math.abs(Math.floor((depth + view.z) / 1.6)) % 2;
    px(g, 0, y, W, 1, GRASS[stripe]);
    const s = view.f / depth;
    const [left, right] = [view.px + (-2.3 - view.x) * s, view.px + (2.3 - view.x) * s];
    px(g, left, y, right - left, 1, LANE[stripe]);
    // Seen from low down the edges run almost sideways, so widen them to stay unbroken.
    const chalk = (x) => Math.max(1, s * 0.05, Math.abs(x - view.x) / view.y);
    px(g, left, y, chalk(-2.3), 1, '#B9CFC0');
    px(g, right - chalk(2.3), y, chalk(2.3), 1, '#B9CFC0');
  }

  let targetDrawn = false;
  const target = () => {
    targetDrawn = true;
    drawTarget(g, project);
    offBys.forEach((d, i) => {
      if (d === null || flying?.slot === i) return;
      drawArrow(g, project, restingPlace(i, d), { label: i + 1 });
    });
  };
  for (const thing of world.things) {
    if (!targetDrawn && thing.z < 0) target();
    const p = project({ x: thing.x, y: 0, z: thing.z });
    if (!p || p[2] > view.f / 0.7) continue;
    if (p[0] < -W || p[0] > W * 2) continue;
    if (thing.kind === 'tree') {
      const h = thing.h * p[2];
      const w = (h * 72) / 92;
      g.drawImage(world.trees[thing.art][thing.z - view.z > 24 ? 1 : 0], Math.round(p[0] - w / 2), Math.round(p[1] - h), Math.round(w), Math.round(h));
    } else if (thing.kind === 'flag') {
      drawFlag(g, p, thing, time);
    } else if (p[2] > 9) {
      const size = p[2] * 0.045;
      px(g, p[0], p[1] - size, size * 0.5, size, thing.white ? '#D8E4D6' : '#3C7A5E');
      px(g, p[0] + size, p[1] - size * 0.7, size * 0.5, size * 0.7, '#3C7A5E');
    }
  }
  if (!targetDrawn) target();
  if (burst) {
    const p = project(burst.at);
    const rand = seeded(5);
    for (let i = 0; p && i < 26; i++) {
      const a = rand() * Math.PI * 2;
      const d = (0.25 + rand()) * burst.t * 0.45 * p[2];
      px(g, p[0] + Math.cos(a) * d, p[1] - Math.sin(a) * d + burst.t ** 2 * p[2] * 0.35, 2, 2, burst.grass ? '#4F9470' : i % 3 ? C.straw : C.cream);
    }
  }
  if (flying) {
    if (flying.speed) drawWind(g, view, time);
    drawArrow(g, project, flying.pose, { spin: flying.spin, label: 0 });
  }
  if (bow) drawBow(g, bow);
}

function drawClouds(g, view, time) {
  const rand = seeded(1812);
  const { width: W } = g.canvas;
  for (let i = 0; i < 7; i++) {
    const span = W + 160;
    const x = ((rand() * span + time * (0.8 + rand() * 1.4)) % span) - 80;
    const y = view.py - 72 - rand() * 95;
    const w = 26 + rand() * 40;
    const warm = view.py - y < 105;
    [[0, 0, 1], [0.12, -3, 0.7], [0.3, -6, 0.36], [0.05, 3, 0.8]].forEach(([dx, dy, k], j) =>
      px(g, x + w * dx, y + dy, w * k, 3, j === 3 ? (warm ? '#E8736F' : '#2C4B7C') : warm ? '#FFD9B8' : '#5D7FA8'));
  }
}

function drawFlag(g, [x, y, s], { side, color }, time) {
  const h = 1.7 * s;
  const w = Math.max(1, 0.05 * s);
  px(g, x - w / 2, y - h, w, h, C.woodDark);
  const length = 0.62 * s;
  const drop = 0.34 * s;
  for (let i = 0; i < length; i++) {
    const t = i / length;
    const wave = Math.sin(time * 5 - t * 5 + y) * t * 0.05 * s;
    px(g, side < 0 ? x + i : x - i, y - h + wave + (drop * t) / 2, 1, drop * (1 - t), color);
  }
}

function drawTarget(g, project) {
  const c = project({ x: 0, y: BOARD_Y, z: 0 });
  if (!c) return;
  const s = c[2];
  const foot = project({ x: 0, y: 0, z: 0 });
  disc(g, foot[0], foot[1], 0.95 * s, Math.max(1, 0.1 * s), '#10302D');
  const leg = (x1, y1, x2, color) => {
    const a = project({ x: x1, y: y1, z: 0.1 });
    const b = project({ x: x2, y: 0, z: 0.1 });
    rod(g, [a[0], a[1], s * 0.1], [b[0], b[1], s * 0.1], color);
  };
  leg(0, 2.5, 0.04, C.woodDark);
  leg(-0.3, 1.8, -0.72, C.wood);
  leg(0.3, 1.8, 0.72, C.wood);
  // Straw butt behind the paper face.
  disc(g, c[0] + 0.05 * s, c[1] + 0.04 * s, 1 * s, 1 * s, C.strawDark);
  disc(g, c[0], c[1], 0.98 * s, 0.98 * s, C.straw);
  if (s > 30) {
    const rand = seeded(9);
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2;
      const r = (0.92 + rand() * 0.05) * s;
      px(g, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 2, 1, C.strawDark);
    }
  }
  const fills = [C.red, C.cream, C.navy, C.cream];
  RINGS.map((ring, i) => [ring.r * BOARD_R * s, fills[i]]).reverse().forEach(([r, fill]) => disc(g, c[0], c[1], r, r, fill));
  // Shade the lower right of the face with a pixel weave.
  if (s > 30) {
    const R = BOARD_R * s;
    g.fillStyle = 'rgba(11, 23, 48, .2)';
    for (let y = Math.round(-R); y < R; y++) {
      const half = Math.sqrt(Math.max(0, R * R - y * y));
      const from = Math.max(-half, R * 0.62 - y * 0.75);
      for (let x = Math.round(from); x < half; x++) if ((x + y) % 2 === 0) g.fillRect(Math.round(c[0]) + x, Math.round(c[1]) + y, 1, 1);
    }
  }
}

function drawWind(g, view, time) {
  const rand = seeded(1 + Math.floor(time * 24));
  const { width: W, height: H } = g.canvas;
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2;
    const from = (0.35 + rand() * 0.4) * Math.max(W, H) * 0.7;
    const to = from + 12 + rand() * 18;
    rod(g, [view.px + Math.cos(a) * from, view.py + Math.sin(a) * from, 1], [view.px + Math.cos(a) * to, view.py + Math.sin(a) * to, 1], '#9DB7CF');
  }
}

/** The archer's own bow. `pull` 0-1 = how far the string is drawn, `nock` = where the arrow holds it, `drop` 0-1 = lowered out of sight. */
function drawBow(g, { pull, drop, nock }) {
  const { width: W, height: H } = g.canvas;
  const size = Math.min(W * 0.95, H * 0.5);
  const cx = W / 2 + size * 0.07;
  const cy = H * 0.66 + drop * H * 0.75;
  const bend = 0.1 + pull * 0.07;
  // Tilted, the way an archer holds it.
  const at = (along, out) => [cx + along * size * 0.42 - out * size * 0.3, cy - along * size * 0.62 - out * size * 0.3];
  const limb = (sign) => {
    let last = null;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const point = [...at(sign * t * 0.8, bend * (1 - t * t) * 1.6), lerp(size * 0.05, size * 0.02, t)];
      if (last) {
        rod(g, [last[0], last[1], last[2] + 2], [point[0], point[1], point[2] + 2], C.ink);
        rod(g, last, point, t < 0.22 ? C.cream : t > 0.86 ? C.cream : C.red);
      }
      last = point;
    }
    return last;
  };
  const top = limb(1);
  const bottom = limb(-1);
  nock ??= [(top[0] + bottom[0]) / 2, (top[1] + bottom[1]) / 2];
  rod(g, [top[0], top[1], 1], [nock[0], nock[1], 1], C.cream);
  rod(g, [bottom[0], bottom[1], 1], [nock[0], nock[1], 1], C.cream);
}

// ---- The live scene on the page ----

export function createScene(canvas, stage, { calm = false } = {}) {
  const g = canvas.getContext('2d');
  let backdrop = null;
  let scale = 2;
  let offBys = [];
  let mode = 'range';
  let view = null;
  let tween = null;
  let shot = null;
  let lastIdle = 0;
  const started = performance.now();

  /** The camera for the current mode, framed in the part of the screen the panel leaves free. */
  function frame() {
    const box = stage.getBoundingClientRect();
    const shown = box.height > 40;
    const w = (shown ? box.width : innerWidth) / scale;
    const h = (shown ? box.height : innerHeight * 0.4) / scale;
    const cx = (shown ? box.left + box.width / 2 : innerWidth / 2) / scale;
    const cy = (shown ? box.top + scrollY + box.height / 2 : innerHeight * 0.3) / scale;
    const size = Math.min(w, h);
    if (mode === 'board') return boardView(size, cx, cy);
    return { ...ARCHER, f: size * 4.2, px: cx, py: cy + size * 0.12 };
  }
  function boardView(size, cx, cy) {
    const fallen = offBys.some((d) => d !== null && landingRadius(d) === null);
    const f = (size * (fallen ? 0.33 : 0.44) * 3) / BOARD_R;
    // Camera level with the target's center; the frame moves up when there's an arrow in the grass to show.
    return { x: 0, y: BOARD_Y, z: -3, f, px: cx, py: cy - (fallen ? size * 0.13 : 0) };
  }

  function resize() {
    scale = Math.min(5, Math.max(2, Math.round(Math.min(innerWidth, innerHeight) / 230)));
    canvas.width = Math.ceil(innerWidth / scale);
    canvas.height = Math.ceil(innerHeight / scale);
    canvas.style.width = `${canvas.width * scale}px`;
    canvas.style.height = `${canvas.height * scale}px`;
    backdrop = paintBackdrop(canvas.width + 40, canvas.height);
    if (!shot) view = frame();
    tween = null;
    draw(performance.now());
  }

  function draw(now) {
    const time = calm ? 0 : (now - started) / 1000;
    if (shot) view = flightFrame(now);
    else if (tween) {
      const t = (now - tween.start) / tween.ms;
      view = mixView(tween.from, tween.to, smooth(t));
      if (t >= 1) tween = null;
    }
    render(g, view, { offBys, backdrop, time, ...shot?.extras });
  }

  function loop(now) {
    // Scenery moves at 12 frames a second, like hand-drawn pixel art. Camera moves run at full speed.
    if (shot || tween || now - lastIdle > 83) {
      lastIdle = now;
      draw(now);
    }
    requestAnimationFrame(loop);
  }

  const DRAW_MS = 520;
  const FLY_MS = 1500;
  const HOLD_MS = 320;

  /** Moves the shot along and returns its camera. */
  function flightFrame(now) {
    const { slot, offBy, from, begin } = shot;
    const W = canvas.width;
    const H = canvas.height;
    const ms = now - begin;
    const wide = { ...ARCHER, f: Math.min(W * 1.15, H * 0.85), px: W / 2, py: H * 0.42 };
    if (ms < DRAW_MS) {
      const t = ms / DRAW_MS;
      const nocked = { tip: { x: 0, y: 1.5, z: -24.3 }, tail: { x: 0.02, y: 1.38, z: -25 - 0.1 * smooth(t) } };
      const eye = mixView(from, wide, smooth(t));
      // The arrow comes up into view together with the bow.
      const drop = 1 - smooth(t * 1.8);
      nocked.tip.y -= drop;
      nocked.tail.y -= drop;
      const s = eye.f / (nocked.tail.z - eye.z);
      const nock = [eye.px + (nocked.tail.x - eye.x) * s, eye.py - (nocked.tail.y - eye.y) * s];
      shot.extras = { bow: { pull: smooth(t), drop, nock }, flying: { slot, pose: nocked, spin: 0.5 } };
      return eye;
    }
    const end = restingPlace(slot, offBy);
    const u = clamp01((ms - DRAW_MS) / FLY_MS);
    const along = (t) => {
      const drift = smooth((t - 0.45) / 0.55);
      return {
        x: end.tip.x * drift,
        y: lerp(1.5, lerp(BOARD_Y, end.tip.y, drift), smooth(t * 2)) + 1.5 * Math.sin(Math.PI * t) * (1 - t * 0.35),
        z: lerp(-24.3, end.tip.z, t),
      };
    };
    const tip = along(u);
    // The shaft points along its path, then settles into its resting lean.
    const before = along(Math.max(0, u - 0.03));
    const ahead = { x: tip.x - (tip.x - before.x), y: tip.y - (tip.y - before.y) * 0.2, z: tip.z - 0.75 };
    const settle = smooth((ms - DRAW_MS - FLY_MS) / 160);
    const tail = { x: lerp(ahead.x, end.tail.x, settle), y: lerp(ahead.y, end.tail.y, settle), z: lerp(ahead.z, end.tail.z, settle) };
    const after = ms - DRAW_MS - FLY_MS;
    const shake = after > 0 ? Math.sin(after / 14) * 5 * Math.max(0, 1 - after / HOLD_MS) : 0;
    if (after > 0 && after < 60) tail.y += 0.06;
    shot.extras = {
      flying: { slot, pose: { tip, tail }, spin: after > 0 ? 0.5 : 0.5 + u * 22, speed: u > 0.04 && u < 0.93 },
      bow: ms < DRAW_MS + 260 ? { pull: 0, drop: (ms - DRAW_MS) / 260, nock: null } : null,
      burst: after > 0 ? { at: tip, t: Math.min(1, after / HOLD_MS), grass: end.fallen } : null,
    };
    const slope = Math.cos(Math.PI * u) * 0.13;
    const view = { x: tip.x * 0.9, y: Math.max(0.35, tip.y + 0.3), z: tip.z - 1.75, f: wide.f, px: W / 2, py: wide.py + shake + slope * wide.f };
    if (after >= HOLD_MS) shot.finish();
    // The first moments blend from the archer's eye to the arrow's.
    return u < 0.12 ? mixView(wide, view, smooth(u / 0.12)) : view;
  }

  addEventListener('resize', resize);
  resize();
  if (!calm) requestAnimationFrame(loop);

  return {
    /** Shows the range or a close-up of the board with the arrows so far. Call after the panel has changed size. */
    show(nextMode, nextOffBys) {
      mode = nextMode;
      offBys = nextOffBys;
      const to = frame();
      if (calm) {
        view = to;
        draw(performance.now());
      } else {
        tween = { from: view, to, start: performance.now(), ms: 650 };
      }
    },
    /** Looses an arrow and rides along with it. Resolves once it has landed. Tapping the screen skips ahead. */
    fly(slot, offBy) {
      if (calm) return Promise.resolve();
      return new Promise((resolve) => {
        const finish = () => {
          removeEventListener('pointerdown', skip);
          shot = null;
          resolve();
        };
        const skip = () => finish();
        shot = { slot, offBy, from: view, begin: performance.now(), extras: null, finish };
        setTimeout(() => shot && addEventListener('pointerdown', skip), 300);
      });
    },
  };
}

/** The board close-up as a still, for the scorecard. Returns a small canvas to scale up. */
export function boardStill(offBys, w, h) {
  const [canvas, g] = makeCanvas(w, h);
  const fallen = offBys.some((d) => d !== null && landingRadius(d) === null);
  const view = { x: 0, y: BOARD_Y, z: -3, f: (h * (fallen ? 0.32 : 0.38) * 3) / BOARD_R, px: w / 2, py: h * (fallen ? 0.45 : 0.54) };
  render(g, view, { offBys, backdrop: paintBackdrop(w + 40, h) });
  return canvas;
}

/** The logo in pixels: a target with a line shooting past it. */
export function pixelLogo() {
  const [canvas, g] = makeCanvas(19, 17);
  disc(g, 8, 9, 7.5, 7.5, C.cream);
  disc(g, 8, 9, 5.5, 5.5, C.ink);
  disc(g, 8, 9, 3.5, 3.5, C.cream);
  disc(g, 8, 9, 1.5, 1.5, C.ink);
  rod(g, [8, 9, 2], [17, 1, 2], C.bright);
  return canvas;
}
