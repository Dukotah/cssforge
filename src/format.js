// format.js — pure multi-format code emitters. No DOM access.
//
// Every tab produces a single {property, value} pair (e.g. property "background",
// value "linear-gradient(...)"). These helpers turn that into copy-ready output
// in three flavors the spec promises:
//   - plain CSS:  .my-element { background: <value>; }
//   - SCSS var:   $my-element-bg: <value>;  .my-element { background: $..; }
//   - Tailwind:   bg-[<value-with-underscores>]   (JIT arbitrary value)
//
// Tailwind arbitrary values may not contain spaces, so per the JIT spec spaces
// are replaced with underscores. We map common properties to their Tailwind
// prefix; unknown properties fall back to the bracketed [property:value] form.

const TW_PREFIX = {
  background: 'bg',
  'box-shadow': 'shadow',
  'text-shadow': null, // no first-class util; use [text-shadow:...]
  'border-radius': 'rounded',
  'clip-path': null, // use [clip-path:...]
};

/** Turn a selector-ish name into a safe kebab identifier. */
export function kebab(name) {
  return String(name || 'element')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'element';
}

/** Plain CSS block. */
export function toCSS(property, value, selector = '.my-element') {
  return `${selector} {\n  ${property}: ${value};\n}`;
}

/** SCSS with an extracted variable. */
export function toSCSS(property, value, selector = '.my-element') {
  const base = kebab(selector.replace(/^\./, ''));
  const varName = `$${base}-${scssSuffix(property)}`;
  const sel = selector.startsWith('.') || selector.startsWith('#')
    ? selector : `.${selector}`;
  return `${varName}: ${value};\n\n${sel} {\n  ${property}: ${varName};\n}`;
}

function scssSuffix(property) {
  const map = {
    background: 'bg',
    'box-shadow': 'shadow',
    'text-shadow': 'text-shadow',
    'border-radius': 'radius',
    'clip-path': 'clip',
  };
  return map[property] || kebab(property);
}

/** Tailwind JIT arbitrary value. Spaces -> underscores. */
export function toTailwind(property, value) {
  const safe = tailwindValue(value);
  const prefix = TW_PREFIX[property];
  if (prefix) return `${prefix}-[${safe}]`;
  return `[${property}:${safe}]`;
}

/** Escape a CSS value for use inside a Tailwind arbitrary value.
 * Real spaces become underscores; existing underscores are escaped as \_ . */
export function tailwindValue(value) {
  return String(value)
    .replace(/_/g, '\\_')
    .replace(/\s+/g, '_');
}

/** Emit all three formats at once. */
export function emitAll(property, value, selector = '.my-element') {
  return {
    css: toCSS(property, value, selector),
    scss: toSCSS(property, value, selector),
    tailwind: toTailwind(property, value),
  };
}
