import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  kebab, toCSS, toSCSS, toTailwind, tailwindValue, emitAll,
} from '../src/format.js';

test('kebab normalizes names', () => {
  assert.equal(kebab('My Element'), 'my-element');
  assert.equal(kebab('hero__card'), 'hero-card');
  assert.equal(kebab('  Foo!!Bar  '), 'foo-bar');
});

test('kebab falls back to element on empty', () => {
  assert.equal(kebab(''), 'element');
  assert.equal(kebab('!!!'), 'element');
});

test('toCSS produces a rule block', () => {
  const out = toCSS('background', 'linear-gradient(90deg, #000, #fff)');
  assert.equal(out, '.my-element {\n  background: linear-gradient(90deg, #000, #fff);\n}');
});

test('toCSS custom selector', () => {
  const out = toCSS('border-radius', '12px', '.card');
  assert.match(out, /^\.card \{/);
});

test('toSCSS extracts a variable', () => {
  const out = toSCSS('background', 'red', '.hero');
  assert.match(out, /^\$hero-bg: red;/);
  assert.match(out, /background: \$hero-bg;/);
});

test('toSCSS maps property to sensible suffix', () => {
  assert.match(toSCSS('box-shadow', '0 0 0 #000', '.card'), /\$card-shadow:/);
  assert.match(toSCSS('border-radius', '8px', '.card'), /\$card-radius:/);
  assert.match(toSCSS('clip-path', 'none', '.card'), /\$card-clip:/);
});

test('toSCSS adds class dot when missing', () => {
  const out = toSCSS('background', 'red', 'hero');
  assert.match(out, /\.hero \{/);
});

test('tailwind background utility', () => {
  assert.equal(toTailwind('background', 'linear-gradient(90deg, #000000, #ffffff)'),
    'bg-[linear-gradient(90deg,_#000000,_#ffffff)]');
});

test('tailwind box-shadow utility', () => {
  assert.equal(toTailwind('box-shadow', '0px 4px 8px 0px #000000'),
    'shadow-[0px_4px_8px_0px_#000000]');
});

test('tailwind border-radius utility', () => {
  assert.equal(toTailwind('border-radius', '12px'), 'rounded-[12px]');
});

test('tailwind clip-path uses bracketed property form', () => {
  assert.equal(toTailwind('clip-path', 'polygon(50% 0%, 0% 100%, 100% 100%)'),
    '[clip-path:polygon(50%_0%,_0%_100%,_100%_100%)]');
});

test('tailwind text-shadow uses bracketed property form', () => {
  assert.equal(toTailwind('text-shadow', '2px 2px 4px #000000'),
    '[text-shadow:2px_2px_4px_#000000]');
});

test('tailwindValue replaces spaces with underscores', () => {
  assert.equal(tailwindValue('0px 4px 8px'), '0px_4px_8px');
});

test('tailwindValue escapes existing underscores', () => {
  assert.equal(tailwindValue('a_b c'), 'a\\_b_c');
});

test('tailwind value never contains a raw space', () => {
  const v = toTailwind('background', 'linear-gradient(90deg, #000000 0%, #ffffff 100%)');
  assert.ok(!/ /.test(v), 'no raw spaces allowed in tailwind arbitrary value');
});

test('emitAll returns all three formats', () => {
  const out = emitAll('border-radius', '12px', '.card');
  assert.deepEqual(Object.keys(out).sort(), ['css', 'scss', 'tailwind']);
  assert.match(out.css, /border-radius: 12px/);
  assert.match(out.scss, /\$card-radius/);
  assert.equal(out.tailwind, 'rounded-[12px]');
});
