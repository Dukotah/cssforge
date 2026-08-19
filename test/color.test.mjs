import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp, round, normalizeHex, hexToRgb, rgbToHex, toCss,
  luminance, contrastText,
} from '../src/color.js';

test('clamp bounds values', () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(99, 0, 10), 10);
});

test('clamp returns min on NaN', () => {
  assert.equal(clamp(NaN, 3, 9), 3);
});

test('round trims trailing zeros', () => {
  assert.equal(round(2.5001, 2), 2.5);
  assert.equal(round(2.999, 1), 3);
  assert.equal(round(10, 3), 10);
});

test('normalizeHex expands 3-digit', () => {
  assert.equal(normalizeHex('#abc'), '#aabbcc');
  assert.equal(normalizeHex('abc'), '#aabbcc');
});

test('normalizeHex lowercases and keeps 6-digit', () => {
  assert.equal(normalizeHex('#AABBCC'), '#aabbcc');
  assert.equal(normalizeHex('FF0000'), '#ff0000');
});

test('normalizeHex falls back to black on garbage', () => {
  assert.equal(normalizeHex('nope'), '#000000');
  assert.equal(normalizeHex(''), '#000000');
  assert.equal(normalizeHex(null), '#000000');
  assert.equal(normalizeHex('#12'), '#000000');
});

test('hexToRgb parses channels', () => {
  assert.deepEqual(hexToRgb('#ff8000'), { r: 255, g: 128, b: 0 });
  assert.deepEqual(hexToRgb('#000'), { r: 0, g: 0, b: 0 });
});

test('rgbToHex round-trips', () => {
  assert.equal(rgbToHex({ r: 255, g: 128, b: 0 }), '#ff8000');
  assert.equal(rgbToHex(hexToRgb('#123456')), '#123456');
});

test('rgbToHex clamps out-of-range channels', () => {
  assert.equal(rgbToHex({ r: 300, g: -5, b: 128 }), '#ff0080');
});

test('toCss emits hex for opaque', () => {
  assert.equal(toCss({ hex: '#ff0000', alpha: 1 }), '#ff0000');
  assert.equal(toCss({ hex: '#abc' }), '#aabbcc');
});

test('toCss emits rgba for translucent', () => {
  assert.equal(toCss({ hex: '#ff0000', alpha: 0.5 }), 'rgba(255, 0, 0, 0.5)');
});

test('toCss clamps alpha and rounds', () => {
  assert.equal(toCss({ hex: '#000000', alpha: 1.5 }), '#000000');
  assert.equal(toCss({ hex: '#000000', alpha: 0.12345 }), 'rgba(0, 0, 0, 0.123)');
});

test('toCss handles undefined input', () => {
  assert.equal(toCss(), '#000000');
});

test('luminance white > black', () => {
  assert.ok(luminance('#ffffff') > luminance('#000000'));
  assert.ok(Math.abs(luminance('#ffffff') - 1) < 1e-6);
  assert.ok(Math.abs(luminance('#000000') - 0) < 1e-6);
});

test('contrastText picks readable color', () => {
  assert.equal(contrastText('#ffffff'), '#000000');
  assert.equal(contrastText('#000000'), '#ffffff');
  assert.equal(contrastText('#1e293b'), '#ffffff');
});
