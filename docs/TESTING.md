# Testing & Quality Assurance — Still Out There — ملف Oppy

This document details the automated test suite, responsive viewport checks, build guards, and CI pipeline used to verify **Still Out There — ملف Oppy**.

---

## 1. Testing Strategy & Commands

```bash
npm run optimize:images   # Optional: regenerate responsive AVIF/WebP variants from source-assets/
npm run build             # Build minified, content-hashed production output in dist/
npm test                  # Run Playwright end-to-end & 6-viewport responsive smoke tests
```

`npm test` executes [tests/smoke.spec.mjs](../tests/smoke.spec.mjs), which:
1. Starts an in-process Node HTTP server serving `dist/` with the exact headers defined in [vercel.json](../vercel.json) (`Cache-Control`, `Permissions-Policy`, `Content-Security-Policy-Report-Only`, etc.).
2. Launches headless Chromium via `playwright-core` (auto-detecting local Chrome/Edge on Windows or Playwright's Chromium on Linux CI).
3. Runs static endpoint, 21-scene integrity, network de-duplication, CSP, interactive UX, and 6-viewport responsive assertions, exiting non-zero on any failure.

---

## 2. Automated Coverage (`tests/smoke.spec.mjs`)

| Category | Verified Assertions |
|---|---|
| **Static & PWA Endpoints** | HTTP `200` on `/`, `/404.html`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/sw.js`, `/assets/og.jpg`, `/assets/icon-192.png`; valid JS syntax for `dist/sw.js` via `vm.Script`. |
| **21-Scene Integrity** | Navigates `#scene-0` … `#scene-20`; asserts every scene renders a content-hashed AVIF/WebP image with `complete === true && naturalWidth > 0`. |
| **Network & Caching** | Verifies each scene image is requested **at most once** over HTTP (no duplicate downloads) and **0** requests return `404`. |
| **Security & Console** | Asserts **0** console errors, **0** uncaught `pageerror`s, **0** failed requests, and **0** CSP Report-Only violations (`script-src 'self'`). |
| **Interactive UX Flows** | Verifies one-time controls hint appears and dismisses on `Esc` (persisting `oppy_hint_seen`), `M` key toggles sound (`aria-pressed`), Continue button jumps to saved `#scene-5`, URL hash `/#scene-3` takes priority over `localStorage`, and Fullscreen UI hides cleanly when `document.fullscreenEnabled` is `false`. |
| **6-Viewport Responsive Checks** | Tests `375×667` (portrait overlay visible), `667×375` & `844×390` (mobile landscape: `≥ 8 px` gap between `#sh` and `.cont-bar`, `0` footer overlaps), `768×1024` (tablet), `1366×768` (laptop), and `1920×1080` (desktop: `0` footer overlaps) with zero horizontal overflow. |

---

## 3. Build & Production Guards

- **Placeholder URL Guard**: Running `VERCEL_ENV=production npm run build` exits with code `1` if `SITE_URL` / `site.config.json` still contains `YOUR-REAL-DOMAIN`.
- **Sourcemap Isolation**: `npm run build` outputs `0` `.map` files in `dist/`; `npm run build:dev` includes sourcemaps for local debugging only.

---

## 4. Continuous Integration (`.github/workflows/ci.yml`)

On every push and pull request, GitHub Actions executes:
1. `npm ci`
2. `SITE_URL=https://still-out-there-ci.vercel.app npm run build`
3. `npx playwright-core install --with-deps chromium` & `npm test`
4. Lighthouse CI (`npx @lhci/cli@0.14.x autorun`) enforcing minimum thresholds defined in [.lighthouserc.json](../.lighthouserc.json):
   - Performance `>= 0.85`
   - Accessibility `>= 0.95`
   - Best Practices `>= 0.95`
   - SEO `>= 0.95`

---

## 5. Verified Local Results & Limitations

- **Latest Local Run (`npm run build && npm test`)**: **PASSED** — `ALL SMOKE & RESPONSIVE TESTS PASSED (21/21 scenes, 6 viewports, 0 errors, 0 404s, 0 CSP violations).`
- **Environment Requirements**: Node.js `>= 20`, local Chrome/Edge (or `npx playwright-core install chromium`).
- **Unverified Locally**:
  - Lighthouse CI (`@lhci/cli`) runs in GitHub Actions (not installed in local `devDependencies`).
  - Live Web Audio output fidelity and physical iOS Safari orientation/fullscreen behavior require manual device verification (headless Chromium verifies DOM state and audio-toggle ARIA state).
