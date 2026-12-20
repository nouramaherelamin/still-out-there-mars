# Technical Interview Preparation — Still Out There (ملف Oppy)

This guide prepares the project owner (**Noura Maher Elamin**) to explain **Still Out There — ملف Oppy** clearly and defensibly in technical interviews, grounded strictly in the actual codebase.

---

## 1. Concise Project Overview Answer (60–90 Seconds)

> "Still Out There is an Arabic-first, right-to-left interactive scrollytelling Progressive Web App I built from scratch using vanilla HTML5, CSS3, ES Modules, Canvas 2D, and the Web Audio API. It turns verified NASA/JPL-Caltech data from the Opportunity and InSight Mars missions into 21 deep-linkable interactive scenes with quizzes, a magnifying-glass inspection tool, and a Mars interior layer puzzle.
>
> Because it's an illustration-heavy static web app, the main engineering challenges were performance, mobile ergonomics, and deployment hygiene. I built a `sharp` responsive AVIF/WebP pipeline that keeps every scene under 250 KB—cutting mobile AVIF transfer size by 75.1%—an `esbuild` SHA-256 content-hashing bundler, a zero-download procedural Web Audio synthesizer, an overlap-safe 44×44 touch-target algorithm, a versioned offline Service Worker, and a Playwright end-to-end test suite that validates all 21 scenes across 6 viewports with zero 404s or CSP violations."

---

## 2. Architecture Explanation

- **Zero-Framework Modular Frontend (`src/`)**:
  - `src/scenes.js`: Pure data module holding the 21 scene definitions, normalized `1672×941` hotspot coordinates, Arabic accessibility descriptions (`SCENE_DESC`), and NASA citation URLs.
  - `src/audio.js`: Encapsulated procedural Web Audio synthesizer (`createAudioEngine`) generating wind, seismic rumbles, heartbeat/twinkle loops, and UI SFX with `0 KB` audio files.
  - `src/app.js`: Runtime controller managing hash routing (`#scene-N`), Web Animations API transitions, Canvas 2D dust particles, AVIF detection + `Save-Data`-aware preloading, touch-target sizing, `localStorage` resume, and Service Worker registration.
  - `src/styles.css`: Self-hosted Cairo variable `woff2` fonts, `100dvh` 16:9 container-query stage, RTL styling, and `prefers-reduced-motion` overrides.
- **Deterministic Build Pipeline (`scripts/`)**:
  - `scripts/optimize-images.mjs`: Converts master artwork in `source-assets/` into 4 responsive variants (`full`/`1280w` × `WebP`/`AVIF`) under 250 KB each.
  - `scripts/sync-site-url.mjs`: Single-source URL synchronization with a production placeholder guard.
  - `scripts/build.mjs`: Content-hashes runtime assets, bundles/minifies CSS & JS with `esbuild`, injects `__ASSET_MAP__`, rewrites `dist/index.html` and `dist/404.html`, and generates a versioned `dist/sw.js`.

---

## 3. Key Technical Decisions & Trade-offs

| Decision | Why It Was Made | Trade-off |
|---|---|---|
| **Vanilla ES Modules (no React/Vue)** | The app is a full-bleed 16:9 interactive storybook with custom Canvas 2D and Web Audio; a UI framework would add bundle weight without solving the core problems. | Manual DOM/focus management requires careful discipline (handled explicitly in `toast()`, `zoom()`, `qz()`, and `hint`). |
| **Procedural Web Audio (`src/audio.js`)** | Eliminates megabytes of MP3/OGG downloads and lets Mars wind/seismic intensity react dynamically to scenes. | Synthesized sounds are stylized rather than recorded foley; requires user gesture to unlock `AudioContext`. |
| **Build-Time `__ASSET_MAP__` + Tiered `Cache-Control`** | Content-hashed runtime assets get `max-age=31536000, immutable`, while externally referenced files (`og.jpg`, icons) stay at stable paths with `max-age=86400`. | Requires running `npm run build` rather than serving raw files in production. |
| **Minimal 9-File SW Precache + Runtime Caching** | Precaching all 22 scenes on first visit would waste mobile bandwidth; precaching only the shell + cover keeps install lightweight while still supporting offline fallback. | Unvisited scenes require network access on first view before being runtime-cached. |
| **Normalized `1672×941` Coordinate Space** | Hotspots stay aligned to illustrated buttons across any 16:9 viewport size (`width: min(100vw, calc(100dvh * 16 / 9))`). | Artwork changes must maintain consistent hotspot positions. |

