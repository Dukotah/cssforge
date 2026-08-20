// gradient.js — pure gradient generator. No DOM access.
//
// Supports linear / radial / conic gradients with any number of color stops.
// A stop is { hex, alpha?, pos? } where pos is 0..100 (percent). If pos is
// omitted we distribute stops evenly (CSS would do this too, but tests want an
// explicit, stable string).

import { toCss, clamp, round } from './color.js';

export const GRADIENT_TYPES = {
  linear: 'Linear',
  radial: 'Radial',
  conic: 'Conic',
};

export const RADIAL_SHAPES = { ellipse: 'ellipse', circle: 'circle' };

// Valid radial-gradient <extent-keyword> sizes. '' means "omit the size".
export const RADIAL_SIZES = {
  '': '(default)',
  'closest-side': 'closest-side',
  'closest-corner': 'closest-corner',
  'farthest-side': 'farthest-side',
  'farthest-corner': 'farthest-corner',
};

const DEFAULT = {
  type: 'linear',
  angle: 90, // deg, for linear
  shape: 'ellipse', // for radial
  size: '', // for radial extent keyword
  position: 'center', // for radial/conic
  fromAngle: 0, // for conic
  stops: [
    { hex: '#8b5cf6', alpha: 1, pos: 0 },
    { hex: '#ec4899', alpha: 1, pos: 100 },
  ],
};

/** Fill in defaults and clean the stops array. */
export function normalizeGradient(input = {}) {
  const g = { ...DEFAULT, ...input };
  g.type = GRADIENT_TYPES[g.type] ? g.type : 'linear';
  g.angle = clamp(Number(g.angle), 0, 360);
  g.fromAngle = clamp(Number(g.fromAngle), 0, 360);
  g.shape = RADIAL_SHAPES[g.shape] ? g.shape : 'ellipse';
  g.size = Object.prototype.hasOwnProperty.call(RADIAL_SIZES, g.size) ? g.size : '';
  const stops = Array.isArray(input.stops) && input.stops.length
    ? input.stops
    : DEFAULT.stops;
  g.stops = distributeStops(stops);
  return g;
}

/** Ensure every stop has a numeric pos in 0..100.
 * Stops with an explicit pos keep it; stops without get evenly spaced. */
export function distributeStops(stops) {
  const n = stops.length;
  return stops.map((s, i) => {
    let pos = s.pos;
    if (pos === undefined || pos === null || Number.isNaN(Number(pos))) {
      pos = n === 1 ? 0 : (i / (n - 1)) * 100;
    }
    return {
      hex: s.hex,
      alpha: s.alpha === undefined ? 1 : clamp(Number(s.alpha), 0, 1),
      pos: clamp(Number(pos), 0, 100),
    };
  });
}

/** Render the "a b%, c d%" stop list. */
export function stopsToCss(stops) {
  return stops
    .map((s) => `${toCss(s)} ${round(s.pos, 2)}%`)
    .join(', ');
}

/** Build the CSS `background` value for a gradient config. */
export function gradientCss(input) {
  const g = normalizeGradient(input);
  const stops = stopsToCss(g.stops);
  if (g.type === 'radial') {
    const shapeSize = g.size ? `${g.shape} ${g.size}` : g.shape;
    return `radial-gradient(${shapeSize} at ${g.position}, ${stops})`;
  }
  if (g.type === 'conic') {
    return `conic-gradient(from ${round(g.fromAngle, 2)}deg at ${g.position}, ${stops})`;
  }
  return `linear-gradient(${round(g.angle, 2)}deg, ${stops})`;
}
