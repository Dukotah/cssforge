import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shorthand, simpleRadiusCss, fancyRadiusCss } from '../src/radius.js';

test('all equal collapses to one value', () => {
  assert.equal(shorthand([12, 12, 12, 12]), '12px');
});

test('diagonal pairs collapse to two values', () => {
  assert.equal(shorthand([10, 20, 10, 20]), '10px 20px');
});

test('three-value shorthand when tr === bl', () => {
  assert.equal(shorthand([10, 20, 30, 20]), '10px 20px 30px');
});

test('four distinct values stay expanded', () => {
  assert.equal(shorthand([10, 20, 30, 40]), '10px 20px 30px 40px');
});

test('shorthand respects unit', () => {
  assert.equal(shorthand([50, 50, 50, 50], '%'), '50%');
});

test('simpleRadiusCss defaults', () => {
  assert.equal(simpleRadiusCss({}), '12px');
});

test('simpleRadiusCss with percent unit', () => {
  assert.equal(simpleRadiusCss({ tl: 50, tr: 50, br: 50, bl: 50, unit: '%' }), '50%');
});

test('simpleRadiusCss invalid unit falls back to px', () => {
  assert.equal(simpleRadiusCss({ tl: 8, tr: 8, br: 8, bl: 8, unit: 'em' }), '8px');
});

test('simpleRadiusCss clamps negatives to 0', () => {
  assert.equal(simpleRadiusCss({ tl: -5, tr: 0, br: 0, bl: 0 }), '0px');
});

test('simpleRadiusCss mixed corners', () => {
  assert.equal(simpleRadiusCss({ tl: 4, tr: 8, br: 16, bl: 24 }), '4px 8px 16px 24px');
});

test('fancyRadiusCss default blob uses slash syntax', () => {
  const css = fancyRadiusCss({});
  assert.equal(css, '30% 70% 70% 30% / 30% 70% 70% 30%');
});

test('fancyRadiusCss custom horizontal and vertical', () => {
  const css = fancyRadiusCss({
    htl: 60, htr: 40, hbr: 30, hbl: 70,
    vtl: 30, vtr: 70, vbr: 70, vbl: 30,
  });
  assert.equal(css, '60% 40% 30% 70% / 30% 70% 70% 30%');
});

test('fancyRadiusCss clamps to 0..100', () => {
  const css = fancyRadiusCss({ htl: 200, htr: -10, hbr: 50, hbl: 50, vtl: 50, vtr: 50, vbr: 50, vbl: 50 });
  assert.equal(css, '100% 0% 50% 50% / 50% 50% 50% 50%');
});

test('fancyRadiusCss rounds fractional percents', () => {
  const css = fancyRadiusCss({ htl: 33.3333, htr: 66.6666, hbr: 50, hbl: 50, vtl: 50, vtr: 50, vbr: 50, vbl: 50 });
  assert.match(css, /^33\.33% 66\.67% 50% 50% \//);
});
