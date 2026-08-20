// escape.js — HTML-attribute escaping for values that reach innerHTML. No DOM.
//
// Every editor builds its controls with innerHTML, interpolating state
// (hex colors, numbers) that can arrive from an untrusted source: a shared
// permalink (#hash), localStorage, or pasted CSS. Without escaping, a crafted
// value like `"><img src=x onerror=alert(1)>` breaks out of a value="..."
// attribute and injects markup — reflected XSS on the victim who opens the
// shared link. Escaping at the sink protects regardless of where the value
// came from.

/** Escape a value for safe interpolation inside a double-quoted HTML attribute. */
export function escAttr(v) {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#39;');
}
