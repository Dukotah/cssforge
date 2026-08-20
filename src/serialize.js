// serialize.js — pure permalink (URL-hash) encode/decode for CSSForge state.
// No DOM access. The whole editor session is one small JSON object:
//   { tab, gradient, box, text, radius, clip }
// We encode it as URL-safe base64 so it survives a location.hash round-trip and
// can be shared on Twitter/Slack. On failure every function fails soft (returns
// null / a fallback) so a mangled hash never throws in the UI.

/** Recognised tab ids. Keeps a bad payload from selecting a nonexistent tab. */
export const TABS = ['gradient', 'box', 'text', 'radius', 'clip'];

/** UTF-8 safe base64 that works in both browser and Node. */
function b64encode(str) {
  if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
  // browser path
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function b64decode(b64) {
  if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Make base64 URL-safe (no +,/,= that need escaping in a hash). */
function urlSafe(b64) {
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function urlUnsafe(s) {
  let b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  return b64;
}

/** Encode a state object -> compact URL-safe token (no leading '#'). */
export function encodeState(state) {
  const json = JSON.stringify(state);
  return urlSafe(b64encode(json));
}

/** Decode a token back into a plain object, or null if it is not valid. */
export function decodeState(token) {
  if (typeof token !== 'string' || !token) return null;
  const clean = token.replace(/^#/, '').trim();
  if (!clean) return null;
  try {
    const json = b64decode(urlUnsafe(clean));
    const obj = JSON.parse(json);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    return obj;
  } catch {
    return null;
  }
}

/** Clamp a decoded object into a safe shape: valid tab, plain sub-objects.
 * Returns { tab, ...sections } with unknown keys dropped. */
export function sanitizeState(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const out = {};
  out.tab = TABS.includes(obj.tab) ? obj.tab : 'gradient';
  for (const key of ['gradient', 'box', 'text', 'radius', 'clip']) {
    const v = obj[key];
    if (v && typeof v === 'object') out[key] = v;
  }
  return out;
}

/** Full round-trip: token -> sanitized state (or null). */
export function stateFromToken(token) {
  return sanitizeState(decodeState(token));
}
