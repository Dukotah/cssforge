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
  { name: 'Mango', type: 'linear', angle: 100,
    stops: [{ hex: '#ffe259', pos: 0 }, { hex: '#ffa751', pos: 100 }] },
  { name: 'Emerald', type: 'linear', angle: 160,
    stops: [{ hex: '#11998e', pos: 0 }, { hex: '#38ef7d', pos: 100 }] },
  { name: 'Cotton candy', type: 'linear', angle: 45,
    stops: [{ hex: '#a1c4fd', pos: 0 }, { hex: '#c2e9fb', pos: 100 }] },
  { name: 'Peach glass', type: 'linear', angle: 135,
    stops: [{ hex: '#ff9a9e', alpha: 0.9, pos: 0 }, { hex: '#fad0c4', alpha: 0.4, pos: 100 }] },
  { name: 'Midnight', type: 'linear', angle: 200,
    stops: [{ hex: '#0f2027', pos: 0 }, { hex: '#203a43', pos: 50 }, { hex: '#2c5364', pos: 100 }] },
  { name: 'Fade to clear', type: 'linear', angle: 180,
    stops: [{ hex: '#000000', alpha: 0.6, pos: 0 }, { hex: '#000000', alpha: 0, pos: 100 }] },
  { name: 'Rainbow wheel', type: 'conic', fromAngle: 0, position: 'center',
    stops: [{ hex: '#ff0000', pos: 0 }, { hex: '#ffff00', pos: 25 }, { hex: '#00ff00', pos: 50 },
            { hex: '#00ffff', pos: 62 }, { hex: '#0000ff', pos: 75 }, { hex: '#ff00ff', pos: 88 },
            { hex: '#ff0000', pos: 100 }] },
];

// Curated palettes the randomizer draws from so "Random" never yields mud.
const RANDOM_PALETTE = [
  ['#ff6a00', '#ee0979'], ['#00c6ff', '#0072ff'], ['#f093fb', '#f5576c'],
  ['#43e97b', '#38f9d7'], ['#fa709a', '#fee140'], ['#4facfe', '#00f2fe'],
  ['#667eea', '#764ba2'], ['#30cfd0', '#330867'], ['#a8edea', '#fed6e3'],
  ['#ff9966', '#ff5e62'], ['#c471f5', '#fa71cd'], ['#f6d365', '#fda085'],
];
const RANDOM_TYPES = ['linear', 'linear', 'linear', 'radial', 'conic'];

/** Produce a fresh, good-looking random gradient config.
 * `rng` defaults to Math.random but is injectable so tests are deterministic. */
export function randomGradient(rng = Math.random) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const [a, b] = pick(RANDOM_PALETTE);
  const type = pick(RANDOM_TYPES);
  const g = { name: 'Random', type,
    stops: [{ hex: a, pos: 0 }, { hex: b, pos: 100 }] };
  if (type === 'linear') g.angle = Math.round(rng() * 360);
  else if (type === 'radial') { g.shape = rng() > 0.5 ? 'circle' : 'ellipse'; g.position = 'center'; }
  else { g.fromAngle = Math.round(rng() * 360); g.position = 'center'; }
  return g;
}

export const BOX_SHADOW_PRESETS = [
  { name: 'Soft card', layers: [{ x: 0, y: 8, blur: 24, spread: -4, color: { hex: '#000000', alpha: 0.25 } }] },
  { name: 'Elevated', layers: [
    { x: 0, y: 1, blur: 2, spread: 0, color: { hex: '#000000', alpha: 0.12 } },
    { x: 0, y: 10, blur: 30, spread: -6, color: { hex: '#000000', alpha: 0.3 } },
  ] },
  { name: 'Inset well', layers: [{ x: 0, y: 2, blur: 6, spread: 0, inset: true, color: { hex: '#000000', alpha: 0.4 } }] },
  { name: 'Glow', layers: [{ x: 0, y: 0, blur: 20, spread: 2, color: { hex: '#8b5cf6', alpha: 0.6 } }] },
  { name: 'Sharp', layers: [{ x: 4, y: 4, blur: 0, spread: 0, color: { hex: '#000000', alpha: 1 } }] },
  { name: 'Layered depth', layers: [
    { x: 0, y: 1, blur: 1, spread: 0, color: { hex: '#000000', alpha: 0.11 } },
    { x: 0, y: 2, blur: 2, spread: 0, color: { hex: '#000000', alpha: 0.11 } },
    { x: 0, y: 4, blur: 4, spread: 0, color: { hex: '#000000', alpha: 0.11 } },
    { x: 0, y: 8, blur: 8, spread: 0, color: { hex: '#000000', alpha: 0.11 } },
    { x: 0, y: 16, blur: 16, spread: 0, color: { hex: '#000000', alpha: 0.11 } },
  ] },
  { name: 'Long shadow', layers: [
    { x: 6, y: 6, blur: 0, spread: 0, color: { hex: '#000000', alpha: 0.2 } },
    { x: 12, y: 12, blur: 0, spread: 0, color: { hex: '#000000', alpha: 0.15 } },
    { x: 18, y: 18, blur: 0, spread: 0, color: { hex: '#000000', alpha: 0.1 } },
  ] },
  { name: 'Neumorphic', layers: [
    { x: 8, y: 8, blur: 16, spread: 0, color: { hex: '#000000', alpha: 0.2 } },
    { x: -8, y: -8, blur: 16, spread: 0, color: { hex: '#ffffff', alpha: 0.7 } },
  ] },
  { name: 'Ring', layers: [{ x: 0, y: 0, blur: 0, spread: 4, color: { hex: '#8b5cf6', alpha: 0.5 } }] },
  { name: 'Floating', layers: [{ x: 0, y: 20, blur: 40, spread: -12, color: { hex: '#0f172a', alpha: 0.45 } }] },
];

// Grid of ready-to-copy box shadows for the browse-and-copy gallery.
export const BOX_SHADOW_GALLERY = BOX_SHADOW_PRESETS;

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
