import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  boxShadowCss, boxLayerCss, normalizeBoxLayer,
  textShadowCss, textLayerCss, normalizeTextLayer,
} from '../src/shadow.js';

test('single box shadow layer', () => {
  const css = boxLayerCss({ x: 0, y: 4, blur: 8, spread: 0, color: { hex: '#000000', alpha: 0.5 } });
  assert.equal(css, '0px 4px 8px 0px rgba(0, 0, 0, 0.5)');
});

test('inset prefixes the layer', () => {
  const css = boxLayerCss({ x: 0, y: 2, blur: 6, spread: 0, inset: true, color: { hex: '#000000', alpha: 1 } });
  assert.equal(css, 'inset 0px 2px 6px 0px #000000');
});

test('opaque box color emits hex', () => {
  const css = boxLayerCss({ x: 1, y: 1, blur: 0, spread: 0, color: { hex: '#ff0000', alpha: 1 } });
  assert.match(css, /#ff0000$/);
});

test('multiple box layers join with comma', () => {
  const css = boxShadowCss([
    { x: 0, y: 1, blur: 2, spread: 0, color: { hex: '#000000', alpha: 0.1 } },
    { x: 0, y: 8, blur: 16, spread: -2, color: { hex: '#000000', alpha: 0.3 } },
  ]);
  assert.equal(css, '0px 1px 2px 0px rgba(0, 0, 0, 0.1), 0px 8px 16px -2px rgba(0, 0, 0, 0.3)');
});

test('boxShadowCss accepts single object', () => {
  const css = boxShadowCss({ x: 0, y: 0, blur: 0, spread: 0, color: { hex: '#000000', alpha: 1 } });
  assert.equal(css, '0px 0px 0px 0px #000000');
});

test('empty box layer list -> none', () => {
  assert.equal(boxShadowCss([]), 'none');
});

test('negative offsets and spread allowed', () => {
  const css = boxLayerCss({ x: -4, y: -8, blur: 12, spread: -6, color: { hex: '#000000', alpha: 1 } });
  assert.equal(css, '-4px -8px 12px -6px #000000');
});

test('blur cannot be negative', () => {
  const l = normalizeBoxLayer({ blur: -50 });
  assert.equal(l.blur, 0);
});

test('normalizeBoxLayer supplies default color', () => {
  const l = normalizeBoxLayer({});
  assert.equal(l.color.hex, '#000000');
  assert.equal(l.inset, false);
});

test('box layer non-numeric fields coerce to 0', () => {
  const css = boxLayerCss({ x: 'foo', y: null, blur: null, spread: NaN, color: { hex: '#000', alpha: 1 } });
  assert.equal(css, '0px 0px 0px 0px #000000');
});

test('single text shadow layer', () => {
  const css = textLayerCss({ x: 2, y: 2, blur: 4, color: { hex: '#000000', alpha: 0.5 } });
  assert.equal(css, '2px 2px 4px rgba(0, 0, 0, 0.5)');
});

test('text shadow has no spread or inset', () => {
  const css = textLayerCss({ x: 1, y: 1, blur: 0, color: { hex: '#ff00ff', alpha: 1 } });
  assert.equal(css, '1px 1px 0px #ff00ff');
});

test('multiple text layers join', () => {
  const css = textShadowCss([
    { x: 0, y: 0, blur: 8, color: { hex: '#00ffff', alpha: 1 } },
    { x: 0, y: 0, blur: 20, color: { hex: '#00ffff', alpha: 0.8 } },
  ]);
  assert.equal(css, '0px 0px 8px #00ffff, 0px 0px 20px rgba(0, 255, 255, 0.8)');
});

test('empty text layer list -> none', () => {
  assert.equal(textShadowCss([]), 'none');
});

test('normalizeTextLayer clamps blur', () => {
  assert.equal(normalizeTextLayer({ blur: -3 }).blur, 0);
});
