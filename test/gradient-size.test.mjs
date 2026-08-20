import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradientCss, normalizeGradient, RADIAL_SIZES } from '../src/gradient.js';
import { randomGradient, GRADIENT_PRESETS } from '../data/examples.js';

test('radial gradient omits size by default', () => {
  const css = gradientCss({ type: 'radial', stops: [{ hex: '#fff' }, { hex: '#000' }] });
  assert.equal(css, 'radial-gradient(ellipse at center, #ffffff 0%, #000000 100%)');
});

test('radial gradient emits a valid extent keyword', () => {
  const css = gradientCss({ type: 'radial', shape: 'circle', size: 'closest-side',
    stops: [{ hex: '#fff' }, { hex: '#000' }] });
  assert.equal(css, 'radial-gradient(circle closest-side at center, #ffffff 0%, #000000 100%)');
});

test('invalid radial size falls back to omitted', () => {
  const g = normalizeGradient({ type: 'radial', size: 'DROP TABLE' });
  assert.equal(g.size, '');
});

test('RADIAL_SIZES contains the four extent keywords plus default', () => {
  assert.deepEqual(Object.keys(RADIAL_SIZES).sort(),
    ['', 'closest-corner', 'closest-side', 'farthest-corner', 'farthest-side']);
});

test('size is ignored on linear/conic (no crash)', () => {
  const lin = gradientCss({ type: 'linear', size: 'closest-side', stops: [{ hex: '#000' }, { hex: '#fff' }] });
  assert.match(lin, /^linear-gradient\(/);
  assert.ok(!/closest/.test(lin));
});

// ---- randomizer ----
test('randomGradient is deterministic under a seeded rng', () => {
  const seq = [0.05, 0.5, 0.3]; let i = 0;
  const rng = () => seq[i++ % seq.length];
  const g = randomGradient(rng);
  assert.equal(g.type, 'linear');
  assert.equal(g.stops.length, 2);
  assert.match(gradientCss(g), /^linear-gradient\(/);
});

test('randomGradient always yields a renderable 2-stop gradient', () => {
  for (let k = 0; k < 50; k++) {
    const g = randomGradient();
    assert.ok(g.stops.length >= 2);
    assert.match(gradientCss(g), /gradient\(/);
    assert.ok(!/NaN|undefined/.test(gradientCss(g)));
  }
});

test('expanded gradient presets still all render', () => {
  assert.ok(GRADIENT_PRESETS.length >= 10);
  for (const p of GRADIENT_PRESETS) assert.match(gradientCss(p), /gradient\(/, p.name);
});
