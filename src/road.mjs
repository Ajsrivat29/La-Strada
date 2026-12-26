// Geometry of the road in La Strada's logo (the last <path> in La-Strada-Logo_teal.svg), in logo units.
export const ROAD_PATH = 'M61.1,89.7h53c0,0-19.7,13.6-9.5,22.8c2.3,2.1,5.4,3.2,8.5,3.2l36.1,0.8c11.1,0.5,48,11.3,22,43.9c-28.6,35.9-24.5,33.9-24.5,33.9H35.2c0,0,47.5-36.2,49.3-38.1c2-2.2,14.1-16-23.4-20.8C13.6,129.2,60,92.4,61.1,89.7z';

// The same outline as four sides, each a list of cubic segments [p0, c1, c2, p1].
const line = (a, b) => [a, a, b, b];
const TOP = [line([61.1, 89.7], [114.1, 89.7])];
const RIGHT = [
  [[114.1, 89.7], [114.1, 89.7], [94.4, 103.3], [104.6, 112.5]],
  [[104.6, 112.5], [106.9, 114.6], [110, 115.7], [113.1, 115.7]],
  line([113.1, 115.7], [149.2, 116.5]),
  [[149.2, 116.5], [160.3, 117], [197.2, 127.8], [171.2, 160.4]],
  [[171.2, 160.4], [142.6, 196.3], [146.7, 194.3], [146.7, 194.3]],
];
const BOTTOM = [line([146.7, 194.3], [35.2, 194.3])];
const LEFT = [
  [[35.2, 194.3], [35.2, 194.3], [82.7, 158.1], [84.5, 156.2]],
  [[84.5, 156.2], [86.5, 154], [98.6, 140.2], [61.1, 135.4]],
  [[61.1, 135.4], [13.6, 129.2], [60, 92.4], [61.1, 89.7]],
];

const at = ([p0, c1, c2, p1], t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * p1[i]);
};

// n + 1 points spaced evenly along a side.
function sample(side, n) {
  const dense = [];
  for (const seg of side) for (let i = 0; i <= 60; i++) dense.push(at(seg, i / 60));
  const len = [0];
  for (let i = 1; i < dense.length; i++) len.push(len[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = len.at(-1);
  const out = [];
  let j = 1;
  for (let k = 0; k <= n; k++) {
    const d = (total * k) / n;
    while (j < len.length - 1 && len[j] < d) j++;
    const f = len[j] === len[j - 1] ? 0 : (d - len[j - 1]) / (len[j] - len[j - 1]);
    out.push([0, 1].map((i) => dense[j - 1][i] + (dense[j][i] - dense[j - 1][i]) * f));
  }
  return out;
}

const N = { top: 4, right: 60, bottom: 4, left: 60 };
const sides = [sample(TOP, N.top), sample(RIGHT, N.right), sample(BOTTOM, N.bottom), sample(LEFT, N.left)];
const outline = sides.flatMap((s) => s.slice(0, -1));
const xs = outline.map((p) => p[0]);
const ys = outline.map((p) => p[1]);
export const BBOX = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };

const r3 = (n) => Math.round(n * 1000) / 1000;
// Road outline as fractions of its bounding box.
export const ROAD_POINTS = outline.map(([x, y]) => [r3((x - BBOX.x) / BBOX.w), r3((y - BBOX.y) / BBOX.h)]);

// The matching points on a full rectangle, in the same order, so one can morph into the other.
const rectSide = [(t) => [t, 0], (t) => [1, t], (t) => [1 - t, 1], (t) => [0, 1 - t]];
export const RECT_POINTS = [N.top, N.right, N.bottom, N.left].flatMap((n, s) => Array.from({ length: n }, (_, i) => rectSide[s](r3(i / n))));

// Window placement inside the hero, as fractions of the box that is clipped.
export const HERO_WINDOW = {
  wide: { x: 0.455, y: 0.04, w: 0.63, h: 0.99 },
  narrow: { x: -0.04, y: 0, w: 1.1, h: 1 },
};

export const polygon = (box) =>
  'polygon(' + ROAD_POINTS.map(([x, y]) => `${r3((box.x + x * box.w) * 100)}% ${r3((box.y + y * box.h) * 100)}%`).join(',') + ')';

// One smooth line down the middle of the road, for drawing it.
const rightDown = sample(RIGHT, 24);
const leftDown = sample(LEFT, 24).reverse();
export const CENTRE_PATH = 'M' + rightDown.map((p, i) => `${r3((p[0] + leftDown[i][0]) / 2)},${r3((p[1] + leftDown[i][1]) / 2)}`).join(' L');
