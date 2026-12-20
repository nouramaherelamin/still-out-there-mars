# LinkedIn Project Entry — Still Out There (ملف Oppy)

This document provides a copy-ready LinkedIn **Projects** section entry for **Still Out There — ملف Oppy** (`NASA-Cosmic-Keepers`), grounded strictly in verified repository implementation, build outputs, and automated test coverage.

---

## 1. Project Name

**Recommended Title** *(75 / 255 characters)*:

```text
Still Out There — ملف Oppy | Interactive Arabic/RTL Mars Scrollytelling PWA
```

**Alternative Titles**:
1. `Still Out There — Interactive Mars Exploration Web App (Opportunity & InSight)`
2. `Cosmic Keepers: Arabic/RTL Mars Scrollytelling Progressive Web App`

---

## 2. Description

**Copy-ready Description** *(original, recruiter-focused, <= 2,000 characters)*:

```text
Engineered Still Out There (ملف Oppy), a zero-framework, Arabic-first (RTL) interactive scrollytelling Progressive Web App (PWA) translating verified NASA/JPL-Caltech data from the Opportunity (Case 07) and InSight (Case 08) Mars missions into 21 deep-linkable web scenes.

Key Engineering Highlights:
• Modular Zero-Framework Runtime: Architected with semantic HTML5, modern CSS3 (100dvh 16:9 container-query stage, self-hosted Cairo variable woff2 fonts), and Vanilla ES Modules featuring hash routing (#scene-0 to #scene-20), browser history synchronization, Canvas 2D dust animations, and localStorage session resume.
• Procedural Web Audio Engine: Built a real-time Web Audio API synthesizer generating Mars wind, seismic rumbles, and mission UI feedback with 0 KB external audio downloads and persistent mute controls.
• Performance & Offline PWA Pipeline: Automated responsive AVIF/WebP image generation with sharp (all scenes under 250 KB; up to 57.5% transfer savings on mobile), esbuild minification with SHA-256 content-hashed immutable bundles, Save-Data/2G/3G preload throttling, and a versioned offline Service Worker.
• Accessibility & Mobile Ergonomics: Implemented full RTL layouts, enriched Arabic alt text, ARIA dialogs, prefers-reduced-motion support, and an overlap-safe 44×44 px touch-target expansion algorithm across desktop and mobile viewports.
• Security & Automated QA: Configured Vercel tiered caching, Permissions-Policy, and Content-Security-Policy-Report-Only (script-src 'self'), validated by a Playwright end-to-end suite across all 21 scenes and 6 viewports plus GitHub Actions and Lighthouse CI.

Independent educational project; not affiliated with or endorsed by NASA or JPL-Caltech.
```

---

## 3. Character Count

- **Exact Length**: **1,721 / 2,000 characters** *(verified with Python `len()`)*.

---

## 4. Skills — Top 5

Ordered by relevance to the verified codebase:

1. **JavaScript (ES Modules)** — Core interactive engine (`src/app.js`, `src/scenes.js`), hash router, Canvas 2D rendering, procedural Web Audio API synthesis, and Node.js build scripts.
2. **Front-End Web Development** — Semantic HTML5, CSS3 (`100dvh`, `container-type: inline-size`), Arabic/RTL UX, ARIA accessibility, and responsive 6-viewport engineering.
3. **Progressive Web Applications (PWA)** — Versioned Service Worker (`sw.js`) with offline shell precaching, Network-First navigation, Cache-First hashed assets, and `manifest.webmanifest`.
4. **Web Performance Optimization** — `esbuild` bundling/minification, SHA-256 content hashing, `sharp` responsive AVIF/WebP image pipeline, self-hosted variable `woff2` fonts, and network-aware preloading.
5. **Automated Testing (Playwright & CI/CD)** — End-to-end 21-scene and 6-viewport Playwright suite (`tests/smoke.spec.mjs`), CSP verification, GitHub Actions workflow, and Lighthouse CI.

---

## 5. Media Table

| Media | Title | Description | Link / File Path | Status |
|---|---|---|---|---|
| **Link** | GitHub Repository | Full source code, build pipeline, architecture docs, and Playwright test suite | `https://github.com/nouramaherelamin/NASA-Cosmic-Keepers` | Ready to add (note: update if repo is renamed) |
| **Link** | Live Vercel Demo | Production web application URL | *Not yet deployed (`site.config.json` has placeholder)* | Pending Vercel deployment |
| **Image** | Interactive Book Cover (Desktop) | 16:9 Arabic/RTL cover scene (`#scene-11`) with continue bar, keyboard hint, and audio/fullscreen controls | `docs/screenshots/cover-desktop.png` | Ready to upload |
| **Image** | Case 07: Oppy Berry Bowl Comparison | Interactive scientific comparison (`#scene-5`) with Cairo Arabic typography and anchored info card | `docs/screenshots/oppy-investigation.png` | Ready to upload |
| **Image** | Case 08: InSight Mars Interior Puzzle | Interactive cross-section layer ordering puzzle (`#scene-18`) for Crust, Mantle, and Core | `docs/screenshots/insight-story.png` | Ready to upload |
| **Image** | Responsive Mobile Landscape View | Mobile landscape (`844×390`) layout demonstrating `100dvh` scaling and overlap-safe touch targets | `docs/screenshots/mobile-landscape.png` | Ready to upload |
| **Image** | Official NASA Sources & Credits Bar | Direct links to verified NASA/JPL-Caltech mission sources (`#scene-10`) and credits footer | `docs/screenshots/sources-footer.png` | Ready to upload |
| **Video** | Application Walkthrough Demo | Recorded walkthrough of the interactive Mars scrollytelling experience | `Demo.mp4` | Ready to upload (optional) |

---

## 6. Project Dates

- **Start Date**: `November 2026` *(derived from earliest Git commit: `2026-11-14`; confirm if earlier design/storyboarding work should be reflected)*
- **End Date**: `December 2026` *(derived from latest Git commit: `2026-12-13`; confirm whether you want to mark it finished or ongoing)*
- **Currently Ongoing**: `No` *(switch to `Yes` if actively deploying to Vercel or adding new chapters)*

---

## 7. Contributors

- **Leave empty** — Git commit history confirms a single author (`Noura Maher <nouramaher100@gmail.com>`).

---

## 8. Associated With

- **Leave empty** — Independent educational project (explicitly not affiliated with, sponsored by, or endorsed by NASA or JPL-Caltech).

---

## 9. Manual LinkedIn Actions

- **Ready to copy/paste**: Project Name (Section 1), Description (Section 2), and Top 5 Skills (Section 4).
- **Files ready to upload**: Desktop/mobile screenshots from `docs/screenshots/` (`cover-desktop.png`, `oppy-investigation.png`, `insight-story.png`, `mobile-landscape.png`, `sources-footer.png`) and optional `Demo.mp4`.
- **Verified links**: GitHub repository URL (`https://github.com/nouramaherelamin/NASA-Cosmic-Keepers`).
- **Details requiring user confirmation**: Exact Start/End dates (currently derived from Git commit range `2026-11-14` to `2026-12-13`), whether to toggle *Currently Ongoing*, and adding the live Vercel URL once deployed.
- **Optional empty fields**: *Contributors* and *Associated With* (recommended to leave empty).
