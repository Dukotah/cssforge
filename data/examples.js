// examples.js — curated starting presets for each tab. Pure data, no DOM.

export const GRADIENT_PRESETS = [
  { name: 'Sunset', type: 'linear', angle: 90,
    stops: [{ hex: '#ff6a00', pos: 0 }, { hex: '#ee0979', pos: 100 }] },
  { name: 'Ocean', type: 'linear', angle: 135,
    stops: [{ hex: '#2193b0', pos: 0 }, { hex: '#6dd5ed', pos: 100 }] },
  { name: 'Grape', type: 'linear', angle: 120,
    stops: [{ hex: '#8e2de2', pos: 0 }, { hex: '#4a00e0', pos: 100 }] },
  { name: 'Aurora', type: 'conic', fromAngle: 0, position: 'center',
    stops: [{ hex: '#12c2e9', pos: 0 }, { hex: '#c471ed', pos: 50 }, { hex: '#f64f59', pos: 100 }] },
  { name: 'Spotlight', type: 'radial', shape: 'circle', position: 'center',
    stops: [{ hex: '#ffffff', pos: 0 }, { hex: '#1e293b', pos: 100 }] },
];

export const BOX_SHADOW_PRESETS = [
  { name: 'Soft card', layers: [{ x: 0, y: 8, blur: 24, spread: -4, color: { hex: '#000000', alpha: 0.25 } }] },
  { name: 'Elevated', layers: [
    { x: 0, y: 1, blur: 2, spread: 0, color: { hex: '#000000', alpha: 0.12 } },
    { x: 0, y: 10, blur: 30, spread: -6, color: { hex: '#000000', alpha: 0.3 } },
  ] },
  { name: 'Inset well', layers: [{ x: 0, y: 2, blur: 6, spread: 0, inset: true, color: { hex: '#000000', alpha: 0.4 } }] },
  { name: 'Glow', layers: [{ x: 0, y: 0, blur: 20, spread: 2, color: { hex: '#8b5cf6', alpha: 0.6 } }] },
];

export const TEXT_SHADOW_PRESETS = [
  { name: 'Subtle', layers: [{ x: 1, y: 1, blur: 2, color: { hex: '#000000', alpha: 0.5 } }] },
  { name: 'Neon', layers: [
    { x: 0, y: 0, blur: 8, color: { hex: '#0ff', alpha: 1 } },
    { x: 0, y: 0, blur: 20, color: { hex: '#0ff', alpha: 0.8 } },
  ] },
  { name: 'Retro', layers: [
    { x: 2, y: 2, blur: 0, color: { hex: '#ec4899', alpha: 1 } },
    { x: 4, y: 4, blur: 0, color: { hex: '#8b5cf6', alpha: 1 } },
  ] },
];

export const CLIP_PRESETS = [
  'triangle', 'trapezoid', 'parallelogram', 'rhombus', 'pentagon',
  'hexagon', 'chevron', 'star', 'arrow-right', 'message', 'close',
];
