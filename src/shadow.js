// shadow.js — pure box-shadow & text-shadow generators. No DOM access.
//
// box-shadow supports multiple layers, each: x y blur spread color inset.
// text-shadow layers are: x y blur color (no spread, no inset).
// Multiple layers join with ', '.

import { toCss, clamp, round } from './color.js';

const BOX_DEFAULT = {
  x: 0, y: 8, blur: 24, spread: -4,
  color: { hex: '#000000', alpha: 0.25 },
  inset: false,
};

const TEXT_DEFAULT = {
  x: 2, y: 2, blur: 4,
  color: { hex: '#000000', alpha: 0.5 },
};

/** Normalize one box-shadow layer. */
export function normalizeBoxLayer(input = {}) {
  const l = { ...BOX_DEFAULT, ...input };
  return {
    x: round(Number(l.x) || 0, 2),
    y: round(Number(l.y) || 0, 2),
    blur: clamp(Number(l.blur) || 0, 0, 1000),
    spread: round(Number(l.spread) || 0, 2),
    color: { hex: (l.color && l.color.hex) || '#000000',
             alpha: (l.color && l.color.alpha !== undefined) ? l.color.alpha : 1 },
    inset: !!l.inset,
  };
}

/** One box-shadow layer -> CSS string. */
export function boxLayerCss(input) {
  const l = normalizeBoxLayer(input);
  const parts = [];
  if (l.inset) parts.push('inset');
  parts.push(`${l.x}px`, `${l.y}px`, `${l.blur}px`, `${l.spread}px`, toCss(l.color));
  return parts.join(' ');
}

/** Full `box-shadow` value from an array of layers (or a single layer). */
export function boxShadowCss(layers) {
  const arr = Array.isArray(layers) ? layers : [layers];
  if (!arr.length) return 'none';
  return arr.map(boxLayerCss).join(', ');
}

/** Normalize one text-shadow layer. */
export function normalizeTextLayer(input = {}) {
  const l = { ...TEXT_DEFAULT, ...input };
  return {
    x: round(Number(l.x) || 0, 2),
    y: round(Number(l.y) || 0, 2),
    blur: clamp(Number(l.blur) || 0, 0, 1000),
    color: { hex: (l.color && l.color.hex) || '#000000',
             alpha: (l.color && l.color.alpha !== undefined) ? l.color.alpha : 1 },
  };
}

/** One text-shadow layer -> CSS string. */
export function textLayerCss(input) {
  const l = normalizeTextLayer(input);
  return `${l.x}px ${l.y}px ${l.blur}px ${toCss(l.color)}`;
}

/** Full `text-shadow` value from an array of layers. */
export function textShadowCss(layers) {
  const arr = Array.isArray(layers) ? layers : [layers];
  if (!arr.length) return 'none';
  return arr.map(textLayerCss).join(', ');
}
