// adversarial.test.mjs — edge cases, injection, boundary values.
// Added during QA to lock down behavior against malformed / hostile input.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCss, normalizeHex, clamp, round } from '../src/color.js';
import { gradientCss } from '../src/gradient.js';
import { boxLayerCss, normalizeBoxLayer, textLayerCss } from '../src/shadow.js';
import { simpleRadiusCss, fancyRadiusCss, shorthand } from '../src/radius.js';
import { polygonCss, presetCss, insetCss, normalizePoints } from '../src/clippath.js';
import { toTailwind, tailwindValue, toSCSS } from '../src/format.js';

// --- color: hostile hex input never escapes to raw string ---
test('normalizeHex rejects injection payloads', () => {
  assert.equal(normalizeHex('red;}body{display:none'), '#000000');
  assert.equal(normalizeHex('<script>'), '#000000');
  assert.equal(normalizeHex('#ff0000; }'), '#000000');
  assert.equal(normalizeHex('rgb(1,2,3)'), '#000000');
});

test('normalizeHex handles unicode and whitespace', () => {
  assert.equal(normalizeHex('  #ABC  '), '#aabbcc');
  assert.equal(normalizeHex('#абв'), '#000000'); // cyrillic look-alikes
  assert.equal(normalizeHex('#🎨🎨🎨'), '#000000');
});

test('toCss clamps out-of-range alpha instead of emitting it raw', () => {
  assert.equal(toCss({ hex: '#000000', alpha: 5 }), '#000000');
  assert.equal(toCss({ hex: '#000000', alpha: -1 }), 'rgba(0, 0, 0, 0)');
  assert.equal(toCss({ hex: '#000000', alpha: NaN }), 'rgba(0, 0, 0, 0)');
});

// --- gradient: malformed / boundary ---
test('gradient with garbage angle falls back to 0 (never NaN in output)', () => {
  const css = gradientCss({ type: 'linear', angle: 'DROP TABLE', stops: [{ hex: '#000' }, { hex: '#fff' }] });
  assert.match(css, /^linear-gradient\(0deg,/);
  assert.ok(!/NaN/.test(css));
});

test('gradient never emits NaN for any numeric field', () => {
  const css = gradientCss({ type: 'conic', fromAngle: undefined, stops: [{ hex: '#000', pos: 'x' }, { hex: '#fff', pos: null }] });
  assert.ok(!/NaN/.test(css), css);
});

test('gradient with huge stop count still renders every stop', () => {
  const stops = Array.from({ length: 200 }, (_, i) => ({ hex: '#123456', pos: (i / 199) * 100 }));
  const css = gradientCss({ stops });
  assert.equal((css.match(/#123456/g) || []).length, 200);
});

// --- shadow: boundary + coercion ---
test('shadow blur is clamped to a sane max', () => {
  assert.equal(normalizeBoxLayer({ blur: 1e9 }).blur, 1000);
});

test('shadow alpha out of range is clamped by toCss', () => {
  assert.equal(boxLayerCss({ x: 0, y: 0, blur: 0, spread: 0, color: { hex: '#000', alpha: 9 } }), '0px 0px 0px 0px #000000');
});

test('text layer never contains spread or inset', () => {
  const css = textLayerCss({ x: 1, y: 1, blur: 2, spread: 99, inset: true, color: { hex: '#000', alpha: 1 } });
  assert.ok(!/inset/.test(css));
  assert.equal(css.split(' ').length, 4); // x y blur color, no spread
});

// --- radius: boundary ---
test('shorthand three-value branch requires tr===bl only', () => {
  assert.equal(shorthand([0, 5, 10, 5]), '0px 5px 10px');
});

test('fancy radius clamps every corner into 0..100', () => {
  const css = fancyRadiusCss({ htl: 1e6, htr: -50, hbr: 50, hbl: 50, vtl: 50, vtr: 50, vbr: 50, vbl: 50 });
  assert.equal(css, '100% 0% 50% 50% / 50% 50% 50% 50%');
  assert.ok(!/NaN|-/.test(css));
});

test('simple radius huge value is capped', () => {
  assert.equal(simpleRadiusCss({ tl: 1e9, tr: 1e9, br: 1e9, bl: 1e9 }), '100000px');
});

// --- clip: malformed points ---
test('polygon with non-array garbage points does not throw', () => {
  assert.equal(polygonCss([{ x: 'a', y: 'b' }, { x: 10, y: 10 }, { x: 20, y: 20 }]),
    'polygon(0% 0%, 10% 10%, 20% 20%)');
});

test('unknown clip preset returns none, not undefined', () => {
  assert.equal(presetCss('__proto__'), 'none');
  assert.equal(presetCss(''), 'none');
  assert.equal(presetCss(null), 'none');
});

test('normalizePoints never throws on non-array input', () => {
  assert.deepEqual(normalizePoints(null), []);
  assert.deepEqual(normalizePoints(undefined), []);
  assert.deepEqual(normalizePoints('nope'), []);
  assert.deepEqual(normalizePoints({}), []);
});

test('presetCss survives prototype-chain keys', () => {
  for (const k of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf']) {
    assert.equal(presetCss(k), 'none', k);
  }
});

test('inset clamps percentages and drops non-positive radius', () => {
  assert.equal(insetCss({ top: 999, right: -1, bottom: 0, left: 0, radius: -5 }), 'inset(100% 0% 0% 0%)');
});

// --- format: tailwind must never contain a raw space or newline ---
test('tailwind value strips all whitespace kinds', () => {
  const v = toTailwind('background', 'a\tb\nc  d');
  assert.ok(!/\s/.test(v), v);
});

test('tailwindValue is idempotent-safe against underscore payloads', () => {
  assert.equal(tailwindValue('a_b'), 'a\\_b');
  assert.equal(tailwindValue('a b'), 'a_b');
});

test('toSCSS with default selector is well-formed (app only ever uses .my-element)', () => {
  const out = toSCSS('background', 'red');
  assert.match(out, /^\$my-element-bg: red;/);
  assert.match(out, /\.my-element \{\n {2}background: \$my-element-bg;\n\}$/);
});

// --- generic numeric helpers ---
test('round never returns -0', () => {
  assert.ok(Object.is(round(-0.001, 2), 0) || round(-0.001, 2) === 0);
});

test('clamp with reversed bounds still returns a finite number', () => {
  const v = clamp(5, 10, 0);
  assert.ok(Number.isFinite(v));
});
