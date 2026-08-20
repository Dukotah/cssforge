// clippath.js — pure clip-path generator. No DOM access.
//
// Supports polygon presets (triangle, hexagon, star, arrow, etc.) and a custom
// polygon defined as an array of {x, y} points in percent. Also circle/ellipse
// inset primitives. Output is a valid `clip-path` value.

import { clamp, round } from './color.js';

/** Named polygon presets. Each is an array of [x%, y%] points. */
export const PRESETS = {
  triangle: [[50, 0], [0, 100], [100, 100]],
  trapezoid: [[20, 0], [80, 0], [100, 100], [0, 100]],
  parallelogram: [[25, 0], [100, 0], [75, 100], [0, 100]],
  rhombus: [[50, 0], [100, 50], [50, 100], [0, 50]],
  pentagon: [[50, 0], [100, 38], [82, 100], [18, 100], [0, 38]],
  hexagon: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]],
  chevron: [[75, 0], [100, 50], [75, 100], [0, 100], [25, 50], [0, 0]],
  star: [
    [50, 0], [61, 35], [98, 35], [68, 57], [79, 91],
    [50, 70], [21, 91], [32, 57], [2, 35], [39, 35],
  ],
  'arrow-right': [[0, 20], [60, 20], [60, 0], [100, 50], [60, 100], [60, 80], [0, 80]],
  'message': [[0, 0], [100, 0], [100, 75], [75, 75], [75, 100], [50, 75], [0, 75]],
  'close': [
    [20, 0], [0, 20], [30, 50], [0, 80], [20, 100], [50, 70],
    [80, 100], [100, 80], [70, 50], [100, 20], [80, 0], [50, 30],
  ],
};

/** Clean an array of points into [{x,y}] with x,y clamped 0..100. */
export function normalizePoints(points) {
  return (Array.isArray(points) ? points : []).map((pt) => {
    const [x, y] = Array.isArray(pt) ? pt : [pt.x, pt.y];
    return { x: clamp(Number(x) || 0, 0, 100), y: clamp(Number(y) || 0, 0, 100) };
  });
}

/** Points -> `polygon(...)` value. */
export function polygonCss(points) {
  const pts = normalizePoints(points);
  if (pts.length < 3) return 'none';
  const inner = pts.map((p) => `${round(p.x, 2)}% ${round(p.y, 2)}%`).join(', ');
  return `polygon(${inner})`;
}

/** Preset name -> `polygon(...)` value. Unknown name -> 'none'.
 * Uses hasOwnProperty so names like '__proto__'/'constructor' can't reach
 * inherited Object members and crash normalizePoints. */
export function presetCss(name) {
  if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(PRESETS, name)) {
    return 'none';
  }
  const pts = PRESETS[name];
  if (!Array.isArray(pts)) return 'none';
  return polygonCss(pts);
}

/** circle(radius% at cx% cy%) */
export function circleCss({ radius = 50, cx = 50, cy = 50 } = {}) {
  const r = round(clamp(Number(radius) || 0, 0, 100), 2);
  const x = round(clamp(Number(cx) || 0, 0, 100), 2);
  const y = round(clamp(Number(cy) || 0, 0, 100), 2);
  return `circle(${r}% at ${x}% ${y}%)`;
}

/** ellipse(rx% ry% at cx% cy%) */
export function ellipseCss({ rx = 50, ry = 35, cx = 50, cy = 50 } = {}) {
  const a = round(clamp(Number(rx) || 0, 0, 100), 2);
  const b = round(clamp(Number(ry) || 0, 0, 100), 2);
  const x = round(clamp(Number(cx) || 0, 0, 100), 2);
  const y = round(clamp(Number(cy) || 0, 0, 100), 2);
  return `ellipse(${a}% ${b}% at ${x}% ${y}%)`;
}

/** inset(t r b l round radius) — insets in percent, optional radius in px. */
export function insetCss({ top = 10, right = 10, bottom = 10, left = 10, radius = 0 } = {}) {
  const p = (v) => `${round(clamp(Number(v) || 0, 0, 100), 2)}%`;
  const base = `inset(${p(top)} ${p(right)} ${p(bottom)} ${p(left)}`;
  const rad = round(clamp(Number(radius) || 0, 0, 1000), 2);
  return rad > 0 ? `${base} round ${rad}px)` : `${base})`;
}

/** Resolve a full clip editor state -> a `clip-path` value.
 * state = { mode, points?, radius?, cx?, cy?, rx?, ry?, top?, right?, bottom?, left? }
 * Unknown / missing mode falls back to 'none' so the UI never emits garbage. */
export function clipStateCss(state = {}) {
  const mode = state && typeof state === 'object' ? state.mode : undefined;
  switch (mode) {
    case 'polygon': return polygonCss(state.points);
    case 'circle': return circleCss(state);
    case 'ellipse': return ellipseCss(state);
    case 'inset': return insetCss(state);
    default: return 'none';
  }
}
