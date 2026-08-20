// parse.js — pure "paste your CSS to edit" parsers. No DOM access.
//
// Each parser takes a raw CSS string (a value OR a full `prop: value;`
// declaration) and returns editor state, or null when it cannot make sense of
// the input. Everything is best-effort and defensive: no throw on garbage.

import { normalizeHex, clamp } from './color.js';

/** Strip a leading `property:` and a trailing `;`, trim whitespace. */
export function stripDeclaration(css) {
  if (typeof css !== 'string') return '';
  let s = css.trim();
  // pull out of a `.sel { prop: value; }` block if present
  const brace = s.match(/\{([^}]*)\}/);
  if (brace) s = brace[1].trim();
  s = s.replace(/;+\s*$/, '').trim();
  const decl = s.match(/^[a-z-]+\s*:\s*([\s\S]+)$/i);
  if (decl) s = decl[1].trim();
  return s;
}

/** Split a comma list at top level (not inside parentheses). */
export function splitTopLevel(str) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of str) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Parse a color token (#hex, #rgb, rgb(), rgba()) -> {hex, alpha} or null. */
export function parseColor(token) {
  if (typeof token !== 'string') return null;
  const t = token.trim();
  const hexMatch = t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) return { hex: normalizeHex(t), alpha: 1 };
  const rgba = t.match(/^rgba?\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*(?:,\s*(-?[\d.]+)\s*)?\)$/i);
  if (rgba) {
    const r = clamp(Math.round(+rgba[1]), 0, 255);
    const g = clamp(Math.round(+rgba[2]), 0, 255);
    const b = clamp(Math.round(+rgba[3]), 0, 255);
    const a = rgba[4] === undefined ? 1 : clamp(+rgba[4], 0, 1);
    const to = (n) => n.toString(16).padStart(2, '0');
    return { hex: `#${to(r)}${to(g)}${to(b)}`, alpha: a };
  }
  return null;
}

const NUM = /^-?[\d.]+/;

/** Pull a leading number (with optional px/%) off a token; returns [num, rest]. */
function takeNumber(tokens) {
  return tokens.length && NUM.test(tokens[0]) ? [parseFloat(tokens[0]), tokens.slice(1)] : [null, tokens];
}

// ---------------- GRADIENT ----------------

/** Parse a gradient value -> { type, angle?, shape?, size?, position?, fromAngle?, stops }. */
export function parseGradient(css) {
  const val = stripDeclaration(css);
  const m = val.match(/^(linear|radial|conic)-gradient\(([\s\S]*)\)$/i);
  if (!m) return null;
  const type = m[1].toLowerCase();
  const parts = splitTopLevel(m[2]);
  if (!parts.length) return null;

  const state = { type, stops: [] };
  let start = 0;
  const head = parts[0];

  if (type === 'linear') {
    const ang = head.match(/^(-?[\d.]+)deg$/i);
    if (ang) { state.angle = clamp(parseFloat(ang[1]), 0, 360); start = 1; }
    else state.angle = 90;
  } else if (type === 'radial') {
    // e.g. "circle farthest-side at top left" or "ellipse at center"
    if (!/^#|^rgb/i.test(head) && /(circle|ellipse|closest|farthest|\bat\b)/i.test(head)) {
      if (/circle/i.test(head)) state.shape = 'circle';
      else if (/ellipse/i.test(head)) state.shape = 'ellipse';
      const sz = head.match(/(closest-side|closest-corner|farthest-side|farthest-corner)/i);
      state.size = sz ? sz[1].toLowerCase() : '';
      const at = head.match(/\bat\s+(.+)$/i);
      state.position = at ? at[1].trim() : 'center';
      start = 1;
    }
  } else if (type === 'conic') {
    const fromM = head.match(/from\s+(-?[\d.]+)deg/i);
    const atM = head.match(/\bat\s+(.+)$/i);
    if (fromM || atM || /^from|^at/i.test(head)) {
      state.fromAngle = fromM ? clamp(parseFloat(fromM[1]), 0, 360) : 0;
      state.position = atM ? atM[1].trim() : 'center';
      start = 1;
    }
  }

  for (let i = start; i < parts.length; i++) {
    const stop = parseStop(parts[i]);
    if (stop) state.stops.push(stop);
  }
  if (state.stops.length < 2) return null;
  return state;
}

