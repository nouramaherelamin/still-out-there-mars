# Project Structure Audit — Still Out There — ملف Oppy

This document records the repository structure before and after the engineering audit, asset recovery, modularization, and documentation transformation.

---

## 1. Original State vs. Final State

### Key Problems Found in Baseline (`HEAD` at `25fc259`)

1. **Duplicate Case-Conflicting Entry Point in Git**: Git tracked both `Index.html` (uppercase `I`, still containing `https://YOUR-REAL-DOMAIN/`) and `index.html` (lowercase `i`). On Windows (case-insensitive NTFS), both mapped to the same file on disk, causing perpetual dirty working tree warnings (`M Index.html`) while Linux/Vercel built lowercase `index.html`.
2. **Production Domain Mismatch**: `site.config.json`, `index.html`, `robots.txt`, and `sitemap.xml` referenced `https://nouramaherelamin-still-out-there-mars.vercel.app` (which returned Vercel `404 DEPLOYMENT_NOT_FOUND`), whereas the verified live deployment is `https://still-out-there-mars.vercel.app/`.
3. **Outdated Runtime Artwork**: Commit `25fc259` updated only documentation screenshots in `docs/screenshots/`, leaving `source-assets/` and `assets/scene-*` at the older initial-release artwork from commit `2a39d2c`.
4. **Monolithic Runtime Module (`src/app.js`)**: `src/app.js` (991 lines) combined the procedural Web Audio synthesizer (~200 lines) with scene routing, stage rendering, Canvas 2D dust, preloading, and UX controls.
5. **Cross-Platform Line Ending Drift**: Missing `.gitattributes` caused `LF will be replaced by CRLF` Git warnings on Windows.
6. **Stale & Missing Portfolio Documentation**: `README.md` had mismatched screenshot captions (`#scene-5` / `#scene-18`) and omitted `oppy-crater-exploration.png`; `docs/LINKEDIN_PROJECT.md` and `docs/REPOSITORY_SETTINGS.md` still contained pre-deployment placeholder text; `docs/PROJECT_STRUCTURE_AUDIT.md`, `docs/INTERVIEW_PREPARATION.md`, and `docs/PORTFOLIO_READINESS.md` were missing.

---

## 2. Structural & File Changes

| Action | Path(s) | Rationale |
|---|---|---|
| **Untracked duplicate** | `Index.html` (`git rm --cached Index.html`) | Removed stale uppercase Git index entry while preserving lowercase `index.html` on disk. |
| **Extracted module** | `src/audio.js` (split from `src/app.js`) | Separated the self-contained procedural Web Audio synthesizer (`createAudioEngine`) from the router/stage controller; `esbuild` still bundles into a single hashed `app.<hash>.js`. |
| **Added Git config** | `.gitattributes` | Normalized text files to LF and marked binary media/fonts explicitly to prevent Windows/Linux line-ending churn. |
| **Recovered & updated assets** | `source-assets/scene-{00..11,13..21}.webp`, `assets/scene-{00..11,13..21}{,-1280}.{webp,avif}`, `assets/bg-{00..11,13..21}.webp` | Recovered 21 clean, UI-free upgraded `1672×941` scenes (18 from `D:\$Recycle.Bin`, 3 from `docs/screenshots/`), regenerated 84 responsive AVIF/WebP variants (`< 250 KB` each) and 21 blurred backdrops. Preserved `scene-12` cleanly because only UI-overlaid screenshots exist for it. |
| **Synced live domain** | `site.config.json`, `index.html`, `robots.txt`, `sitemap.xml` | Updated canonical, Open Graph, Twitter Card, JSON-LD, and sitemap URLs to verified live origin `https://still-out-there-mars.vercel.app/`. |
| **Updated documentation** | `README.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `docs/LINKEDIN_PROJECT.md`, `docs/REPOSITORY_SETTINGS.md` | Aligned all captions, transfer metrics, architecture diagrams, live URLs, and test evidence with the actual repository state. |
| **Added documentation** | `docs/PROJECT_STRUCTURE_AUDIT.md`, `docs/INTERVIEW_PREPARATION.md`, `docs/PORTFOLIO_READINESS.md` | Completed full portfolio, structure audit, and technical interview documentation suite. |

---

## 3. Redundancy & Unused File Audit

Every potentially questionable asset was audited against code references before deciding its fate:

- **`assets/layer-*.webp` (41 files)**: `assets/layer-vo.webp` (sound button icon) and `assets/layer-mg.webp` (magnifying-glass modal image) are actively used in `FLAT = true` mode. The remaining `layer-*.webp` files are referenced by `LY`, `LD`, and `LH()` in `src/scenes.js` / `src/app.js` for the layered parallax mode (`FLAT = false`). **Decision: Preserved** to avoid breaking the layered mode or losing original asset layers.
- **`Demo.mp4` (20.5 MB)**: Referenced in `docs/LINKEDIN_PROJECT.md` as an optional walkthrough video; excluded from `dist/` by `scripts/build.mjs`. **Decision: Preserved**.
- **`dist/`**: Generated build artifact, already listed in `.gitignore` and rebuilt deterministically by `npm run build`. **Decision: Preserved as gitignored output**.
- **`source-assets/`**: Master originals used by `scripts/optimize-images.mjs`, excluded from `dist/`. **Decision: Preserved** and updated with the 21 recovered upgraded masters.

---

## 4. Final Directory Structure

```text
├── .github/workflows/ci.yml       # Build, Playwright E2E, and Lighthouse CI
├── assets/                        # Runtime AVIF/WebP scenes, bg thumbnails, layers, fonts, icons, og.jpg
├── docs/
│   ├── ARCHITECTURE.md
│   ├── INTERVIEW_PREPARATION.md
│   ├── LINKEDIN_PROJECT.md
│   ├── PORTFOLIO_READINESS.md
│   ├── PROJECT_STRUCTURE_AUDIT.md
│   ├── REPOSITORY_SETTINGS.md
│   ├── TESTING.md
│   └── screenshots/
├── scripts/
│   ├── build.mjs
│   ├── optimize-images.mjs
│   └── sync-site-url.mjs
├── source-assets/                 # 22 master scene originals (not deployed)
├── src/
│   ├── app.js
│   ├── audio.js
│   ├── scenes.js
│   └── styles.css
├── tests/
│   └── smoke.spec.mjs
├── .env.example
├── .gitattributes
├── .gitignore
├── .lighthouserc.json
├── 404.html
├── Demo.mp4
├── LICENSE
├── README.md
├── index.html
├── manifest.webmanifest
├── package-lock.json
├── package.json
├── robots.txt
├── site.config.json
├── sitemap.xml
├── sw.js
└── vercel.json
```
