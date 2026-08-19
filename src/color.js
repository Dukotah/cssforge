// color.js — pure color helpers. No DOM access.
//
// CSSForge lets you build colors in the visual UI as {hex, alpha}. When we emit
// CSS we want the shortest correct form: an opaque color stays a #hex, a
// translucent color becomes rgba(). These helpers do that conversion and are
// heavily unit-tested because every generator downstream leans on them.

/** Clamp a number into [min, max]. */
export function clamp(n, min, max) {
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/** Round to `p` decimal places, dropping trailing zeros (2.500 -> 2.5). */
export function round(n, p = 2) {
  const f = 10 ** p;
  return Math.round(n * f) / f;
}

/** Normalize a hex string to 6-digit lowercase with leading '#'.
 * Accepts '#abc', 'abc', '#aabbcc', 'AABBCC'. Returns '#000000' on garbage. */
export function normalizeHex(hex) {
  if (typeof hex !== 'string') return '#000000';
  let h = hex.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(h)) {
    h = h.split('').map((c) => c + c).join('');
  }
  if (/^[0-9a-f]{6}$/.test(h)) return '#' + h;
  return '#000000';
}

/** Parse a normalized hex into {r,g,b} 0-255. */
export function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

/** {r,g,b} (0-255) -> normalized '#rrggbb'. */
export function rgbToHex({ r, g, b }) {
  const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return '#' + to(r) + to(g) + to(b);
}

/** Emit the shortest correct CSS for a {hex, alpha} stop.
 * alpha defaults to 1. alpha === 1 -> '#hex', else 'rgba(r,g,b,a)'. */
export function toCss({ hex, alpha = 1 } = {}) {
  const a = clamp(alpha, 0, 1);
  const nHex = normalizeHex(hex);
  if (a >= 1) return nHex;
  const { r, g, b } = hexToRgb(nHex);
  return `rgba(${r}, ${g}, ${b}, ${round(a, 3)})`;
}

/** Relative luminance per WCAG, 0 (black) .. 1 (white). */
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Pick '#000' or '#fff' for readable text on top of `hex`. */
export function contrastText(hex) {
  return luminance(hex) > 0.5 ? '#000000' : '#ffffff';
}
