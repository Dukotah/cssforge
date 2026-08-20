import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escAttr } from '../src/escape.js';
import { encodeState, stateFromToken } from '../src/serialize.js';

test('escAttr neutralizes an attribute-breakout XSS payload', () => {
  const payload = '"><img src=x onerror=alert(1)>';
  const out = escAttr(payload);
  assert.ok(!out.includes('"'), 'double-quote must be escaped');
  assert.ok(!out.includes('<'), 'less-than must be escaped');
  assert.ok(!out.includes('>'), 'greater-than must be escaped');
  assert.equal(out, '&quot;&gt;&lt;img src=x onerror=alert(1)&gt;');
});

test('escAttr escapes all five sensitive characters', () => {
  assert.equal(escAttr(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
});

test('escAttr escapes & first so entities are not double-broken', () => {
  // If < were escaped before &, &lt; would become &amp;lt;. Ensure order is right.
  assert.equal(escAttr('<'), '&lt;');
  assert.equal(escAttr('&amp;'), '&amp;amp;');
});

test('escAttr coerces non-strings safely', () => {
  assert.equal(escAttr(42), '42');
  assert.equal(escAttr(null), 'null');
  assert.equal(escAttr(undefined), 'undefined');
});

test('a shared permalink carrying a malicious hex is rendered inert once escaped', () => {
  // This is the real attack: sanitizeState keeps inner values verbatim, so the
  // innerHTML sink MUST escape. Document both halves here so a regression in
  // either the serializer OR the sink is caught.
  const evil = {
    tab: 'gradient',
    gradient: { type: 'linear', angle: 90, stops: [
      { hex: '"><script>alert(document.domain)</script>', alpha: 1, pos: 0 },
      { hex: '#000000', alpha: 1, pos: 100 },
    ] },
  };
  const restored = stateFromToken(encodeState(evil));
  const rawHex = restored.gradient.stops[0].hex;
  // The serializer intentionally does not clean it (round-trip fidelity)...
  assert.ok(rawHex.includes('<script>'), 'serializer keeps the value verbatim');
  // ...so the attribute sink is what makes it safe.
  const attrValue = escAttr(rawHex);
  assert.ok(!/[<>"]/.test(attrValue), 'escaped hex has no markup-significant chars');
});
