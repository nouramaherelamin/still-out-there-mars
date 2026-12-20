# LinkedIn Project Entry — Still Out There (ملف Oppy)

This document provides a copy-ready LinkedIn **Projects** section entry for **Still Out There — ملف Oppy**, grounded strictly in verified repository implementation, production deployment, build outputs, and automated test results.

---

## 1. Project Title

**Recommended Title** *(75 / 255 characters)*:

```text
Still Out There — ملف Oppy | Interactive Arabic/RTL Mars Scrollytelling PWA
```

**Alternative Titles**:
1. `Still Out There — Interactive Mars Exploration PWA (Opportunity & InSight)`
2. `Cosmic Keepers: Arabic/RTL Mars Scrollytelling Progressive Web App`

---

## 2. Professional LinkedIn Description

**Copy-ready Description** *(concise, recruiter-focused, <= 2,000 characters)*:

```text
Built Still Out There (ملف Oppy), a zero-framework, Arabic-first (RTL) interactive scrollytelling Progressive Web App (PWA) translating verified NASA/JPL-Caltech data from the Opportunity (Case 07) and InSight (Case 08) Mars missions into 21 deep-linkable web scenes.

Problem & Solution:
Arabic-first interactive STEM storytelling on the web is rare, and media-heavy static experiences often suffer from bloated downloads, inaccessible image-only layouts, and broken mobile viewports. I engineered a lightweight, offline-capable static web application that delivers fast, responsive interactive storytelling without any frontend framework overhead.

Key Technical Highlights:
• Modular Zero-Framework Architecture: Structured with semantic HTML5, modern CSS3 (100dvh 16:9 container-query stage, self-hosted Cairo variable woff2 fonts), and Vanilla ES Modules (src/app.js, src/audio.js, src/scenes.js) supporting hash routing (#scene-0 to #scene-20), Canvas 2D Mars dust particles, and localStorage session resume.
• Procedural Web Audio Engine: Built a real-time Web Audio API synthesizer (src/audio.js) generating Mars wind, InSight seismic rumbles, and mission UI feedback with 0 KB external audio downloads and persistent mute controls.
• Performance & Offline PWA Pipeline: Automated responsive AVIF/WebP image generation with sharp (all 22 scenes under 250 KB; 59.3% Desktop AVIF and 75.1% Mobile 1280w AVIF transfer savings), esbuild minification with SHA-256 content-hashed immutable bundles, Save-Data/2G/3G preload throttling, and a versioned offline Service Worker.
• Accessibility & Mobile Ergonomics: Implemented full RTL layouts, Arabic alt descriptions for all 21 scenes, ARIA dialogs with focus restoration, prefers-reduced-motion support, and an overlap-safe 44×44 px touch-target expansion algorithm.
• Security & Automated QA: Configured Vercel tiered caching, Permissions-Policy, and Content-Security-Policy-Report-Only (script-src 'self'), validated by a Playwright end-to-end suite across all 21 scenes and 6 viewports plus GitHub Actions and Lighthouse CI.

Independent educational project; not affiliated with or endorsed by NASA or JPL-Caltech.
```

---

## 3. Project URLs

- **GitHub Repository URL**: `https://github.com/nouramaherelamin/still-out-there-mars`
- **Verified Live Production Demo URL**: `https://still-out-there-mars.vercel.app/`

---

## 4. Relevant Skills

Ordered by direct implementation evidence:

1. **JavaScript (ES Modules)** — Modular interactive engine (`src/app.js`, `src/audio.js`, `src/scenes.js`), hash routing, Canvas 2D animation, Web Audio API synthesis, and Node.js build tooling.
2. **Front-End Web Development** — Semantic HTML5, CSS3 (`100dvh`, `container-type: inline-size`), Arabic/RTL UX, ARIA accessibility, and 6-viewport responsive engineering.
3. **Progressive Web Applications (PWA)** — Versioned Service Worker (`sw.js`) with 9-file offline shell precaching, Network-First navigation, Cache-First immutable assets, and `manifest.webmanifest`.
4. **Web Performance Optimization** — `esbuild` bundling/minification, SHA-256 content hashing, `sharp` responsive AVIF/WebP pipeline, self-hosted variable `woff2` fonts, and network-aware preloading.
5. **Automated Testing (Playwright & CI/CD)** — End-to-end 21-scene and 6-viewport Playwright suite (`tests/smoke.spec.mjs`), CSP verification, GitHub Actions, and Lighthouse CI.

---

## 5. Individual & Team Contributions

- **Individual Contribution**: Sole author, designer, and engineer (**Noura Maher Elamin**). Responsible for 100% of the architecture, Arabic/RTL storytelling, frontend ES modules, procedural Web Audio synthesis, `sharp`/`esbuild` build pipeline, Service Worker, Playwright test suite, CI/CD, and Vercel deployment.
- **Team Contributions**: Not applicable (solo project; Git commit history confirms a single author).

---

## 6. Project Dates & Organization

- **Start Date**: `November 2026` *(earliest Git commit: `2026-11-14`)*
- **End Date**: `December 2026` *(latest updates: `2026-12-20`)*
- **Associated Organization**: Leave empty (independent educational project).

---

## 7. Recommended Screenshots & Media

| Media | Title | Description | Exact File Path |
|---|---|---|---|
| **Link** | Live Production Demo | Deployed interactive Mars scrollytelling PWA on Vercel | `https://still-out-there-mars.vercel.app/` |
| **Link** | GitHub Repository | Source code, build pipeline, architecture docs, and Playwright test suite | `https://github.com/nouramaherelamin/still-out-there-mars` |
| **Image** | Interactive Book Cover (Desktop) | 16:9 Arabic/RTL cover scene (`#scene-11`) with continue bar, controls hint, and audio/fullscreen buttons | `docs/screenshots/cosmic-keepers-homepage-fullscreen.png` |
| **Image** | Case 07: Oppy Investigation Overview | Opportunity rover mission overview (`#scene-0`) with Arabic RTL layout and navigation | `docs/screenshots/oppy-investigation-overview.png` |
| **Image** | Mars Crater Exploration Library | Interactive Mars mission hub (`#scene-13`) spanning Eagle, Endurance, and Victoria craters | `docs/screenshots/oppy-crater-exploration.png` |
| **Image** | Case 08: InSight Seismic Investigation | InSight lander mission introduction (`#scene-14`) exploring marsquakes | `docs/screenshots/insight-seismic-investigation.png` |
| **Image** | Responsive Mobile Landscape View | Mobile landscape layout demonstrating `100dvh` 16:9 scaling and non-overlapping touch controls | `docs/screenshots/cosmic-keepers-homepage-landscape.png` |
| **Video** | Walkthrough Demo *(Optional)* | Recorded interactive walkthrough | `Demo.mp4` |

---

## 8. LinkedIn Publishing Checklist

- [ ] Paste **Project Title** (Section 1) and **Description** (Section 2).
- [ ] Add **Project Dates**: November 2026 – December 2026.
- [ ] Leave **Contributors** and **Associated with** empty.
- [ ] Attach the **Live Demo URL** (`https://still-out-there-mars.vercel.app/`) and **GitHub URL** (`https://github.com/nouramaherelamin/still-out-there-mars`).
- [ ] Upload 3–5 screenshots from `docs/screenshots/` (recommended order: `cosmic-keepers-homepage-fullscreen.png`, `oppy-investigation-overview.png`, `oppy-crater-exploration.png`, `insight-seismic-investigation.png`).
- [ ] Link the top 5 **Skills** from Section 4 to the project entry.
