import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROPERTIES, propertyByRoute, propertyByTab, buildSitemap,
} from '../src/seo.js';

test('there is one property per app tab', () => {
  const tabs = PROPERTIES.map((p) => p.tab).sort();
  assert.deepEqual(tabs, ['box', 'clip', 'gradient', 'radius', 'text']);
});

test('every property has distinct title, h1, route, description', () => {
  const seen = { title: new Set(), route: new Set(), h1: new Set() };
  for (const p of PROPERTIES) {
    for (const k of ['title', 'route', 'h1', 'description', 'lede', 'keywords']) {
      assert.ok(typeof p[k] === 'string' && p[k].length > 0, `${p.tab}.${k} missing`);
    }
    assert.ok(!seen.title.has(p.title), `duplicate title ${p.title}`);
    assert.ok(!seen.route.has(p.route), `duplicate route ${p.route}`);
    assert.ok(!seen.h1.has(p.h1), `duplicate h1 ${p.h1}`);
    seen.title.add(p.title); seen.route.add(p.route); seen.h1.add(p.h1);
  }
});

test('routes are url-safe kebab', () => {
  for (const p of PROPERTIES) {
    assert.match(p.route, /^[a-z-]+$/, p.route);
  }
});

test('propertyByRoute resolves and rejects', () => {
  assert.equal(propertyByRoute('clip-path').tab, 'clip');
  assert.equal(propertyByRoute('box-shadow').tab, 'box');
  assert.equal(propertyByRoute('nope'), null);
  assert.equal(propertyByRoute(undefined), null);
  assert.equal(propertyByRoute(42), null);
});

test('propertyByTab resolves and rejects', () => {
  assert.equal(propertyByTab('gradient').route, 'gradient');
  assert.equal(propertyByTab('text').route, 'text-shadow');
  assert.equal(propertyByTab('missing'), null);
  assert.equal(propertyByTab(null), null);
});

test('buildSitemap lists the index plus every property route', () => {
  const xml = buildSitemap();
  assert.match(xml, /<\?xml/);
  assert.match(xml, /schemas\/sitemap\/0\.9/);
  assert.match(xml, /https:\/\/dukotah\.github\.io\/cssforge\/<\/loc>/);
  for (const p of PROPERTIES) {
    assert.ok(xml.includes(`/cssforge/${p.route}/</loc>`), `${p.route} missing from sitemap`);
  }
  // one <loc> per property + one for the index
  const count = (xml.match(/<loc>/g) || []).length;
  assert.equal(count, PROPERTIES.length + 1);
});

test('buildSitemap normalizes a base without trailing slash', () => {
  const xml = buildSitemap('https://example.com/app');
  assert.ok(xml.includes('https://example.com/app/</loc>'));
  assert.ok(xml.includes('https://example.com/app/gradient/</loc>'));
});
