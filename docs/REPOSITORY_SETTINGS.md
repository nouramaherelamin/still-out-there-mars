# GitHub Repository Configuration Guide — Still Out There

This document provides actionable, copy-ready GitHub repository settings for **Still Out There — ملف Oppy**, distinguishing verified current values from recommended manual settings.

---

## A. Repository Identity

- **Current GitHub Repository**: `https://github.com/nouramaherelamin/still-out-there-mars` *(local folder name: `NASA-Cosmic-Keepers`; GitHub remote already uses `still-out-there-mars`)*
- **Recommended Repository Name**: `still-out-there-mars` *(already applied on GitHub — avoids implying official NASA affiliation while clearly describing the project)*
- **Verified Live Demo URL**: `https://still-out-there-mars.vercel.app/`
- **Visibility Recommendation**: **Public** (portfolio showcase; contains zero secrets or private credentials)

---

## B. GitHub Topics

Recommended lowercase, hyphenated topics (10 topics):

- `scrollytelling`
- `pwa`
- `arabic`
- `rtl`
- `web-audio-api`
- `canvas-2d`
- `esbuild`
- `playwright`
- `vercel`
- `vanilla-javascript`

**Copy-ready single line**:

```text
scrollytelling, pwa, arabic, rtl, web-audio-api, canvas-2d, esbuild, playwright, vercel, vanilla-javascript
```

---

## C. GitHub About Configuration

Use these exact copy-ready values in **GitHub → Repository → About (⚙️)**:

- **Description** *(240 / 350 characters)*:
```text
Arabic-first (RTL) interactive Mars scrollytelling PWA exploring NASA Opportunity & InSight missions—built with vanilla ES modules, procedural Web Audio, Canvas 2D, esbuild content hashing, Service Worker offline support, and Playwright CI.
```
- **Website**:
```text
https://still-out-there-mars.vercel.app/
```
- **Topics**:
```text
scrollytelling, pwa, arabic, rtl, web-audio-api, canvas-2d, esbuild, playwright, vercel, vanilla-javascript
```

---

## D. Repository Features

| Feature | Recommendation | Rationale |
|---|---|---|
| **Issues** | **Enable** | Useful for tracking bugs, accessibility improvements, and future Mars mission chapters. |
| **Discussions** | **Disable** | Unnecessary overhead for a solo portfolio web app. |
| **Projects** | **Disable** | Not needed unless managing a multi-milestone public roadmap. |
| **Wiki** | **Disable** | All technical documentation lives version-controlled under `docs/`. |
| **Releases** | **Optional (Enable when tagging `v1.0.0`)** | Useful for marking milestone deployments (e.g., `v1.0.0` initial release, `v1.1.0` upgraded artwork release). |
| **Deployments** | **Enable** | Surfaces live Vercel Production and Preview links directly on the repository sidebar. |
| **Packages** | **Disable** | Private static web app (`"private": true`), not a published npm/container package. |
| **GitHub Actions** | **Enable** | Runs `.github/workflows/ci.yml` (build, Playwright E2E, Lighthouse CI) on every push/PR. |
| **Security (Dependabot alerts)** | **Enable** | Flags vulnerabilities in `esbuild`, `sharp`, and `playwright-core` devDependencies. |
| **Sponsorships** | **Disable** | Not applicable for an independent portfolio project. |

---

## E. Repository Presentation

- **Social Preview Image**: Upload `assets/og.jpg` (1200×630) or `docs/screenshots/oppy-investigation-overview.png` in **Settings → General → Social preview**.
- **README Presentation**: Root `README.md` includes live demo link, balanced 2-column screenshots (`docs/screenshots/`), Mermaid architecture/lifecycle diagrams, verified test/performance metrics, and links to `docs/`.
- **Documentation Hub**: `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `docs/PROJECT_STRUCTURE_AUDIT.md`, `docs/INTERVIEW_PREPARATION.md`, `docs/PORTFOLIO_READINESS.md`.

---

## F. Version Control & Releases

- **Branch Strategy**: `main` as protected production branch (auto-deploys to Vercel); short-lived feature/fix branches (`feat/...`, `fix/...`, `docs/...`) merged via pull requests after CI passes.
- **Commit Conventions**: Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`).
- **Release Versioning**: Semantic Versioning (`v1.0.0`, `v1.1.0`) once ready to tag milestones.
- **Required Release Checks**:
  1. `npm run build` exits `0` with `0` sourcemaps and verified `https://still-out-there-mars.vercel.app` metadata.
  2. `npm test` passes 21/21 scenes, 6/6 viewports, `0` console/page errors, `0` 404s, `0` CSP violations.
  3. GitHub Actions CI + Lighthouse CI pass.

---

## G. Maintenance & Security

| Area | Current Status | Recommendation |
|---|---|---|
| `.gitignore` | Present (`node_modules/`, `.vercel/`, `dist/`, `.env`, `.env.local`, logs) | Adequate; keep `dist/` and `.env*` untracked. |
| `.gitattributes` | Added (`* text=auto eol=lf` + binary asset rules) | Prevents Windows/Linux CRLF churn. |
| `LICENSE` | Present (`All rights reserved` with NASA & Cairo OFL exclusions) | Keep existing owner license; do not change without owner authorization. |
| Dependency Management | `package-lock.json` committed; `npm ci` used in CI | Enable Dependabot alerts for `devDependencies`. |
| Secrets Handling | No secrets in repo; only public `SITE_URL` in `.env.example` / `site.config.json` | Keep `SITE_URL` configured in Vercel Production Environment Variables. |
| `CONTRIBUTING.md` / `SECURITY.md` / Templates | Not present | Optional for a solo portfolio project; not needed unless opening to external contributors. |
| GitHub Actions | `.github/workflows/ci.yml` present | Active on `main` pushes and pull requests. |

---

## H. Final Manual Configuration Checklist

- [ ] Open **GitHub → `nouramaherelamin/still-out-there-mars` → About (⚙️)** and paste the **Description**, **Website** (`https://still-out-there-mars.vercel.app/`), and **Topics** from Section C.
- [ ] Under **About (⚙️) → Include in the home page**, enable **Deployments** and disable **Packages**.
- [ ] Upload `assets/og.jpg` (or `docs/screenshots/oppy-investigation-overview.png`) under **Settings → General → Social preview**.
- [ ] Enable **Dependabot alerts** under **Settings → Code security**.
- [ ] Confirm Vercel Project Settings points `Production Branch` to `main` and `SITE_URL` (if set in env vars) to `https://still-out-there-mars.vercel.app`.