---

## 4. Key Implementation Challenges Solved

1. **Mobile Touch Targets Without Overlap**: Small hotspots on mobile landscape (`667×375`, `844×390`) fell below the 44×44 CSS px accessibility guideline. `ensureTouchTargets()` computes each button's bounding box and expands an invisible `::after` hit area (`--hw`, `--hh`) capped at the midpoint to neighboring buttons so touch ergonomics improve with zero overlap.
2. **Preventing Duplicate Image Downloads**: Detecting AVIF support asynchronously *before* resolving the initial scene URL (`detectAvif()`) and caching preload promises in `imgCache` ensures each scene is fetched at most once (verified by `tests/smoke.spec.mjs`).
3. **Cross-Platform Case-Sensitivity & Deployment Drift**: Windows NTFS is case-insensitive while Linux/Vercel is case-sensitive. Tracking both `Index.html` and `index.html` caused working-tree conflicts; untracking `Index.html` via `git rm --cached Index.html` and adding `.gitattributes` resolved cross-platform drift cleanly.

---

## 5. Likely Technical Interview Questions & Answer Guidance

1. **Q: Why didn't you use React or Next.js for this project?**
   - *Guidance*: Explain that the UI is a fixed-aspect 16:9 interactive stage driven by hash state, Web Animations API, Canvas 2D, and Web Audio. Vanilla ES Modules + `esbuild` keep total JS at `86.8 KB` minified (including all 21 scene definitions, audio synthesizer, and router) with zero runtime framework overhead.
2. **Q: How do you guarantee users never see stale cached assets after a deployment?**
   - *Guidance*: Explain the three-layer caching strategy: (1) `/`, `/index.html`, and `/sw.js` use `max-age=0, must-revalidate`; (2) all runtime CSS/JS/images/fonts have 8-char SHA-256 hashes and `immutable` 1-year caching; (3) `scripts/build.mjs` derives `still-out-there-v-<hash>` for `sw.js`, which deletes obsolete caches on `activate` and uses Network-First for HTML navigations.
3. **Q: How does your responsive image delivery work without `<picture>` tags on every scene?**
   - *Guidance*: `detectAvif()` probes browser AVIF decoding via a tiny data URI (150 ms timeout, WebP fallback), `pickSceneSize()` inspects `innerWidth * min(dpr, 2)` and `navigator.connection` (`saveData`/`2g`), and `sceneUrl()` resolves the hashed URL from `__ASSET_MAP__`, with automatic single-retry fallback to WebP and an Arabic error recovery UI.
4. **Q: How do you test an illustration-heavy interactive app reliably?**
   - *Guidance*: Describe `tests/smoke.spec.mjs`: serves `dist/` with the exact `vercel.json` headers over local HTTP, runs Playwright across all 21 scenes and 6 viewports (`375×667` to `1920×1080`), asserts `naturalWidth > 0`, max 1 HTTP fetch per scene, zero 404s, zero console/page errors, zero CSP violations, keyboard/continue/hash flows, and non-overlapping HUD/footer geometry.
5. **Q: What are the current limitations and what would you improve next?**
   - *Guidance*: Be candid: (1) `Content-Security-Policy-Report-Only` is ready to promote to enforcing `Content-Security-Policy` after live verification (`style-src 'unsafe-inline'` remains needed for dynamic hotspot inline styles); (2) `scene-12` still awaits a clean UI-free upgraded cover render; (3) unit tests for pure helpers (`parseHash`, `ensureTouchTargets` math) and an optional English i18n layer would be the next natural steps.
6. **Q: What parts did you personally build?**
   - *Guidance*: Everything—solo project from architecture and storytelling through ES modules, Web Audio synthesis, build tooling, Playwright testing, CI/CD, and Vercel deployment.
