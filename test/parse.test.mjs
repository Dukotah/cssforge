import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  stripDeclaration, splitTopLevel, parseColor, parseStop,
  parseGradient, parseBoxShadow, parseTextShadow, parseShadowLayer,
  parseRadius, parseClip,
} from '../src/parse.js';
import { gradientCss } from '../src/gradient.js';
import { boxShadowCss, textShadowCss } from '../src/shadow.js';
import { simpleRadiusCss, fancyRadiusCss } from '../src/radius.js';
import { polygonCss, circleCss, ellipseCss, insetCss } from '../src/clippath.js';

// ---- helpers ----
test('stripDeclaration removes property, semicolon and block', () => {
  assert.equal(stripDeclaration('background: red;'), 'red');
  assert.equal(stripDeclaration('.x { box-shadow: 0 0 1px #000; }'), '0 0 1px #000');
  assert.equal(stripDeclaration('  linear-gradient(90deg, #000, #fff)  '), 'linear-gradient(90deg, #000, #fff)');
});

test('splitTopLevel respects parentheses', () => {
  assert.deepEqual(splitTopLevel('rgba(0, 0, 0, 0.5) 0%, #fff 100%'),
    ['rgba(0, 0, 0, 0.5) 0%', '#fff 100%']);
});

test('parseColor handles hex, short hex, rgb and rgba', () => {
  assert.deepEqual(parseColor('#ff0000'), { hex: '#ff0000', alpha: 1 });
  assert.deepEqual(parseColor('#abc'), { hex: '#aabbcc', alpha: 1 });
  assert.deepEqual(parseColor('rgb(255, 0, 0)'), { hex: '#ff0000', alpha: 1 });
  assert.deepEqual(parseColor('rgba(0, 0, 0, 0.5)'), { hex: '#000000', alpha: 0.5 });
  assert.equal(parseColor('notacolor'), null);
});

// ---- gradient round-trips ----
test('parseGradient round-trips a linear gradient', () => {
  const css = 'linear-gradient(45deg, #ff0000 0%, #0000ff 100%)';
  const state = parseGradient(css);
  assert.equal(state.type, 'linear');
  assert.equal(state.angle, 45);
  assert.equal(gradientCss(state), css);
});

test('parseGradient round-trips a radial gradient with extent + position', () => {
  const css = 'radial-gradient(circle farthest-side at top left, #ffffff 0%, #000000 100%)';
  const state = parseGradient(css);
  assert.equal(state.type, 'radial');
  assert.equal(state.shape, 'circle');
  assert.equal(state.size, 'farthest-side');
  assert.equal(state.position, 'top left');
  assert.equal(gradientCss(state), css);
});

test('parseGradient round-trips a conic gradient', () => {
  const css = 'conic-gradient(from 90deg at center, #ff0000 0%, #0000ff 100%)';
  const state = parseGradient(css);
  assert.equal(state.type, 'conic');
  assert.equal(state.fromAngle, 90);
  assert.equal(gradientCss(state), css);
});

test('parseGradient parses translucent rgba stops', () => {
  const state = parseGradient('linear-gradient(180deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0) 100%)');
  assert.equal(state.stops[0].alpha, 0.6);
  assert.equal(state.stops[1].alpha, 0);
});

test('parseGradient returns null on non-gradient input', () => {
  assert.equal(parseGradient('#ff0000'), null);
  assert.equal(parseGradient('linear-gradient(90deg, #000)'), null); // needs 2+ stops
  assert.equal(parseGradient('garbage'), null);
});

test('parseStop handles a color with no position', () => {
  assert.deepEqual(parseStop('#ff0000'), { hex: '#ff0000', alpha: 1 });
  assert.deepEqual(parseStop('#ff0000 50%'), { hex: '#ff0000', alpha: 1, pos: 50 });
});

