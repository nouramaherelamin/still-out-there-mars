# System Architecture — Still Out There — ملف Oppy

This document describes the technical architecture, module boundaries, build pipeline, caching strategy, and runtime behavior of **Still Out There — ملف Oppy**.

---

## 1. High-Level Overview

The application is a zero-framework, static Arabic/RTL interactive scrollytelling Progressive Web App (PWA) built with HTML5, CSS3, Vanilla ES Modules, Canvas 2D, and the Web Audio API, bundled with `esbuild` and deployed to Vercel at `https://still-out-there-mars.vercel.app/`.

```mermaid
flowchart LR
  subgraph Authoring["Source & Tooling (Not Deployed)"]
    SRC_IMG["source-assets/\n(22 master originals)"] -->|scripts/optimize-images.mjs| ASSETS["assets/\n(AVIF/WebP 1280w & full,\nCairo woff2, icons, og.jpg)"]
    CODE["src/\n(app.js, audio.js, scenes.js, styles.css)\nindex.html, 404.html, sw.js"]
    CFG["site.config.json / SITE_URL"] -->|scripts/sync-site-url.mjs| CODE
  end

  subgraph Build["Production Build (scripts/build.mjs + esbuild)"]
    ASSETS --> HASH["SHA-256 Content Hashing\n(runtime assets hashed;\nexternal assets stable)"]
    CODE --> BUNDLE["esbuild Bundle & Minify\n+ __ASSET_MAP__ injection\n+ versioned sw.js"]
    HASH --> DIST["dist/\n(170 public files, 0 sourcemaps)"]
    BUNDLE --> DIST
  end

  subgraph Runtime["Browser Runtime & Vercel Edge"]
    DIST --> EDGE["Vercel Static Edge\n(Tiered Cache-Control +\nCSP-Report-Only + Permissions-Policy)"]
    EDGE --> APP["Client Engine (app.js + audio.js)\nHash Router + Responsive AVIF/WebP\n+ Web Audio + Canvas Dust + SW"]
  end
```

---

## 2. Module Responsibilities

| File | Responsibility |
|---|---|
| `index.html` | Semantic RTL document shell, Open Graph / Twitter Card metadata, canonical link, Schema.org JSON-LD (`WebSite` + `CreativeWork`), accessible Arabic project/source summary (`sr-only`), `<noscript>` fallback, and static UI chrome (`#ld`, `#stage`, `#toast`, `#hint`, `#rt`, nav buttons). |
| `src/styles.css` | Self-hosted Cairo Variable `@font-face` rules (`font-weight: 600 800`, `font-display: swap`), `100dvh` 16:9 stage layout (`container-type: inline-size`), scene animations, `prefers-reduced-motion` overrides, responsive mobile portrait/landscape rules, overlap-safe `.hs.hs-pad::after` hit-area expansion, and `.site-ft` credits bar. |
| `src/scenes.js` | Pure data module exporting `IM`, `BG`, `LY`, `SCENES` (explicit 0..20 scene definitions), `SCENE_DESC` (full Arabic `alt` descriptions), `GO_LABELS`, `SRC_LABELS`, `SOURCE_URLS`, `REG` (subtle animated regions), and InSight layer puzzle constants (`PZO`, `PZL`, `PZS`). |
| `src/audio.js` | Self-contained procedural Web Audio synthesizer factory (`createAudioEngine`). Synthesizes Mars wind, ambient drones, InSight seismic rumbles, heartbeat/twinkle loops, and mission-specific UI SFX (`0 KB` audio downloads), with `localStorage` mute persistence (`oppy_sound`) and tab-visibility pause/resume hooks. |
| `src/app.js` | Runtime controller: hash routing (`#scene-N` + `history` sync), scene transitions (Web Animations API + dust/track SVG), responsive AVIF/WebP + `1280`/full selection, `Save-Data`/2G/3G preload throttling, image retry + Arabic error fallback, `localStorage` session resume (`oppy_last_scene`, `oppy_hint_seen`), overlap-safe 44×44 touch target sizing, HTTPS-only Service Worker registration, and cookie-free Vercel Web Analytics + error reporting. |
| `sw.js` | Service Worker source compiled by `scripts/build.mjs` with a content-derived cache name (`still-out-there-v-<hash>`). Precaches only the minimal 9-file shell, uses Network-First for HTML navigations (offline fallback to `/`), Cache-First for hashed `/assets/*`, and purges obsolete caches on `activate`. |
| `404.html` | Branded Arabic/RTL 404 page using root-relative `/assets/` paths (rewritten to hashed Cairo fonts at build time), independent-project credit note, link back to `/`, and `.site-ft` footer bar. |

