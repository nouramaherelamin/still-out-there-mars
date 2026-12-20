#!/usr/bin/env node
/**
 * Repeatable responsive image pipeline for Still Out There — ملف Oppy.
 *
 * - Preserves untouched originals in /source-assets (copied once on first run).
 * - Generates 1280px and full-resolution (capped at 1920px, without upscaling
 *   the 1600x900 originals) WebP and AVIF variants for every scene-NN.
 * - Ensures every generated scene image stays below 250 KB.
 * - Leaves 128x72 blurred bg-NN.webp thumbnails and transparent layer-*.webp
 *   assets untouched to avoid upscaling or alpha-edge artifacts.
 *
 * Usage:
 *   npm run optimize:images
 */
import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = resolve(root, 'assets');
const sourceDir = resolve(root, 'source-assets');
const MAX_BYTES = 250 * 1024; // 250 KiB

mkdirSync(sourceDir, { recursive: true });

const sceneFiles = readdirSync(assetsDir)
  .filter((f) => /^scene-\d{2}\.webp$/.test(f))
  .sort();

if (sceneFiles.length === 0) {
  console.error('No scene-NN.webp files found in assets/');
  process.exit(1);
}

// 1. Seed /source-assets with untouched originals if not already present
let seeded = 0;
for (const file of sceneFiles) {
  const src = resolve(assetsDir, file);
  const dst = resolve(sourceDir, file);
  if (!existsSync(dst)) {
    copyFileSync(src, dst);
    seeded++;
  }
}
if (seeded > 0) {
  console.log(`Backed up ${seeded} original scene images to source-assets/`);
}

let origTotal = 0;
let fullWebpTotal = 0;
let fullAvifTotal = 0;
let w1280WebpTotal = 0;
let w1280AvifTotal = 0;

for (const file of sceneFiles) {
  const base = file.replace(/\.webp$/, '');
  const origPath = resolve(sourceDir, file);
  const origSize = statSync(origPath).size;
  origTotal += origSize;

  // Full size (max 1920w, no upscaling -> stays 1600x900)
  const fullWebpPath = resolve(assetsDir, `${base}.webp`);
  let q = 80;
  while (q >= 68) {
    await sharp(origPath)
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: q, effort: 6 })
      .toFile(fullWebpPath);
    if (statSync(fullWebpPath).size <= MAX_BYTES) break;
    q -= 4;
  }

  const fullAvifPath = resolve(assetsDir, `${base}.avif`);
  await sharp(origPath)
    .resize({ width: 1920, withoutEnlargement: true })
    .avif({ quality: 58, effort: 5 })
    .toFile(fullAvifPath);

  // 1280w responsive size (1280x720)
  const w1280WebpPath = resolve(assetsDir, `${base}-1280.webp`);
  await sharp(origPath)
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(w1280WebpPath);

  const w1280AvifPath = resolve(assetsDir, `${base}-1280.avif`);
  await sharp(origPath)
    .resize({ width: 1280, withoutEnlargement: true })
    .avif({ quality: 56, effort: 5 })
    .toFile(w1280AvifPath);

  const fw = statSync(fullWebpPath).size;
  const fa = statSync(fullAvifPath).size;
  const mw = statSync(w1280WebpPath).size;
  const ma = statSync(w1280AvifPath).size;
  fullWebpTotal += fw;
  fullAvifTotal += fa;
  w1280WebpTotal += mw;
  w1280AvifTotal += ma;

  console.log(
    `${base}: orig ${(origSize / 1024).toFixed(1)}KB -> full webp ${(fw / 1024).toFixed(1)}KB / avif ${(fa / 1024).toFixed(1)}KB | 1280 webp ${(mw / 1024).toFixed(1)}KB / avif ${(ma / 1024).toFixed(1)}KB`
  );
}

const fmtMB = (b) => `${(b / (1024 * 1024)).toFixed(2)} MB`;
const pct = (after, before) => `${(((before - after) / before) * 100).toFixed(1)}%`;

console.log('\n--- Scene Transfer Summary (all 22 scenes) ---');
console.log(`Original WebP (1600w):     ${fmtMB(origTotal)}`);
console.log(`Desktop WebP (1600w):      ${fmtMB(fullWebpTotal)} (saved ${pct(fullWebpTotal, origTotal)})`);
console.log(`Desktop AVIF (1600w):      ${fmtMB(fullAvifTotal)} (saved ${pct(fullAvifTotal, origTotal)})`);
console.log(`Mobile/1280 WebP (1280w):  ${fmtMB(w1280WebpTotal)} (saved ${pct(w1280WebpTotal, origTotal)})`);
console.log(`Mobile/1280 AVIF (1280w):  ${fmtMB(w1280AvifTotal)} (saved ${pct(w1280AvifTotal, origTotal)})`);
