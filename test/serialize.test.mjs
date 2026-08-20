import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeState, decodeState, sanitizeState, stateFromToken, TABS,
} from '../src/serialize.js';

test('encode/decode round-trips a full state object', () => {
  const state = {
    tab: 'gradient',
    gradient: { type: 'linear', angle: 45, stops: [{ hex: '#000000', pos: 0 }, { hex: '#ffffff', pos: 100 }] },
  };
  const token = encodeState(state);
  assert.equal(typeof token, 'string');
  assert.deepEqual(decodeState(token), state);
});

test('token is URL-safe (no +, /, =, or whitespace)', () => {
  const token = encodeState({ tab: 'box', box: [{ x: 0, y: 8, blur: 24 }] });
  assert.ok(!/[+/=\s]/.test(token), token);
});

test('decodeState returns null on garbage', () => {
  assert.equal(decodeState('not!!!base64@@@'), null);
  assert.equal(decodeState(''), null);
  assert.equal(decodeState(null), null);
  assert.equal(decodeState(undefined), null);
});

test('decodeState strips a leading # from a hash', () => {
  const token = encodeState({ tab: 'clip' });
  assert.deepEqual(decodeState('#' + token), { tab: 'clip' });
});

test('decodeState rejects a valid-base64 non-object (array / primitive)', () => {
  const arrToken = encodeState([1, 2, 3]);
  assert.equal(decodeState(arrToken), null); // arrays are rejected
});

test('sanitizeState forces a valid tab', () => {
  assert.equal(sanitizeState({ tab: 'evil' }).tab, 'gradient');
  assert.equal(sanitizeState({}).tab, 'gradient');
  for (const t of TABS) assert.equal(sanitizeState({ tab: t }).tab, t);
});

test('sanitizeState drops unknown keys and non-object sections', () => {
  const out = sanitizeState({ tab: 'box', box: { a: 1 }, junk: 'x', gradient: 'nope' });
  assert.deepEqual(Object.keys(out).sort(), ['box', 'tab']);
});

test('sanitizeState returns null for non-object input', () => {
  assert.equal(sanitizeState(null), null);
  assert.equal(sanitizeState('x'), null);
});

test('stateFromToken is a full defensive round-trip', () => {
  const token = encodeState({ tab: 'radius', radius: { fancy: false, tl: 10 } });
  const s = stateFromToken(token);
  assert.equal(s.tab, 'radius');
  assert.deepEqual(s.radius, { fancy: false, tl: 10 });
});

test('stateFromToken returns null for a broken token', () => {
  assert.equal(stateFromToken('%%%%'), null);
});

test('encode handles unicode content without corruption', () => {
  const state = { tab: 'text', text: [{ label: 'café — ☕' }] };
  assert.deepEqual(decodeState(encodeState(state)), state);
});

test('a full editor session (all tabs) survives a permalink round-trip', async () => {
  const { clipStateCss } = await import('../src/clippath.js');
  const { gradientCss } = await import('../src/gradient.js');
  const session = {
    tab: 'clip',
    gradient: { type: 'conic', fromAngle: 120, position: 'center',
      stops: [{ hex: '#000000', alpha: 0.6, pos: 0 }, { hex: '#000000', alpha: 0, pos: 100 }] },
    box: [{ x: 0, y: 8, blur: 24, spread: -4, color: { hex: '#000000', alpha: 0.25 } }],
    text: [{ x: 2, y: 2, blur: 4, color: { hex: '#000000', alpha: 0.5 } }],
    radius: { fancy: true, htl: 30, htr: 70, hbr: 70, hbl: 30, vtl: 30, vtr: 70, vbr: 70, vbl: 30 },
    clip: { mode: 'polygon', points: [[50, 0], [0, 100], [100, 100]] },
  };
  const restored = stateFromToken(encodeState(session));
  assert.equal(restored.tab, 'clip');
  // translucent conic gradient reconstructs correctly
  assert.match(gradientCss(restored.gradient), /^conic-gradient\(from 120deg/);
  assert.match(gradientCss(restored.gradient), /rgba\(0, 0, 0, 0\.6\)/);
  // clip mode reconstructs to a valid polygon
  assert.equal(clipStateCss(restored.clip), 'polygon(50% 0%, 0% 100%, 100% 100%)');
});
