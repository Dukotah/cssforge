import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADIENT_PRESETS, BOX_SHADOW_PRESETS, TEXT_SHADOW_PRESETS, CLIP_PRESETS,
} from '../data/examples.js';
import { gradientCss } from '../src/gradient.js';
import { boxShadowCss, textShadowCss } from '../src/shadow.js';
import { presetCss, PRESETS } from '../src/clippath.js';

test('every gradient preset produces valid css', () => {
  for (const p of GRADIENT_PRESETS) {
    const css = gradientCss(p);
    assert.match(css, /gradient\(/, p.name);
  }
});

test('gradient presets each have a name and stops', () => {
  for (const p of GRADIENT_PRESETS) {
    assert.ok(p.name);
    assert.ok(Array.isArray(p.stops) && p.stops.length >= 2, p.name);
  }
});

test('every box shadow preset renders', () => {
  for (const p of BOX_SHADOW_PRESETS) {
    const css = boxShadowCss(p.layers);
    assert.match(css, /px/, p.name);
  }
});

test('inset preset actually emits inset', () => {
  const preset = BOX_SHADOW_PRESETS.find((p) => p.name === 'Inset well');
  assert.match(boxShadowCss(preset.layers), /inset/);
});

test('every text shadow preset renders', () => {
  for (const p of TEXT_SHADOW_PRESETS) {
    const css = textShadowCss(p.layers);
    assert.match(css, /px/, p.name);
  }
});

test('all clip presets exist in PRESETS map', () => {
  for (const name of CLIP_PRESETS) {
    assert.ok(PRESETS[name], `${name} missing from PRESETS`);
    assert.match(presetCss(name), /^polygon\(/);
  }
});
