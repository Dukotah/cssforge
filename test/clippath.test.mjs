import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESETS, normalizePoints, polygonCss, presetCss,
  circleCss, ellipseCss, insetCss, clipStateCss,
} from '../src/clippath.js';

test('triangle preset renders', () => {
  assert.equal(presetCss('triangle'), 'polygon(50% 0%, 0% 100%, 100% 100%)');
});

test('hexagon preset has six points', () => {
  const css = presetCss('hexagon');
  assert.equal((css.match(/%,/g) || []).length + 1, 6);
});

test('unknown preset -> none', () => {
  assert.equal(presetCss('blob-9000'), 'none');
});

test('all presets produce valid polygon strings', () => {
  for (const name of Object.keys(PRESETS)) {
    const css = presetCss(name);
    assert.match(css, /^polygon\(/, `${name} should be a polygon`);
    assert.match(css, /\)$/);
  }
});

test('polygonCss from raw points', () => {
  assert.equal(polygonCss([[0, 0], [100, 0], [50, 100]]), 'polygon(0% 0%, 100% 0%, 50% 100%)');
});

test('polygonCss accepts {x,y} objects', () => {
  assert.equal(polygonCss([{ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }]),
    'polygon(0% 0%, 100% 100%, 0% 100%)');
});

test('polygon with fewer than 3 points -> none', () => {
  assert.equal(polygonCss([[0, 0], [100, 100]]), 'none');
  assert.equal(polygonCss([]), 'none');
});

test('normalizePoints clamps to 0..100', () => {
  const pts = normalizePoints([[-10, 200], [50, 50]]);
  assert.deepEqual(pts, [{ x: 0, y: 100 }, { x: 50, y: 50 }]);
});

test('normalizePoints coerces non-numbers to 0', () => {
  assert.deepEqual(normalizePoints([['a', 'b']]), [{ x: 0, y: 0 }]);
});

test('circleCss default', () => {
  assert.equal(circleCss({}), 'circle(50% at 50% 50%)');
});

test('circleCss custom radius and center', () => {
  assert.equal(circleCss({ radius: 30, cx: 25, cy: 75 }), 'circle(30% at 25% 75%)');
});

test('ellipseCss default', () => {
  assert.equal(ellipseCss({}), 'ellipse(50% 35% at 50% 50%)');
});

test('insetCss without radius', () => {
  assert.equal(insetCss({ top: 10, right: 20, bottom: 10, left: 20 }), 'inset(10% 20% 10% 20%)');
});

test('insetCss with rounded radius', () => {
  assert.equal(insetCss({ top: 5, right: 5, bottom: 5, left: 5, radius: 8 }), 'inset(5% 5% 5% 5% round 8px)');
});

test('insetCss clamps percentages', () => {
  assert.equal(insetCss({ top: 150, right: -5, bottom: 0, left: 0 }), 'inset(100% 0% 0% 0%)');
});

test('polygon rounds fractional coordinates', () => {
  assert.equal(polygonCss([[33.3333, 0], [0, 100], [100, 100]]),
    'polygon(33.33% 0%, 0% 100%, 100% 100%)');
});

test('clipStateCss dispatches on mode: polygon', () => {
  assert.equal(clipStateCss({ mode: 'polygon', points: [[50, 0], [0, 100], [100, 100]] }),
    'polygon(50% 0%, 0% 100%, 100% 100%)');
});

test('clipStateCss dispatches on mode: circle', () => {
  assert.equal(clipStateCss({ mode: 'circle', radius: 40, cx: 30, cy: 60 }),
    'circle(40% at 30% 60%)');
});

test('clipStateCss dispatches on mode: ellipse', () => {
  assert.equal(clipStateCss({ mode: 'ellipse', rx: 45, ry: 30, cx: 50, cy: 50 }),
    'ellipse(45% 30% at 50% 50%)');
});

test('clipStateCss dispatches on mode: inset', () => {
  assert.equal(clipStateCss({ mode: 'inset', top: 5, right: 5, bottom: 5, left: 5, radius: 8 }),
    'inset(5% 5% 5% 5% round 8px)');
});

test('clipStateCss falls back to none on unknown/missing mode', () => {
  assert.equal(clipStateCss({ mode: 'blob' }), 'none');
  assert.equal(clipStateCss({}), 'none');
  assert.equal(clipStateCss(null), 'none');
  assert.equal(clipStateCss(undefined), 'none');
});

test('clipStateCss polygon with too few points -> none', () => {
  assert.equal(clipStateCss({ mode: 'polygon', points: [[0, 0], [100, 100]] }), 'none');
});
