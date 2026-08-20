// seo.js — pure per-property SEO metadata + routing helpers. No DOM access.
//
// CSSForge is a single-page app, but each visual property is its own organic
// query ("box shadow generator css", "clip-path maker", ...). To rank we give
// every property a distinct <title>/<meta description>/H1 plus a stable route.
// The static landing pages under /gradient/ etc. and index.html both read this
// same table, so copy stays in one place and can be unit-tested.

/** Ordered list of properties. `tab` maps to the in-app tab id / state key. */
export const PROPERTIES = [
  {
    tab: 'gradient',
    route: 'gradient',
    title: 'CSS Gradient Generator — linear, radial & conic | CSSForge',
    h1: 'CSS Gradient Generator',
    description:
      'Build linear, radial and conic CSS gradients visually. Add and drag unlimited color stops with per-stop opacity, then copy production-ready CSS, SCSS or Tailwind. No signup.',
    lede:
      'Pick a type, click the bar to drop color stops, and drag them to taste. CSSForge supports translucent (rgba) stops for glass and fade-to-transparent overlays, plus conic from-angle and radial extent controls that most generators hide. Copy the result as CSS, an SCSS variable, or a Tailwind arbitrary value.',
    keywords: 'css gradient generator, linear gradient, radial gradient, conic gradient, tailwind gradient',
  },
  {
    tab: 'box',
    route: 'box-shadow',
    title: 'CSS Box Shadow Generator — layered, realistic shadows | CSSForge',
    h1: 'CSS Box Shadow Generator',
    description:
      'Generate multi-layer CSS box-shadows with X/Y offset, blur, spread, color, opacity and inset. Browse a gallery of ready-to-copy shadows or paste your own to edit. No signup.',
    lede:
      'Stack multiple shadow layers the way real, believable depth needs — offset, blur, spread, opacity and inset per layer. Start from the inspiration gallery, tweak the sliders, or paste an existing box-shadow to round-trip it back into the editor.',
    keywords: 'box shadow generator css, css box shadow, layered shadow, neumorphism, tailwind shadow',
  },
  {
    tab: 'text',
    route: 'text-shadow',
    title: 'CSS Text Shadow Generator — neon, retro & subtle | CSSForge',
    h1: 'CSS Text Shadow Generator',
    description:
      'Create CSS text-shadow effects with multiple layers — neon glow, retro offset, subtle depth. Tweak offset, blur, color and opacity, then copy CSS, SCSS or Tailwind. No signup.',
    lede:
      'Layer text-shadows for neon glows, retro double-offsets, or a subtle lift. Every layer has its own offset, blur, color and opacity, and you can paste an existing text-shadow to keep editing it.',
    keywords: 'css text shadow generator, text-shadow, neon text css, retro text effect',
  },
  {
    tab: 'radius',
    route: 'border-radius',
    title: 'CSS Border Radius Generator — corners & organic blobs | CSSForge',
    h1: 'CSS Border Radius Generator',
    description:
      'Round each corner independently or flip on fancy organic-blob mode for the border-radius "/" syntax. Live preview and one-click CSS, SCSS or Tailwind export. No signup.',
    lede:
      'Set each corner independently, or turn on fancy (organic blob) mode for the two-value "horizontal / vertical" border-radius syntax that makes soft, asymmetric shapes. CSSForge collapses your values to the shortest valid shorthand automatically.',
    keywords: 'css border radius generator, fancy border radius, blob shape css, rounded corners',
  },
  {
    tab: 'clip',
    route: 'clip-path',
    title: 'CSS Clip-Path Maker — drag polygon vertices | CSSForge',
    h1: 'CSS Clip-Path Maker',
    description:
      'Interactive clip-path editor: drag polygon vertices, add or remove points, and switch to circle, ellipse or inset modes. Percentage output scales to any element. No signup.',
    lede:
      'Drag the vertices directly on the preview to shape a polygon, click an edge to add a point, or select a handle and delete it. Switch to circle, ellipse or inset (rounded-rect) modes for the CSS primitives. Every value is a percentage, so the clip-path scales to any element size.',
    keywords: 'clip-path maker, css clip path generator, polygon clip path, image mask css',
  },
];

/** route (string) -> property record, or null. */
export function propertyByRoute(route) {
  if (typeof route !== 'string') return null;
  return PROPERTIES.find((p) => p.route === route) || null;
}

/** tab id (string) -> property record, or null. */
export function propertyByTab(tab) {
  if (typeof tab !== 'string') return null;
  return PROPERTIES.find((p) => p.tab === tab) || null;
}

const SITEMAP_NS = 'http://www.sitemaps.org/schemas/sitemap/0.9';

/** Build a <urlset> sitemap.xml for the app + every per-property landing page. */
export function buildSitemap(base = 'https://dukotah.github.io/cssforge/') {
  const root = base.endsWith('/') ? base : base + '/';
  const urls = [root, ...PROPERTIES.map((p) => `${root}${p.route}/`)];
  const body = urls
    .map((u) => `  <url>\n    <loc>${u}</loc>\n    <changefreq>monthly</changefreq>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${SITEMAP_NS}">\n${body}\n</urlset>\n`;
}
