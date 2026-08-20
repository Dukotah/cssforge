# CSSForge

**Generate gradients, box shadows, text shadows, border-radius and clip-path visually — tweak sliders and copy production-ready CSS, SCSS, or Tailwind instantly. No signup.**

**[▶ Live demo](https://dukotah.github.io/cssforge/)**

Most "CSS gradient generator" / "box shadow generator" sites cover exactly one property, wrap it in ads, and force you to bounce between five bookmarks to style a single component. CSSForge is the consolidated, zero-signup hub: five visual CSS tools with one consistent modern UI and multi-format export.

## Features

- **Gradient generator** — linear, radial, and conic gradients with unlimited color stops, per-stop opacity and position, and angle/shape controls. Live preview.
- **Box shadow** — stack multiple shadow layers with X/Y offset, blur, spread, color, opacity, and inset. Renders live on a sample card.
- **Text shadow** — same multi-layer workflow tuned for text (neon, retro, and subtle presets included).
- **Border radius** — control each corner independently, or flip on **Fancy (organic blob) mode** for the `border-radius: … / …` two-value blob syntax.
- **Clip-path** — an interactive editor: drag polygon vertices right on the preview, click an edge to add a point, select a handle and delete it, or switch to circle / ellipse / inset (rounded-rect) modes. Preset polygons (triangle, hexagon, star, arrow, speech bubble, and more) are starting points. All output is percentage-based so it scales to any element.
- **Copy as CSS, SCSS, or Tailwind** — one click. Tailwind output is a valid JIT arbitrary value (spaces are safely encoded).
- **Shareable permalinks** — every tweak is encoded into the URL hash and mirrored to `localStorage`, so your result survives a refresh and a link reproduces it exactly. Hit **Copy link** to share.
- **Paste your CSS to edit** — round-trip an existing gradient, box/text-shadow, border-radius or clip-path back into the editor.
- **Inspiration gallery + Random** — browse ready-to-copy box shadows, or roll a fresh good-looking gradient with one click.
- **Dark / light theme** toggle, remembered across visits.
- **100% client-side.** No accounts, no tracking, no network calls. Works offline.
- **Per-property landing pages** (`/gradient/`, `/box-shadow/`, `/text-shadow/`, `/border-radius/`, `/clip-path/`) plus a `sitemap.xml`, each deep-linking into the matching tab with its own title and copy.

## How it works

All the generation logic lives in dependency-free ES modules under [`src/`](src/) — each is pure (no `document`/`window`) so it runs identically in the browser and under Node for tests:

- `color.js` — hex/rgba normalization, alpha handling, WCAG luminance & contrast helpers.
- `gradient.js` — linear/radial/conic gradient string builder with even stop distribution.
- `shadow.js` — box-shadow and text-shadow layer emitters.
- `radius.js` — shortest-form border-radius shorthand + fancy-blob two-value syntax.
- `clippath.js` — polygon presets, custom point polygons, circle/ellipse/inset primitives, and a `clipStateCss` dispatcher that resolves the editor's full state to a value.
- `format.js` — turns any `{property, value}` into copy-ready CSS, an SCSS variable block, or a Tailwind arbitrary-value class.
- `parse.js` — best-effort "paste your CSS to edit" parsers for every property; returns editor state or `null`, never throws on garbage.
- `serialize.js` — URL-safe base64 encode/decode of the whole session for permalinks + `localStorage` restore.
- `seo.js` — per-property title/description/H1/copy table, route lookups, and `sitemap.xml` generation.

[`index.html`](index.html) is the only file that touches the DOM; it imports those modules via `<script type="module">`. No build step, no CDN, no framework.

## Run tests locally

```bash
node --test
```

180 tests cover color conversion, gradient/shadow/radius/clip-path string output, the clip-state dispatcher, shorthand collapsing, Tailwind space-encoding, paste-to-edit parsers, permalink round-trips, per-property SEO metadata + sitemap, HTML-attribute escaping of untrusted permalink values, preset validity, and an adversarial/injection/boundary suite.

## Changelog

### 1.1.0 — the interactive + shareable release

The v1 engine was already solid; v1.1 wires the parts of it the UI never exposed and adds the distribution primitives that were missing.

- **Interactive clip-path editor.** Drag polygon vertices on the preview, click an edge to add a point, delete a selected handle, and switch between polygon / circle / ellipse / inset modes with live sliders. Previously the tab only offered static preset chips.
- **Shareable permalinks + session restore.** State is encoded into `location.hash` and mirrored to `localStorage`; a refresh (or a shared link) reproduces your exact result. New **Copy link** button.
- **Gradient stop opacity, conic from-angle, radial extent.** Per-stop alpha slider (translucent glass / fade-to-transparent), a `from Xdeg` control for conic, and a radial size/extent select — all now reachable in the UI. Plus a draggable, click-to-add gradient stop bar and a **Random** button.
- **Paste your CSS to edit.** Import an existing gradient / box-shadow / text-shadow / border-radius / clip-path string back into the editor, per property.
- **Per-property SEO landing pages** (`/gradient/`, `/box-shadow/`, `/text-shadow/`, `/border-radius/`, `/clip-path/`) with distinct titles/descriptions and a `sitemap.xml`; the SPA also updates its `<title>`/H1 per active tab.
- **Box-shadow inspiration gallery**, dark/light theme toggle, and a corrected README.

## License

MIT © 2026 Dukotah
