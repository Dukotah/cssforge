# CSSForge

**Generate gradients, box shadows, text shadows, border-radius and clip-path visually — tweak sliders and copy production-ready CSS, SCSS, or Tailwind instantly. No signup.**

**[▶ Live demo](https://dukotah.github.io/cssforge/)**

Most "CSS gradient generator" / "box shadow generator" sites cover exactly one property, wrap it in ads, and force you to bounce between five bookmarks to style a single component. CSSForge is the consolidated, zero-signup hub: five visual CSS tools with one consistent modern UI and multi-format export.

## Features

- **Gradient generator** — linear, radial, and conic gradients with unlimited color stops, per-stop opacity and position, and angle/shape controls. Live preview.
- **Box shadow** — stack multiple shadow layers with X/Y offset, blur, spread, color, opacity, and inset. Renders live on a sample card.
- **Text shadow** — same multi-layer workflow tuned for text (neon, retro, and subtle presets included).
- **Border radius** — control each corner independently, or flip on **Fancy (organic blob) mode** for the `border-radius: … / …` two-value blob syntax.
- **Clip-path** — a library of preset polygon shapes (triangle, hexagon, star, arrow, speech bubble, and more), emitted as percentage-based `clip-path` values that scale to any element.
- **Copy as CSS, SCSS, or Tailwind** — one click. Tailwind output is a valid JIT arbitrary value (spaces are safely encoded).
- **100% client-side.** No accounts, no tracking, no network calls. Works offline.
- **Curated presets** for every tab so you start from something good-looking.

## How it works

All the generation logic lives in dependency-free ES modules under [`src/`](src/) — each is pure (no `document`/`window`) so it runs identically in the browser and under Node for tests:

- `color.js` — hex/rgba normalization, alpha handling, WCAG luminance & contrast helpers.
- `gradient.js` — linear/radial/conic gradient string builder with even stop distribution.
- `shadow.js` — box-shadow and text-shadow layer emitters.
- `radius.js` — shortest-form border-radius shorthand + fancy-blob two-value syntax.
- `clippath.js` — polygon presets, custom point polygons, circle/ellipse/inset primitives.
- `format.js` — turns any `{property, value}` into copy-ready CSS, an SCSS variable block, or a Tailwind arbitrary-value class.

[`index.html`](index.html) is the only file that touches the DOM; it imports those modules via `<script type="module">`. No build step, no CDN, no framework.

## Run tests locally

```bash
node --test
```

97 tests cover color conversion, gradient/shadow/radius/clip-path string output, shorthand collapsing, Tailwind space-encoding, and preset validity.

## License

MIT © 2026 Dukotah
