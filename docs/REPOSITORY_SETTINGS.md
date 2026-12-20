# GitHub Repository Branding & Settings Report

This document contains the recommended GitHub repository identity and **Edit repository details** configuration for **Still Out There — ملف Oppy**, based on the actual repository implementation.

---

## 1. Repository Identity

- **Current Repository Name**: `NASA-Cosmic-Keepers` (`https://github.com/nouramaherelamin/NASA-Cosmic-Keepers.git`)
- **Recommended Repository Name**: `still-out-there-mars`
- **Alternative Names**:
  1. `cosmic-keepers-mars`
  2. `mars-oppy-scrollytelling`
- **Reason for Recommendation**:
  - Starting a repository name with `NASA-` can imply official NASA affiliation or endorsement, contradicting the project's independent educational disclaimer.
  - `still-out-there-mars` matches the live application title (*Still Out There — ملف Oppy*), communicates the Mars domain immediately, follows standard lowercase-hyphenated GitHub naming, and covers both implemented missions (Opportunity and InSight).
  - *Rename impact*: Renaming requires explicit user approval because it affects local/remote Git URLs (`git remote set-url origin ...`), external links, LinkedIn media links, and Vercel Git integration.

---

## 2. GitHub Description

**Copy-ready description** *(verified length: **240 / 350** characters)*:

```text
Arabic-first (RTL) interactive Mars scrollytelling PWA exploring NASA Opportunity & InSight missions—built with vanilla ES modules, procedural Web Audio, Canvas 2D, esbuild content hashing, Service Worker offline support, and Playwright CI.
```

---

## 3. Website Field

- **Recommendation**: **Leave empty** *(until live Vercel deployment is verified)*.
- **Reason**: No verified, accessible production URL exists yet (`site.config.json` currently holds the placeholder `https://YOUR-REAL-DOMAIN`). Once deployed on Vercel, set this field to the live `https://<your-domain>.vercel.app` URL.

---

## 4. GitHub Topics

**Copy-ready list** *(9 topics)*:

```text
scrollytelling, pwa, arabic, rtl, web-audio-api, canvas-2d, esbuild, playwright, vercel
```

- `scrollytelling`: Primary interactive storytelling format across 21 scenes.
- `pwa`: Installable web app with `manifest.webmanifest` (any + maskable icons) and versioned offline `sw.js`.
- `arabic`, `rtl`: Arabic-first RTL layout with self-hosted Cairo variable fonts.
- `web-audio-api`, `canvas-2d`: Core runtime engines for procedural audio synthesis and Mars dust particle rendering.
- `esbuild`, `playwright`, `vercel`: Verified bundling, end-to-end testing, and static deployment toolchain.

---

## 5. Home Page Settings ("Include in the Home Page")

| Setting | Recommendation | Reason |
|---|---|---|
| **Releases** | **Disable** | No versioned GitHub Releases or release-management workflow exist in the repository. |
| **Deployments** | **Disable** *(enable after Vercel integration)* | No active GitHub deployment environments exist yet. Enable only after connecting the repository to Vercel so live Preview/Production deployments appear automatically. |
| **Packages** | **Disable** | Static web application (`"private": true`), not a published npm package or container image. |

---

## 6. Application Status

- **Status**: **Recommended — not applied automatically (prepared for manual or approved application)**.
- **Manual Actions Required**: Apply the GitHub Description, Topics, Website (after live Vercel deployment), Home Page toggles, and optional Repository Rename via **GitHub → Repository → Settings** and the **About (⚙️)** panel.
- **Not Applicable**: GitHub Packages and GitHub Releases configuration.
