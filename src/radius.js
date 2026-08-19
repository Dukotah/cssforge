// radius.js — pure border-radius generator. No DOM access.
//
// Two modes:
//  - "simple": four corner radii in px (tl, tr, br, bl). Collapses to the
//    shortest valid shorthand.
//  - "fancy": the fancy-border-radius / organic-blob style with independent
//    horizontal and vertical radii per corner, emitted with the "/" syntax:
//    `Htl% Htr% Hbr% Hbl% / Vtl% Vtr% Vbr% Vbl%`.

import { clamp, round } from './color.js';

const SIMPLE_DEFAULT = { tl: 12, tr: 12, br: 12, bl: 12, unit: 'px' };

/** Collapse [tl,tr,br,bl] px values into the shortest CSS shorthand. */
export function shorthand(vals, unit = 'px') {
  const [tl, tr, br, bl] = vals.map((v) => round(clamp(Number(v) || 0, 0, 100000), 2));
  const u = (n) => `${n}${unit}`;
  if (tl === tr && tr === br && br === bl) return u(tl);
  if (tl === br && tr === bl) return `${u(tl)} ${u(tr)}`;
  if (tr === bl) return `${u(tl)} ${u(tr)} ${u(br)}`;
  return `${u(tl)} ${u(tr)} ${u(br)} ${u(bl)}`;
}

/** Simple mode -> `border-radius` value. */
export function simpleRadiusCss(input = {}) {
  const r = { ...SIMPLE_DEFAULT, ...input };
  const unit = r.unit === '%' ? '%' : 'px';
  return shorthand([r.tl, r.tr, r.br, r.bl], unit);
}

const FANCY_DEFAULT = {
  // horizontal radii (percent)
  htl: 30, htr: 70, hbr: 70, hbl: 30,
  // vertical radii (percent)
  vtl: 30, vtr: 70, vbr: 70, vbl: 30,
};

/** Fancy (organic blob) mode -> `border-radius` value using the / syntax. */
export function fancyRadiusCss(input = {}) {
  const r = { ...FANCY_DEFAULT, ...input };
  const p = (v) => `${round(clamp(Number(v) || 0, 0, 100), 2)}%`;
  const h = `${p(r.htl)} ${p(r.htr)} ${p(r.hbr)} ${p(r.hbl)}`;
  const v = `${p(r.vtl)} ${p(r.vtr)} ${p(r.vbr)} ${p(r.vbl)}`;
  return `${h} / ${v}`;
}
