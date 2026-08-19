import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gradientCss, normalizeGradient, distributeStops, stopsToCss, GRADIENT_TYPES,
} from '../src/gradient.js';

test('default linear gradient', () => {
  const css = gradientCss({});
  assert.match(css, /^linear-gradient\(90deg,/);
  assert.match(css, /#8b5cf6 0%/);
  assert.match(css, /#ec4899 100%/);
});

test('linear angle is clamped and emitted', () => {
  const css = gradientCss({ type: 'linear', angle: 45, stops: [{ hex: '#000' }, { hex: '#fff' }] });
  assert.match(css, /^linear-gradient\(45deg,/);
});

test('radial gradient shape and position', () => {
  const css = gradientCss({ type: 'radial', shape: 'circle', position: 'top left',
    stops: [{ hex: '#fff' }, { hex: '#000' }] });
  assert.equal(css, 'radial-gradient(circle at top left, #ffffff 0%, #000000 100%)');
});

test('radial defaults to ellipse at center', () => {
  const css = gradientCss({ type: 'radial', stops: [{ hex: '#fff' }, { hex: '#000' }] });
  assert.match(css, /^radial-gradient\(ellipse at center,/);
});

test('conic gradient with from angle', () => {
  const css = gradientCss({ type: 'conic', fromAngle: 90, position: 'center',
    stops: [{ hex: '#f00' }, { hex: '#00f' }] });
  assert.equal(css, 'conic-gradient(from 90deg at center, #ff0000 0%, #0000ff 100%)');
});

test('unknown type falls back to linear', () => {
  const css = gradientCss({ type: 'spiral', stops: [{ hex: '#000' }, { hex: '#fff' }] });
  assert.match(css, /^linear-gradient\(/);
});

test('distributeStops spaces evenly when pos missing', () => {
  const s = distributeStops([{ hex: '#a' }, { hex: '#b' }, { hex: '#c' }]);
  assert.deepEqual(s.map((x) => x.pos), [0, 50, 100]);
});

test('distributeStops single stop is 0%', () => {
  const s = distributeStops([{ hex: '#a' }]);
  assert.equal(s[0].pos, 0);
});

test('distributeStops respects explicit pos', () => {
  const s = distributeStops([{ hex: '#a', pos: 10 }, { hex: '#b', pos: 80 }]);
  assert.deepEqual(s.map((x) => x.pos), [10, 80]);
});

test('distributeStops clamps pos into 0..100', () => {
  const s = distributeStops([{ hex: '#a', pos: -20 }, { hex: '#b', pos: 200 }]);
  assert.deepEqual(s.map((x) => x.pos), [0, 100]);
});

test('three-stop gradient renders all stops in order', () => {
  const css = gradientCss({ stops: [
    { hex: '#ff0000', pos: 0 }, { hex: '#00ff00', pos: 50 }, { hex: '#0000ff', pos: 100 },
  ] });
  assert.match(css, /#ff0000 0%, #00ff00 50%, #0000ff 100%/);
});

test('translucent stop becomes rgba', () => {
  const css = gradientCss({ stops: [{ hex: '#000000', alpha: 0, pos: 0 }, { hex: '#000000', alpha: 1, pos: 100 }] });
  assert.match(css, /rgba\(0, 0, 0, 0\) 0%/);
});

test('normalizeGradient fills defaults for empty stops', () => {
  const g = normalizeGradient({ stops: [] });
  assert.equal(g.stops.length, 2);
});

test('stopsToCss formats list', () => {
  const out = stopsToCss([{ hex: '#000000', alpha: 1, pos: 0 }, { hex: '#ffffff', alpha: 1, pos: 100 }]);
  assert.equal(out, '#000000 0%, #ffffff 100%');
});

test('GRADIENT_TYPES has all three', () => {
  assert.deepEqual(Object.keys(GRADIENT_TYPES).sort(), ['conic', 'linear', 'radial']);
});