/** Parse one gradient stop "color pos%" -> {hex, alpha, pos?}. */
export function parseStop(token) {
  const t = token.trim();
  // color may itself contain spaces (rgba(...)); split off a trailing %/number
  const posM = t.match(/\s+(-?[\d.]+)%\s*$/);
  let colorPart = t;
  let pos;
  if (posM) { pos = clamp(parseFloat(posM[1]), 0, 100); colorPart = t.slice(0, posM.index).trim(); }
  const color = parseColor(colorPart);
  if (!color) return null;
  return pos === undefined ? { hex: color.hex, alpha: color.alpha }
                           : { hex: color.hex, alpha: color.alpha, pos };
}

// ---------------- BOX / TEXT SHADOW ----------------

/** Parse a box-shadow value -> array of layers, or null. */
export function parseBoxShadow(css) {
  return parseShadow(css, true);
}
/** Parse a text-shadow value -> array of layers (no spread/inset), or null. */
export function parseTextShadow(css) {
  return parseShadow(css, false);
}

function parseShadow(css, isBox) {
  const val = stripDeclaration(css);
  if (!val || /^none$/i.test(val)) return null;
  const layers = [];
  for (const raw of splitTopLevel(val)) {
    const layer = parseShadowLayer(raw, isBox);
    if (layer) layers.push(layer);
  }
  return layers.length ? layers : null;
}

/** One shadow layer. Box: [inset] x y blur spread color. Text: x y blur color. */
export function parseShadowLayer(raw, isBox) {
  let tokens = tokenizeShadow(raw);
  if (!tokens.length) return null;
  let inset = false;
  if (isBox && /^inset$/i.test(tokens[0])) { inset = true; tokens = tokens.slice(1); }
  if (isBox && tokens.length && /^inset$/i.test(tokens[tokens.length - 1])) {
    inset = true; tokens = tokens.slice(0, -1);
  }
  // color can be leading or trailing; pull the first token that parses as color
  let color = null;
  const nums = [];
  for (const tk of tokens) {
    const c = parseColor(tk);
    if (c && !color) { color = c; continue; }
    nums.push(tk);
  }
  const px = (t) => parseFloat(String(t).replace(/px$/i, ''));
  const [x, y, blur, spread] = nums.map(px);
  if (x === undefined || y === undefined || Number.isNaN(x) || Number.isNaN(y)) return null;
  const layer = {
    x: x || 0,
    y: y || 0,
    blur: Number.isNaN(blur) || blur === undefined ? 0 : Math.max(0, blur),
    color: color || { hex: '#000000', alpha: 1 },
  };
  if (isBox) {
    layer.spread = Number.isNaN(spread) || spread === undefined ? 0 : spread;
    layer.inset = inset;
  }
  return layer;
}

/** Split a shadow layer into tokens, keeping rgb()/rgba() intact. */
function tokenizeShadow(raw) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of raw.trim()) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (/\s/.test(ch) && depth === 0) { if (cur) { out.push(cur); cur = ''; } }
    else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

// ---------------- BORDER RADIUS ----------------

/** Parse a border-radius value. Returns { fancy:false, tl,tr,br,bl,unit }
 * for a plain shorthand, or { fancy:true, htl..hbl, vtl..vbl } for the /-syntax. */