// ---- shadow round-trips ----
test('parseBoxShadow round-trips a multi-layer inset shadow', () => {
  const css = 'inset 0px 2px 6px 0px rgba(0, 0, 0, 0.4), 0px 8px 24px -4px rgba(0, 0, 0, 0.25)';
  const layers = parseBoxShadow(css);
  assert.equal(layers.length, 2);
  assert.equal(layers[0].inset, true);
  assert.equal(layers[1].inset, false);
  assert.equal(boxShadowCss(layers), css);
});

test('parseBoxShadow accepts trailing inset keyword', () => {
  const layers = parseBoxShadow('0 2px 6px 0 #000000 inset');
  assert.equal(layers[0].inset, true);
});

test('parseTextShadow ignores spread/inset', () => {
  const layers = parseTextShadow('2px 2px 4px rgba(0, 0, 0, 0.5)');
  assert.equal(layers.length, 1);
  assert.equal(layers[0].spread, undefined);
  assert.equal(textShadowCss(layers), '2px 2px 4px rgba(0, 0, 0, 0.5)');
});

test('parseShadowLayer returns null when offsets are missing', () => {
  assert.equal(parseShadowLayer('#000000', true), null);
});

test('parseBoxShadow returns null on none/garbage', () => {
  assert.equal(parseBoxShadow('none'), null);
  assert.equal(parseBoxShadow(''), null);
});

// ---- radius round-trips ----
test('parseRadius round-trips a simple shorthand', () => {
  const state = parseRadius('12px');
  assert.equal(state.fancy, false);
  assert.deepEqual([state.tl, state.tr, state.br, state.bl], [12, 12, 12, 12]);
  assert.equal(simpleRadiusCss(state), '12px');
});

test('parseRadius expands a 2-value shorthand', () => {
  const state = parseRadius('10px 20px');
  assert.deepEqual([state.tl, state.tr, state.br, state.bl], [10, 20, 10, 20]);
});

test('parseRadius detects percent unit', () => {
  const state = parseRadius('50%');
  assert.equal(state.unit, '%');
});

test('parseRadius round-trips the fancy / two-value blob syntax', () => {
  const css = '30% 70% 70% 30% / 30% 70% 70% 30%';
  const state = parseRadius(css);
  assert.equal(state.fancy, true);
  assert.equal(fancyRadiusCss(state), css);
});

// ---- clip round-trips ----
test('parseClip round-trips a polygon', () => {
  const css = polygonCss([[50, 0], [0, 100], [100, 100]]);
  const state = parseClip(css);
  assert.equal(state.mode, 'polygon');
  assert.equal(polygonCss(state.points), css);
});

test('parseClip round-trips circle/ellipse/inset', () => {
  const c = circleCss({ radius: 40, cx: 30, cy: 60 });
  assert.equal(circleCss(parseClip(c)), c);
  const e = ellipseCss({ rx: 40, ry: 20, cx: 50, cy: 50 });
  assert.equal(ellipseCss(parseClip(e)), e);
  const i = insetCss({ top: 10, right: 20, bottom: 10, left: 20, radius: 8 });
  assert.equal(insetCss(parseClip(i)), i);
});

test('parseClip returns null on non-clip input', () => {
  assert.equal(parseClip('#ff0000'), null);
  assert.equal(parseClip('polygon(0 0)'), null); // <3 points
});

// ---- adversarial: parsers never throw on hostile input ----
test('parsers fail soft on injection-style garbage', () => {
  const junk = 'red;}body{display:none}//<script>';
  assert.equal(parseGradient(junk), null);
  assert.equal(parseBoxShadow(junk), null);
  assert.equal(parseRadius(junk) === null || typeof parseRadius(junk) === 'object', true);
  assert.equal(parseClip(junk), null);
});

test('parseColor clamps out-of-range rgba channels', () => {
  assert.deepEqual(parseColor('rgba(999, -5, 0, 2)'), { hex: '#ff0000', alpha: 1 });
});
