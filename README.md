<div align="center">

# Still Out There — Oppy File

**An Arabic-first (RTL) interactive scrollytelling web application exploring Mars through NASA's Opportunity and InSight missions.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![esbuild](https://img.shields.io/badge/esbuild-FFCF00?style=for-the-badge&logo=esbuild&logoColor=black)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

<details>
<summary><strong>Table of Contents</strong></summary>

- [Project Overview](#project-overview)
- [Problem Statement & Objectives](#problem-statement--objectives)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Application Lifecycle & Workflow](#application-lifecycle--workflow)
- [Core Technical Implementation](#core-technical-implementation)
- [My Role & Contributions](#my-role--contributions)
- [Project Structure](#project-structure)
- [Installation & Local Setup](#installation--local-setup)
- [Configuration & Deployment](#configuration--deployment)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [Sources, Credits & License](#sources-credits--license)
- [Limitations & Future Improvements](#limitations--future-improvements)
- [Author & Contact](#author--contact)

</details>

---

## Project Overview

**Still Out There — ملف Oppy** is a production-grade, zero-framework Arabic/RTL interactive scrollytelling experience built around verified NASA/JPL-Caltech mission data. Learners investigate two Mars science cases across **21 interactive scenes**:

1. **Case 07 — Opportunity (`Oppy`)**: Examining Mars's hematite spherules ("blueberries"), distinguishing scientific observation from interpretation, inspecting Pancam and Mössbauer instruments, comparing *Berry Bowl* hematite readings, and experiencing the June 2018 global dust storm.
2. **Case 08 — `InSight`**: Exploring Mars's interior through SEIS, RISE, and HP³, analyzing 1,319 recorded marsquakes, ordering the Crust → Mantle → Core layers, and completing the *Junior Mars Investigator* quiz.

---

## Problem Statement & Objectives

High-quality Arabic interactive science storytelling on the web is rare, and media-heavy static experiences frequently suffer from multi-megabyte downloads, inaccessible image-only text, broken mobile viewports, and unsafe caching configurations.

**Engineering Objectives:**
- Deliver an engaging, accessible Arabic/RTL scrollytelling experience with zero external framework overhead.
- Achieve fast load times on both desktop and mobile networks through responsive AVIF/WebP delivery, self-hosted variable fonts, and network-aware preloading.
- Engineer production-grade deployment hygiene: content-hashed immutable assets, strict CSP (`script-src 'self'`), offline Service Worker support, and automated end-to-end verification in CI.

---

## Key Features

- **21 Deep-Linkable Interactive Scenes (`#scene-0` … `#scene-20`)**: Hash routing with browser history sync, keyboard arrows, touch swipe, animated dust particles, and rover-track transitions.
- **Procedural Web Audio Synthesizer**: Real-time Mars wind, ambient soundscapes, and mission-themed UI effects generated entirely via the Web Audio API (0 KB audio downloads) with persistent mute (`M` key or button).
- **Accessibility & Responsive UX**: Full RTL layout, enriched Arabic `alt` descriptions for every scene, ARIA dialogs & focus management, `prefers-reduced-motion` support, `100dvh` 16:9 stage scaling, mobile portrait orientation prompt, overlap-safe 44×44 CSS px touch targets, one-time dismissible controls hint, and *"Continue where you left off"* (`localStorage`).
- **Performance & Offline PWA**: Responsive `1280w` / `1600w` AVIF & WebP scene images (all `< 250 KB`, up to **57.5%** transfer savings on mobile), `Save-Data`/2G/3G preload throttling, image retry with Arabic error recovery, self-hosted Cairo variable `woff2` fonts, and a versioned Service Worker (`sw.js`) with offline shell fallback.
- **SEO, Ownership & Security**: Crawl-friendly Arabic summary, Schema.org JSON-LD (`WebSite` + `CreativeWork`), `robots.txt`, `sitemap.xml`, branded `404.html`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only` (`script-src 'self'`).

---

## Application Screenshots

*All screenshots below were captured directly from the running production build (`dist/`) in headless Chrome.*

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/cover-desktop.png" width="100%" alt="Cover scene desktop" />
      <br />
      <strong>Interactive Book Cover — Desktop (1280×720)</strong>
      <br />
      <sub>Cover scene (#scene-11) with Continue bar, keyboard hint, sound/fullscreen controls, and CTA.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/oppy-investigation.png" width="100%" alt="Oppy Berry Bowl comparison" />
      <br />
      <strong>Case 07: Oppy — Berry Bowl Comparison (#scene-5)</strong>
      <br />
      <sub>Interactive scientific comparison with self-hosted Cairo RTL typography and accessible hotspots.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/insight-story.png" width="100%" alt="InSight Mars interior layers" />
      <br />
      <strong>Case 08: InSight — Mars Interior Layers (#scene-18)</strong>
      <br />
      <sub>Interactive Mars cross-section puzzle ordering Crust, Mantle, and Core layers.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/sources-footer.png" width="100%" alt="NASA sources and credits footer" />
      <br />
      <strong>Official NASA Sources &amp; Credits Bar (#scene-10)</strong>
      <br />
      <sub>Direct links to five official NASA/JPL-Caltech sources and non-overlapping credits bar.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/mobile-landscape.png" width="50%" alt="Mobile landscape cover" />
      <br />
      <strong>Responsive Mobile Landscape (844×390)</strong>
      <br />
      <sub>16:9 stage scaled via 100dvh with ≥ 16 px clearance and overlap-safe 44×44 touch targets.</sub>
    </td>
  </tr>
</table>

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Semantic HTML5, CSS3 (`100dvh`, `container-type: inline-size`), Vanilla ES Modules, Canvas 2D, Web Audio API |
| **Typography & Media** | Self-hosted Cairo Variable Font (`woff2`, Arabic + Latin, SIL OFL 1.1), Responsive AVIF & WebP (`sharp`) |
| **Build & Bundling** | Node.js, `esbuild`, SHA-256 content hashing, automated versioned Service Worker generation |
| **Testing & CI/CD** | Playwright (`playwright-core`), Lighthouse CI, GitHub Actions |
| **Hosting & Observability** | Vercel Static Hosting (`vercel.json`), Cookie-free Vercel Web Analytics (`/_vercel/insights/script.js`) |

---

## System Architecture

Still Out There pairs a deterministic Node.js asset-optimization and `esbuild` content-hashing build pipeline with a zero-framework Arabic/RTL browser runtime served from Vercel Edge with tiered caching and offline Service Worker support.

```mermaid
flowchart TB
    subgraph Build["Build &amp; Asset Pipeline (Node.js)"]
        SRC_IMG["source-assets/<br/>Untouched 1600x900 Originals"] -->|sharp| OPT_IMG["assets/<br/>1280w/1600w AVIF &amp; WebP + Cairo woff2"]
        SRC_CODE["src/<br/>app.js · scenes.js · styles.css"] -->|esbuild + SHA-256| DIST["dist/<br/>Hashed Bundles + __ASSET_MAP__ + Versioned sw.js"]
        OPT_IMG -->|SHA-256 Hash| DIST
    end

    subgraph Edge["Static Hosting &amp; Security (vercel.json)"]
        VERCEL["Vercel Static Edge<br/>Immutable Asset Cache · CSP-RO · Permissions-Policy"]
    end

    subgraph Runtime["Zero-Framework Browser Runtime (RTL PWA)"]
        ROUTER["Hash Router (#scene-0 .. #scene-20)<br/>Keyboard, Swipe &amp; localStorage Resume"]
        STAGE["16:9 100dvh Stage &amp; Canvas 2D Dust<br/>Overlap-Safe 44x44 Touch Targets"]
        AUDIO["Procedural Web Audio Synthesizer<br/>0 KB Mars Wind &amp; UI Effects"]
        SW["Versioned Service Worker (sw.js)<br/>9-File Minimal Offline Shell"]
    end

    DIST --> VERCEL
    VERCEL --> ROUTER
    VERCEL --> SW
    ROUTER --> STAGE
    ROUTER --> AUDIO
```

For the complete technical architecture and implementation details, see [Architecture Documentation](docs/ARCHITECTURE.md).

---

## Application Lifecycle & Workflow

At build time, `scripts/build.mjs` hashes assets and injects `__ASSET_MAP__`; at runtime, the browser registers the Service Worker, resolves the target scene from URL hash or `localStorage`, preloads network-aware AVIF/WebP images, computes overlap-safe touch targets, and drives interactive Mars investigations.

```mermaid
flowchart LR
    Build(["npm run build<br/>esbuild + SHA-256 + sw.js"]) --> Deploy["Serve dist/ via Vercel<br/>(Tiered Cache &amp; CSP-RO)"]
    Deploy --> Load["Browser Loads Index<br/>&amp; Registers Versioned sw.js"]
    Load --> Route["Resolve Scene (#scene-N or<br/>oppy_last_scene in localStorage)"]
    Route --> Media["Select 1280w/1600w AVIF/WebP<br/>(Save-Data Aware Preloader + Retry)"]
    Media --> Layout["Scale 16:9 Stage (100dvh)<br/>&amp; Run ensureTouchTargets()"]
    Layout --> Interact["Interactive Hotspots, Quizzes,<br/>Layer Puzzle &amp; Procedural Web Audio"]
    Interact -->|"Next / Swipe / Key"| Route
```

---

## Core Technical Implementation

<details>
<summary><strong>View Technical Deep Dive (Asset Pipeline, Touch Targets, Caching & Audio)</strong></summary>

- **Content-Hashed Build Pipeline (`scripts/build.mjs`)**: Bundles and minifies `src/styles.css` and `src/app.js` (+ `src/scenes.js`) via `esbuild`, SHA-256 content-hashes all internal runtime assets into `dist/assets/`, injects `__ASSET_MAP__` at build time, keeps external paths (`og.jpg`, favicons, PWA icons, `manifest.webmanifest`) stable, and generates a versioned `dist/sw.js` precaching only the 9-file minimal shell.
- **Responsive AVIF/WebP Savings (`scripts/optimize-images.mjs`)**: All 22 scenes compressed under `250 KB` from untouched `1600×900` originals — Desktop AVIF saves **33.2%** (`4.47 MB → 2.98 MB`), Mobile 1280w WebP saves **46.7%** (`2.38 MB`), and Mobile 1280w AVIF saves **57.5%** (`1.90 MB`).
- **Overlap-Safe 44×44 Touch Targets**: `ensureTouchTargets()` inspects rendered `.hs` bounding boxes and applies invisible `::after` hit-area padding (`--hw`, `--hh`) capped at the midpoint to neighboring hotspots — raising `1440×900` compliance to **100%** (7/7) and expanding **44/54** mobile-landscape targets to `≥ 44×44 px` with **0 overlaps**.
- **Zero-Asset Procedural Audio**: Web Audio oscillators, bandpass/lowpass filters, and procedural noise buffers synthesize Mars wind, seismic rumbles, sonar pings, and UI feedback with zero external audio files.
- **CSP & Production Safety**: `scripts/sync-site-url.mjs` propagates a single `SITE_URL` config into `index.html` (OG/Twitter/canonical/JSON-LD), `robots.txt`, and `sitemap.xml`, and fails loudly (`exit 1`) on `VERCEL_ENV=production` if a placeholder URL remains. CSP is currently in `Report-Only` mode with `script-src 'self'` (no `'unsafe-inline'` scripts).

</details>

---

## My Role & Contributions

As the sole creator, designer, and front-end engineer (**Noura Maher Elamin**), I designed and built this project end-to-end:

- **Interactive Storytelling & Illustration Direction**: Authored the Arabic/RTL educational narrative for both Case 07 (Opportunity) and Case 08 (InSight) grounded in verified NASA/JPL-Caltech sources, with interactive quizzes, a magnifying-glass inspection modal, and a Mars interior layer puzzle.
- **Front-End Engineering & Architecture**: Modularized the codebase into `src/styles.css`, `src/scenes.js`, and `src/app.js`; built the hash router, Canvas 2D dust engine, procedural Web Audio synthesizer, responsive AVIF/WebP loader with retry recovery, and overlap-safe 44×44 touch target algorithm.
- **Performance, PWA & Security Engineering**: Built the repeatable `sharp` image pipeline and `esbuild` content-hashing build script (`scripts/build.mjs`), self-hosted Cairo variable fonts, implemented a versioned offline Service Worker (`sw.js`), and configured tiered caching and `Content-Security-Policy-Report-Only` headers in `vercel.json`.
- **Automated QA & CI/CD**: Built the Playwright end-to-end smoke and 6-viewport responsive test suite (`tests/smoke.spec.mjs`) and configured GitHub Actions + Lighthouse CI.

---

## Project Structure

<details>
<summary><strong>View Complete Project Structure</strong></summary>

```text
├── src/
│   ├── app.js                     # Interactive engine, Web Audio, preloader, UX & SW registration
│   ├── scenes.js                  # Explicit scene data (0..20), 1920x1080 -> 1672x941 coords & alts
│   └── styles.css                 # RTL styles, Cairo @font-face, 100dvh stage & responsive rules
├── scripts/
│   ├── build.mjs                  # esbuild bundler, SHA-256 asset hasher, dist/ builder & SW generator
│   ├── sync-site-url.mjs          # Single-source SITE_URL sync & Vercel production placeholder guard
│   └── optimize-images.mjs        # Repeatable sharp WebP/AVIF responsive image pipeline
├── tests/
│   └── smoke.spec.mjs             # Playwright 21-scene, CSP, 404 & 6-viewport responsive suite
├── docs/
│   ├── ARCHITECTURE.md            # System architecture, coordinate math & caching design
│   └── screenshots/               # Real application screenshots captured from dist/
├── assets/                        # Runtime WebP/AVIF scenes, layers, Cairo woff2 fonts, icons & og.jpg
├── source-assets/                 # Untouched original scene images (excluded from dist/)
├── .github/workflows/ci.yml       # GitHub Actions: build, Playwright tests & Lighthouse CI
├── index.html                     # Semantic HTML shell, Open Graph, JSON-LD & accessible summary
├── 404.html                       # Branded Arabic/RTL 404 page
├── sw.js                          # Service Worker source template
├── manifest.webmanifest           # PWA manifest (any + maskable icons)
├── robots.txt                     # Search crawler directives
├── sitemap.xml                    # Canonical root sitemap
├── site.config.json               # Single source of truth for siteUrl, siteName & author
├── vercel.json                    # Vercel buildCommand, outputDirectory, cache & security headers
├── .lighthouserc.json             # Lighthouse CI score thresholds (Perf 85, A11y/BP/SEO 95)
├── .env.example                   # Environment variable template (SITE_URL)
├── package.json                   # Scripts and devDependencies (esbuild, sharp, playwright-core)
├── LICENSE                        # All Rights Reserved (with NASA & Cairo OFL exclusions)
└── README.md
```

</details>

---

## Installation & Local Setup

<details>
<summary><strong>View Installation & Local Run Instructions</strong></summary>

### Prerequisites
- Node.js `>= 20` and npm

### 1. Install dependencies
```bash
npm ci
```

### 2. Build the application
```bash
# Production build -> dist/ (minified, content-hashed, 0 sourcemaps)
npm run build

# Development build -> dist/ (unminified, includes sourcemaps)
npm run build:dev
```

### 3. Serve locally over HTTP
```bash
npx serve dist
```

### 4. Re-run image optimization (optional)
```bash
npm run optimize:images
```

</details>

---

## Configuration & Deployment

<details>
<summary><strong>View Environment Variables & Vercel Deployment Steps</strong></summary>

### Environment Variables
See [.env.example](.env.example):

| Variable | Required in Production | Purpose |
|---|---|---|
| `SITE_URL` | **Yes** (or set in `site.config.json`) | Canonical production origin (e.g., `https://your-project.vercel.app`). `scripts/sync-site-url.mjs` blocks `VERCEL_ENV=production` builds if a placeholder remains. |

### Deploy on Vercel
1. Push the repository to GitHub and import it in the Vercel Dashboard.
2. Add `SITE_URL` under **Project Settings → Environment Variables (Production)**.
3. Enable **Web Analytics** in the Vercel Dashboard (page views are free on all plans; custom `scene_view` / `client_error` events activate on Pro/Enterprise and degrade safely on Hobby).
4. Vercel automatically runs `npm run build` and deploys `dist/` via [vercel.json](vercel.json).
5. After confirming **0 CSP violations** in DevTools Console on your live Vercel preview across all scenes, rename `Content-Security-Policy-Report-Only` to `Content-Security-Policy` in [vercel.json](vercel.json).

</details>

---

## Testing & Quality Assurance

Run the automated Playwright smoke and responsive test suite against `dist/` (served with exact `vercel.json` headers):

```bash
npm run build
npm test
```

<details>
<summary><strong>View Verified Test Coverage</strong></summary>

- **21/21 scenes (`#scene-0` … `#scene-20`)**: Every scene loads a content-hashed AVIF/WebP image with `naturalWidth > 0`, fetched **once** over the network.
- **Zero Errors & Strict CSP**: `0` console errors, `0` page errors, `0` 404 responses, and `0` CSP violations under `script-src 'self'`.
- **Interactive Flows**: Continue button (`oppy_last_scene`), URL hash priority (`#scene-N`), one-time controls hint (`Esc` dismissal + persistence), `M` key sound toggle, and fullscreen-unavailable degradation (iPhone Safari simulation).
- **6 Responsive Viewports**: `375×667` (portrait overlay), `667×375` & `844×390` (mobile landscape, `≥ 8 px` gap between `#sh` and `.cont-bar`, zero footer overlap), `768×1024` (tablet), `1366×768` (laptop), and `1920×1080` (desktop) — zero horizontal overflow.
- **CI/CD**: `.github/workflows/ci.yml` executes `npm run build`, `npm test`, and Lighthouse CI (`Performance ≥ 85`, `Accessibility ≥ 95`, `Best Practices ≥ 95`, `SEO ≥ 95`).

</details>

---

## Sources, Credits & License

- **NASA / JPL-Caltech Sources**: [Opportunity Mission](https://www.jpl.nasa.gov/missions/mars-exploration-rover-opportunity-mer/) · [Science Instruments](https://science.nasa.gov/mission/mars-exploration-rovers-spirit-and-opportunity/science-instruments/) · [A Bowl of Hematite-Rich Berries](https://science.nasa.gov/photojournal/a-bowl-of-hematite-rich-berries/) · [Discovery Served Up in a Bowl](https://science.nasa.gov/resource/discovery-served-up-in-a-bowl/) · [Opportunity's Last Message](https://science.nasa.gov/resource/opportunitys-last-message/).  
  *Independent educational project — not affiliated with, sponsored by, or endorsed by NASA or JPL-Caltech.*
- **Font**: Cairo Variable Font (Arabic + Latin), licensed under the [SIL Open Font License 1.1](assets/fonts/OFL.txt).
- **License**: **© 2026 Noura Maher Elamin. All rights reserved.** Covers original code, design, copy, and illustrations (see [LICENSE](LICENSE)).

---

## Limitations & Future Improvements

- **CSP Enforcement**: Currently `Content-Security-Policy-Report-Only`; switch to enforcing after final preview verification. `style-src 'unsafe-inline'` remains required for dynamic JS hotspot coordinates and CSS custom properties.
- **Vercel Analytics Custom Events**: Page views work on all Vercel plans; custom `scene_view` and `client_error` events require Vercel Pro/Enterprise (or switching to Plausible).
- **Future Improvements**: Optional English (`en`) i18n scaffold once English copy is approved, and additional Mars rover chapters in the Cosmic Keepers library.

---

## Author & Contact

<div align="center">

<strong>Noura Maher Elamin</strong>
&nbsp; | &nbsp;
<a href="https://www.linkedin.com/in/nouramaherelamin/" style="text-decoration:none;">
<img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" />
</a>
&nbsp;
<a href="https://github.com/nouramaherelamin" style="text-decoration:none;">
<img src="https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub" />
</a>

</div>