export function parseRadius(css) {
  const val = stripDeclaration(css);
  if (!val) return null;
  if (val.includes('/')) {
    const [h, v] = val.split('/').map((s) => s.trim());
    const hv = expandCorners(parseLengths(h));
    const vv = expandCorners(parseLengths(v));
    if (!hv || !vv) return null;
    return {
      fancy: true,
      htl: pct(hv[0]), htr: pct(hv[1]), hbr: pct(hv[2]), hbl: pct(hv[3]),
      vtl: pct(vv[0]), vtr: pct(vv[1]), vbr: pct(vv[2]), vbl: pct(vv[3]),
    };
  }
  const parsed = parseLengths(val);
  const four = expandCorners(parsed);
  if (!four) return null;
  const unit = parsed.length && parsed[0].unit === '%' ? '%' : 'px';
  return { fancy: false, tl: four[0].v, tr: four[1].v, br: four[2].v, bl: four[3].v, unit };
}

function pct(item) { return clamp(item.v, 0, 100); }

/** "12px 12px" -> [{v,unit}, ...] */
function parseLengths(str) {
  return str.split(/\s+/).filter(Boolean).map((tok) => {
    const m = tok.match(/^(-?[\d.]+)(px|%|rem|em)?$/);
    if (!m) return { v: 0, unit: 'px' };
    return { v: parseFloat(m[1]), unit: m[2] === '%' ? '%' : 'px' };
  });
}

/** CSS 1-4 value corner shorthand -> [tl, tr, br, bl]. */
function expandCorners(list) {
  if (!list || !list.length) return null;
  const [a, b, c, d] = list;
  if (list.length === 1) return [a, a, a, a];
  if (list.length === 2) return [a, b, a, b];
  if (list.length === 3) return [a, b, c, b];
  return [a, b, c, d];
}

// ---------------- CLIP PATH ----------------

/** Parse a clip-path value. Returns { mode, ... } for polygon/circle/ellipse/inset. */
export function parseClip(css) {
  const val = stripDeclaration(css);
  if (!val) return null;
  const poly = val.match(/^polygon\(([\s\S]*)\)$/i);
  if (poly) {
    const points = splitTopLevel(poly[1]).map((pair) => {
      const nums = pair.trim().split(/\s+/).map((n) => parseFloat(n));
      return [clamp(nums[0] || 0, 0, 100), clamp(nums[1] || 0, 0, 100)];
    }).filter((p) => p.length === 2 && !Number.isNaN(p[0]) && !Number.isNaN(p[1]));
    if (points.length < 3) return null;
    return { mode: 'polygon', points };
  }
  const circle = val.match(/^circle\(\s*([\d.]+)%?\s*(?:at\s+([\d.]+)%?\s+([\d.]+)%?)?\s*\)$/i);
  if (circle) {
    return { mode: 'circle', radius: clamp(+circle[1], 0, 100),
      cx: circle[2] === undefined ? 50 : clamp(+circle[2], 0, 100),
      cy: circle[3] === undefined ? 50 : clamp(+circle[3], 0, 100) };
  }
  const ell = val.match(/^ellipse\(\s*([\d.]+)%?\s+([\d.]+)%?\s*(?:at\s+([\d.]+)%?\s+([\d.]+)%?)?\s*\)$/i);
  if (ell) {
    return { mode: 'ellipse', rx: clamp(+ell[1], 0, 100), ry: clamp(+ell[2], 0, 100),
      cx: ell[3] === undefined ? 50 : clamp(+ell[3], 0, 100),
      cy: ell[4] === undefined ? 50 : clamp(+ell[4], 0, 100) };
  }
  const inset = val.match(/^inset\(([\s\S]*)\)$/i);
  if (inset) {
    const body = inset[1].trim();
    const roundIdx = body.toLowerCase().indexOf(' round ');
    const insetPart = roundIdx >= 0 ? body.slice(0, roundIdx) : body;
    const radPart = roundIdx >= 0 ? body.slice(roundIdx + 7) : '';
    const nums = insetPart.split(/\s+/).map((t) => clamp(parseFloat(t) || 0, 0, 100));
    const four = expandCorners(nums.map((v) => ({ v, unit: '%' })));
    if (!four) return null;
    const radius = radPart ? clamp(parseFloat(radPart) || 0, 0, 1000) : 0;
    return { mode: 'inset', top: four[0].v, right: four[1].v, bottom: four[2].v, left: four[3].v, radius };
  }
  return null;
}