---

## 3. Coordinate System & Responsive Stage

- `#stage` maintains a strict `16:9` aspect ratio centered in the viewport via `width: min(100vw, calc(100dvh * 16 / 9))` (with `100vh` fallback) and `container-type: inline-size`.
- All hotspot tuples `[cx, cy, w, h, action, pulse?, sfxKey?]` in `src/scenes.js` are normalized from the `1920×1080` design reference into `1672×941` virtual coordinates:
  - `left = (cx - w/2) / 16.72 %`, `top = (cy - h/2) / 9.41 %`
  - `width = w / 16.72 %`, `height = h / 9.41 %`
- Scenes `14–20` (InSight) were authored in `1600×900` units and scaled into `1672×941` via `K2 = 1672 / 1600`.
- `ensureTouchTargets(scEl)` measures every rendered `.hs` button and, when smaller than `44×44` CSS px, sets `--hw` and `--hh` on `.hs.hs-pad::after` capped at the midpoint to any neighboring `.hs` so touch targets expand without visual change or neighbor overlap.

---

## 4. Responsive Image & Preloading Pipeline

1. **Build-time optimization (`scripts/optimize-images.mjs`)**: Reads master originals (`1672×941` upgraded artwork for 21 scenes; `1600×900` for `scene-12`) from `source-assets/` and outputs four variants per scene into `assets/`: full WebP (capped `< 250 KB`), full AVIF (`q=58`), `1280w` WebP (`q=78`), and `1280w` AVIF (`q=56`). Blurred `128×72` backdrops (`bg-NN.webp`) and transparent `layer-*.webp` files are left untouched by the optimizer.
2. **Runtime selection (`src/app.js`)**:
   - `detectAvif()` probes AVIF decoding via a tiny `data:image/avif` URI (150 ms timeout, defaulting to WebP) **before** the initial scene URL is resolved.
   - `pickSceneSize()` chooses `1280` when `innerWidth * min(dpr, 2) <= 1280` or when `navigator.connection.saveData` / `2g` / `slow-2g` is active; otherwise `full`.
   - `assetUrl()` maps the logical path through the build-injected `__ASSET_MAP__` to its root-relative hashed URL (`/assets/scene-NN.<hash>.avif`).
   - On image load error, both `preloadImg()` and `<img onerror>` retry once (falling back to the hashed `.webp` or `?r=1`), then display an accessible Arabic alert with a retry button.

---

## 5. Caching & Security Tiers (`vercel.json`)

| Route Pattern | `Cache-Control` | Rationale |
|---|---|---|
| `/assets/(.*)\.[0-9a-f]{8}\.(js\|css\|avif\|webp\|woff2)` | `public, max-age=31536000, immutable` | Content-hashed filenames change whenever bytes change. |
| `/assets/(.*)` (unhashed: `og.jpg`, favicons, PWA icons, `OFL.txt`) & `/manifest.webmanifest` | `public, max-age=86400, stale-while-revalidate=3600` | Stable external paths must remain updatable without stale 1-year caches. |
| `/`, `/index.html`, `/sw.js` | `public, max-age=0, must-revalidate` | Always fetch fresh entry HTML and Service Worker updates. |

**Security Headers**: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Content-Security-Policy-Report-Only` with `script-src 'self'` (zero `'unsafe-inline'` scripts).
