<div align="center">

# Still Out There — Oppy File

**An Arabic-first (RTL) interactive scrollytelling Progressive Web App exploring Mars through NASA's Opportunity and InSight missions.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![esbuild](https://img.shields.io/badge/esbuild-FFCF00?style=for-the-badge&logo=esbuild&logoColor=black)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

**[Live Production Demo](https://still-out-there-mars.vercel.app/)** · **[Architecture](docs/ARCHITECTURE.md)** · **[Testing & QA](docs/TESTING.md)** · **[Structure Audit](docs/PROJECT_STRUCTURE_AUDIT.md)**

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
- [Installation & Usage](#installation--usage)
- [Configuration & Deployment](#configuration--deployment)
- [Testing & Verification](#testing--verification)
- [Results & Evaluation](#results--evaluation)
- [Sources, Credits & License](#sources-credits--license)
- [Limitations & Future Improvements](#limitations--future-improvements)
- [Author & Contact](#author--contact)

</details>

---

## Project Overview

**Still Out There — ملف Oppy** is a production-engineered, zero-framework Arabic/RTL interactive scrollytelling Progressive Web App (PWA) grounded in verified NASA/JPL-Caltech mission data. Learners investigate two Mars science cases across **21 deep-linkable interactive scenes** (`#scene-0` … `#scene-20`):

1. **Case 07 — Opportunity (`Oppy`)**: Examining Mars's hematite-rich spherules ("blueberries") at Eagle Crater, distinguishing scientific observation from interpretation, inspecting Pancam and Mössbauer instruments, comparing *Berry Bowl* hematite readings, and experiencing the June 2018 global dust storm.
2. **Case 08 — `InSight`**: Exploring Mars's interior through the SEIS seismometer, RISE radio science experiment, and HP³ heat-flow probe, analyzing 1,319 recorded marsquakes, ordering the Crust → Mantle → Core layers, and completing the *Junior Mars Investigator* quiz.

---

## Problem Statement & Objectives

Interactive Arabic-first STEM storytelling on the web is scarce, and illustration-heavy static apps frequently suffer from multi-megabyte downloads, inaccessible image-only text, broken mobile viewports, and unsafe caching configurations.

**Engineering Objectives:**
- Deliver a responsive, accessible Arabic/RTL interactive storytelling experience with zero external framework overhead.
- Keep media payloads fast across desktop and mobile networks using automated responsive AVIF/WebP generation (`< 250 KB` per scene), self-hosted Cairo variable fonts, and network-aware preloading.
- Enforce production deployment discipline: SHA-256 content-hashed immutable assets, strict CSP (`script-src 'self'`), a versioned offline Service Worker, and automated 21-scene / 6-viewport Playwright + Lighthouse CI verification.

---

## Key Features

- **21 Deep-Linkable Interactive Scenes (`#scene-0` … `#scene-20`)**: Hash routing synchronized with browser history, keyboard arrows, touch swipe, Canvas 2D Mars dust particles, and rover-track scene transitions.
- **Zero-Download Procedural Web Audio Engine (`src/audio.js`)**: Real-time Mars wind, ambient drones, InSight seismic rumbles, heartbeat/twinkle loops, and mission-specific UI sound effects synthesized purely via the Web Audio API (`0 KB` external audio files) with persistent mute (`M` key or toggle button).
- **Accessibility & Responsive Ergonomics**: Full RTL layout, enriched Arabic `alt` descriptions for every scene, ARIA dialogs & focus restoration, `prefers-reduced-motion` support, `100dvh` 16:9 container-query stage, mobile portrait orientation prompt, overlap-safe 44×44 CSS px touch targets, one-time dismissible controls hint, and *"Continue where you left off"* (`localStorage`).
- **Performance & Offline PWA**: Responsive `1280w` / full-resolution AVIF & WebP scene variants (all `< 250 KB`; up to **75.1%** transfer savings on mobile AVIF), `Save-Data`/2G/3G preload throttling, image retry with Arabic error recovery, self-hosted Cairo variable `woff2` fonts, and a versioned Service Worker (`sw.js`) with offline shell fallback.
- **SEO, Ownership & Security**: Crawl-friendly Arabic summary, Schema.org JSON-LD (`WebSite` + `CreativeWork`), `robots.txt`, `sitemap.xml`, branded `404.html`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only` (`script-src 'self'`).

---

## Application Screenshots

*All screenshots below showcase the upgraded visual design of Still Out There.*

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/cosmic-keepers-homepage-fullscreen.png" width="100%" alt="Cosmic Keepers interactive book cover on desktop" />
      <br />
      <strong>Interactive Book Cover — Desktop (#scene-11)</strong>
      <br />
      <sub>Cover scene with Continue bar, keyboard hint, sound/fullscreen controls, and book CTA.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/oppy-investigation-overview.png" width="100%" alt="Case 07 Oppy investigation overview scene" />
      <br />
      <strong>Case 07: Oppy — Investigation Overview (#scene-0)</strong>
      <br />
      <sub>Opportunity rover mission overview with navigation bar, case title, and investigation CTA.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/oppy-crater-exploration.png" width="100%" alt="Mars crater exploration story library" />
      <br />
      <strong>Mars Crater Exploration Library (#scene-13)</strong>
      <br />
      <sub>Interactive Mars story hub linking Opportunity and InSight missions across Eagle, Endurance, and Victoria craters.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/insight-seismic-investigation.png" width="100%" alt="Case 08 InSight seismic investigation intro" />
      <br />
      <strong>Case 08: InSight — Seismic Investigation (#scene-14)</strong>
      <br />
      <sub>Introduction to NASA's InSight lander and the mystery of marsquakes beneath the Martian surface.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/cosmic-keepers-homepage-landscape.png" width="55%" alt="Responsive mobile landscape layout" />
      <br />
      <strong>Responsive Mobile Landscape View</strong>
      <br />
      <sub>16:9 stage scaled via 100dvh with non-overlapping HUD bars and 44×44 touch targets.</sub>
    </td>
  </tr>
</table>

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Semantic HTML5, CSS3 (`100dvh`, `container-type: inline-size`), Vanilla ES Modules (`app.js`, `audio.js`, `scenes.js`), Canvas 2D, Web Audio API |
| **Typography & Media** | Self-hosted Cairo Variable Font (`woff2`, Arabic + Latin, SIL OFL 1.1), Responsive AVIF & WebP (`sharp`) |
| **Build & Bundling** | Node.js, `esbuild`, SHA-256 content hashing, automated versioned Service Worker generation |
| **Testing & CI/CD** | Playwright (`playwright-core`), Lighthouse CI, GitHub Actions |
| **Hosting & Observability** | Vercel Static Hosting (`vercel.json`), Cookie-free Vercel Web Analytics (`/_vercel/insights/script.js`) |

---

## System Architecture

Still Out There pairs a deterministic Node.js image-optimization and `esbuild` content-hashing pipeline with a modular, zero-framework Arabic/RTL browser runtime served from Vercel Edge with tiered caching and offline Service Worker support.

```mermaid
flowchart TB
    subgraph Build["Build & Asset Pipeline (Node.js)"]
        SRC_IMG["source-assets/<br/>22 Master Originals (1672x941)"] -->|sharp| OPT_IMG["assets/<br/>1280w & Full AVIF/WebP + Cairo woff2"]
        SRC_CODE["src/<br/>app.js · audio.js · scenes.js · styles.css"] -->|esbuild + SHA-256| DIST["dist/<br/>Hashed Bundles + __ASSET_MAP__ + sw.js"]
        OPT_IMG -->|SHA-256 Hash| DIST
    end

    subgraph Edge["Static Hosting & Security (vercel.json)"]
        VERCEL["Vercel Static Edge<br/>Immutable Asset Cache · CSP-RO · Permissions-Policy"]
    end

    subgraph Runtime["Zero-Framework Browser Runtime (RTL PWA)"]
        ROUTER["Hash Router (#scene-0 .. #scene-20)<br/>Keyboard, Swipe & localStorage Resume"]
        STAGE["16:9 100dvh Stage & Canvas 2D Dust<br/>Overlap-Safe 44x44 Touch Targets"]
        AUDIO["Procedural Web Audio Engine (src/audio.js)<br/>0 KB Mars Wind, Seismic Rumble & UI SFX"]
        SW["Versioned Service Worker (sw.js)<br/>9-File Minimal Offline Shell"]
    end

    DIST --> VERCEL
    VERCEL --> ROUTER
    VERCEL --> SW
    ROUTER --> STAGE
    ROUTER --> AUDIO
```

For full architectural details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Application Lifecycle & Workflow

At build time, `scripts/build.mjs` syncs `site.config.json`, content-hashes runtime assets, injects `__ASSET_MAP__`, and emits a versioned Service Worker. At runtime, the browser registers `sw.js`, resolves `#scene-N` or saved progress, probes AVIF support, preloads network-appropriate images, computes overlap-safe touch targets, and runs the interactive story.

```mermaid
flowchart LR
    Build(["npm run build<br/>esbuild + SHA-256 + sw.js"]) --> Deploy["Serve dist/ via Vercel<br/>(Tiered Cache & CSP-RO)"]
    Deploy --> Load["Browser Loads index.html<br/>& Registers Versioned sw.js"]
    Load --> Route["Resolve Scene (#scene-N or<br/>oppy_last_scene in localStorage)"]
    Route --> Media["Select 1280w / Full AVIF or WebP<br/>(Save-Data Aware Preloader + Retry)"]
    Media --> Layout["Scale 16:9 Stage (100dvh)<br/>& Run ensureTouchTargets()"]
    Layout --> Interact["Hotspots, Quizzes, Layer Puzzle<br/>& Procedural Web Audio"]
    Interact -->|"Next / Swipe / Key"| Route
```

---

## Core Technical Implementation

<details>
<summary><strong>View Technical Deep Dive (Modular Engine, Image Pipeline, Touch Targets & Caching)</strong></summary>

- **Modular Zero-Framework Architecture**: Clean separation across `src/scenes.js` (immutable scene data, normalized `1672×941` hotspot coordinates, Arabic accessibility descriptions), `src/audio.js` (procedural Web Audio synthesizer factory), `src/app.js` (router, stage renderer, Canvas 2D dust, preloader, UX controls), and `src/styles.css` (RTL layout and responsive rules).
- **Content-Hashed Build Pipeline (`scripts/build.mjs`)**: Bundles and minifies `src/styles.css` and `src/app.js` (+ `src/audio.js`, `src/scenes.js`) via `esbuild`, SHA-256 content-hashes internal runtime assets into `dist/assets/`, injects `__ASSET_MAP__` at build time, keeps external paths (`og.jpg`, favicons, PWA icons, `manifest.webmanifest`) stable, and compiles a versioned `dist/sw.js` precaching only the 9-file minimal shell.
- **Responsive AVIF/WebP Pipeline (`scripts/optimize-images.mjs`)**: Compresses all 22 scenes under `250 KB` each from `source-assets/` — reducing `9.33 MB` of master originals to `4.85 MB` Desktop WebP (**48.0% saved**), `3.79 MB` Desktop AVIF (**59.3% saved**), `3.16 MB` Mobile 1280w WebP (**66.2% saved**), and `2.32 MB` Mobile 1280w AVIF (**75.1% saved**).
- **Overlap-Safe 44×44 Touch Targets**: `ensureTouchTargets()` inspects rendered `.hs` bounding boxes and applies invisible `::after` hit-area padding (`--hw`, `--hh`) capped at the midpoint to neighboring hotspots so touch targets expand without visual distortion or overlap.
- **Production Safety**: `scripts/sync-site-url.mjs` propagates a single `SITE_URL` / `site.config.json` origin into `index.html`, `robots.txt`, and `sitemap.xml`, and exits non-zero on `VERCEL_ENV=production` if a placeholder domain remains.

</details>

---

## My Role & Contributions

As the sole creator, designer, and front-end engineer (**Noura Maher Elamin**), I built this project end-to-end:

- **Interactive Storytelling & Art Direction**: Authored the Arabic/RTL educational narrative for Case 07 (Opportunity) and Case 08 (InSight) grounded in verified NASA/JPL-Caltech sources, including interactive quizzes, a magnifying-glass inspection dialog, and a Mars interior layer puzzle.
- **Front-End Architecture & Engineering**: Built the modular ES runtime (`src/app.js`, `src/audio.js`, `src/scenes.js`, `src/styles.css`), hash router, Canvas 2D dust engine, procedural Web Audio synthesizer, responsive AVIF/WebP loader with retry recovery, and overlap-safe 44×44 touch target algorithm.
- **Build, Performance, PWA & Security**: Authored the `sharp` responsive image pipeline (`scripts/optimize-images.mjs`), `esbuild` SHA-256 bundler (`scripts/build.mjs`), versioned offline Service Worker (`sw.js`), and tiered cache/security headers (`vercel.json`).
- **Automated Testing & CI/CD**: Built the Playwright end-to-end 21-scene / 6-viewport test suite (`tests/smoke.spec.mjs`) and configured GitHub Actions + Lighthouse CI.

---

## Project Structure

<details>
<summary><strong>View Complete Project Structure</strong></summary>

```text
├── src/
│   ├── app.js                     # Router, stage renderer, Canvas 2D dust, preloader & UX controls
│   ├── audio.js                   # Procedural Web Audio synthesizer (0 KB audio downloads)
│   ├── scenes.js                  # Explicit scene data (0..20), 1672x941 coords & Arabic alts
│   └── styles.css                 # RTL styles, Cairo @font-face, 100dvh stage & responsive rules
├── scripts/
│   ├── build.mjs                  # esbuild bundler, SHA-256 asset hasher, dist/ builder & SW generator
│   ├── sync-site-url.mjs          # Single-source SITE_URL sync & Vercel production placeholder guard
│   └── optimize-images.mjs        # Repeatable sharp WebP/AVIF responsive image pipeline
├── tests/
│   └── smoke.spec.mjs             # Playwright 21-scene, CSP, 404 & 6-viewport responsive suite
├── docs/
│   ├── ARCHITECTURE.md            # System architecture, coordinate math & caching design
│   ├── PROJECT_STRUCTURE_AUDIT.md # Structural audit, asset recovery & reorganization log
│   ├── TESTING.md                 # Testing strategy, commands & verified results
│   ├── LINKEDIN_PROJECT.md        # Copy-ready LinkedIn Projects deliverable
│   ├── REPOSITORY_SETTINGS.md     # GitHub repository configuration guide
│   ├── INTERVIEW_PREPARATION.md   # Technical interview prep & evidence-based Q&A
│   ├── PORTFOLIO_READINESS.md     # Recruiter & interviewer employability assessment
│   └── screenshots/               # Application screenshots
├── assets/                        # Runtime WebP/AVIF scenes, bg thumbnails, layers, Cairo woff2 & icons
├── source-assets/                 # Master original scene images (excluded from dist/)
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
├── .gitattributes                 # Cross-platform LF normalization & binary asset rules
├── .env.example                   # Environment variable template (SITE_URL)
├── package.json                   # Scripts and devDependencies (esbuild, sharp, playwright-core)
├── LICENSE                        # All Rights Reserved (with NASA & Cairo OFL exclusions)
└── README.md
```

</details>

---

## Installation & Usage

### Prerequisites
- Node.js `>= 20` and npm

```bash
# 1. Install dependencies
npm ci

# 2. (Optional) Regenerate responsive AVIF/WebP variants from source-assets/
npm run optimize:images

# 3. Build production bundle -> dist/ (minified, content-hashed, 0 sourcemaps)
npm run build

# 4. Run end-to-end Playwright smoke & 6-viewport responsive tests
npm test

# 5. Serve locally over HTTP
npx serve dist
```

Use `npm run build:dev` for an unminified local build with sourcemaps.

---

## Configuration & Deployment

See [.env.example](.env.example) and [site.config.json](site.config.json):

| Setting | Production Value | Purpose |
|---|---|---|
| `SITE_URL` / `site.config.json` | `https://still-out-there-mars.vercel.app` | Canonical origin synced into `index.html`, `robots.txt`, and `sitemap.xml`. `VERCEL_ENV=production` fails loudly if a placeholder remains. |
| `vercel.json` | `buildCommand: "npm run build"`, `outputDirectory: "dist"` | Automated static build, tiered `Cache-Control`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only`. |

---

## Testing & Verification

Run the automated Playwright smoke and responsive test suite against `dist/` (served with exact `vercel.json` headers):

```bash
npm run build
npm test
```

Full test matrix and CI pipeline details are documented in [docs/TESTING.md](docs/TESTING.md).

---

## Results & Evaluation

Verified against the current production build (`dist/`):

| Metric | Verified Result |
|---|---|
| **Playwright E2E Suite (`npm test`)** | **PASS** — 21/21 scenes loaded, 6/6 viewports passed, 0 console errors, 0 page errors, 0 404s, 0 CSP violations |
| **Production Bundle (`dist/`)** | 170 files (`16.69 MB` total across all 4 image formats/sizes); CSS `21.2 KB`, JS `86.8 KB`, `0` sourcemaps |
| **Responsive Image Savings (22 scenes)** | `9.33 MB` originals → `3.79 MB` Desktop AVIF (**59.3% saved**) / `2.32 MB` Mobile 1280w AVIF (**75.1% saved**); all scenes `< 250 KB` |
| **Audio Payload** | `0 KB` external audio files (100% real-time Web Audio API synthesis) |
| **Offline Shell Precache (`dist/sw.js`)** | 9 minimal shell URLs with content-derived cache versioning (`still-out-there-v-<hash>`) |

---

## Sources, Credits & License

- **NASA / JPL-Caltech Sources**: [Opportunity Mission](https://www.jpl.nasa.gov/missions/mars-exploration-rover-opportunity-mer/) · [Science Instruments](https://science.nasa.gov/mission/mars-exploration-rovers-spirit-and-opportunity/science-instruments/) · [A Bowl of Hematite-Rich Berries](https://science.nasa.gov/photojournal/a-bowl-of-hematite-rich-berries/) · [Discovery Served Up in a Bowl](https://science.nasa.gov/resource/discovery-served-up-in-a-bowl/) · [Opportunity's Last Message](https://science.nasa.gov/resource/opportunitys-last-message/).  
  *Independent educational project — not affiliated with, sponsored by, or endorsed by NASA or JPL-Caltech.*
- **Font**: Cairo Variable Font (Arabic + Latin), licensed under the [SIL Open Font License 1.1](assets/fonts/OFL.txt).
- **License**: **© 2026 Noura Maher Elamin. All rights reserved.** Covers original code, design, copy, and illustrations (see [LICENSE](LICENSE)).

---

## Limitations & Future Improvements

- **Cover Artwork (`scene-12`)**: 21 of 22 scenes (`scene-00`–`scene-11`, `scene-13`–`scene-21`) use the upgraded `1672×941` artwork; `scene-12` retains the clean pre-upgrade cover because only UI-overlaid screenshots exist for it. Replacing `source-assets/scene-12.webp` with a clean UI-free upgraded render and re-running `npm run optimize:images` will complete 22/22 scenes.
- **CSP Enforcement**: Currently deployed as `Content-Security-Policy-Report-Only`; switch to enforcing `Content-Security-Policy` after confirming zero violations in production DevTools. `style-src 'unsafe-inline'` remains required for dynamic JS hotspot coordinates and CSS custom properties.
- **Vercel Analytics Custom Events**: Page views work on all Vercel plans; custom `scene_view` and `client_error` events require Vercel Pro/Enterprise.
- **Future Improvements**: Optional English (`en`) i18n support and additional Mars rover chapters in the Cosmic Keepers library.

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
