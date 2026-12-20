#!/usr/bin/env node
/**
 * Production build pipeline for Still Out There — ملف Oppy.
 *
 * 1. Runs scripts/sync-site-url.mjs (fails loudly on VERCEL_ENV=production if placeholder remains).
 * 2. Content-hashes runtime assets (scenes, backgrounds, layers, woff2 fonts) into dist/assets/
 *    while keeping externally-referenced files (og.jpg, favicons, PWA icons, OFL.txt, manifest)
 *    at stable, unhashed paths.
 * 3. Bundles & minifies styles.css and app.js (+ scenes.js) with esbuild, injecting the exact
 *    hashed asset map into app.js and rewriting font/CSS/JS references in dist/index.html & dist/404.html.
 * 4. Emits sourcemaps ONLY when `--dev` is passed (never in production dist/).
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve, dirname, relative, extname, basename, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'dist');
const isDev = process.argv.includes('--dev') || process.env.DEV === '1';

const STABLE_ASSETS = new Set([
  'assets/og.jpg',
  'assets/favicon.ico',
  'assets/favicon-16x16.png',
  'assets/favicon-32x32.png',
  'assets/apple-touch-icon.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/icon-maskable-512.png',
  'assets/fonts/OFL.txt',
]);

function hash8(buf) {
  return createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

// 1. Sync site URL (includes production placeholder guard)
execFileSync(process.execPath, [resolve(root, 'scripts/sync-site-url.mjs')], {
  stdio: 'inherit',
  env: process.env,
});

// 2. Clean and recreate dist/
rmSync(distDir, { recursive: true, force: true });
mkdirSync(resolve(distDir, 'assets'), { recursive: true });

// 3. Process assets/ -> dist/assets/ (hash internal runtime assets, keep external ones stable)
const assetMap = {};
const srcAssetsDir = resolve(root, 'assets');
for (const absPath of walk(srcAssetsDir)) {
  const relPosix = relative(root, absPath).split('\\').join('/');
  const buf = readFileSync(absPath);
  if (STABLE_ASSETS.has(relPosix)) {
    const outPath = resolve(distDir, relPosix);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, buf);
  } else {
    const ext = extname(relPosix);
    const dir = posix.dirname(relPosix);
    const stem = basename(relPosix, ext);
    const hashedRel = `${dir}/${stem}.${hash8(buf)}${ext}`;
    const outPath = resolve(distDir, hashedRel);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, buf);
    assetMap[relPosix] = hashedRel;
  }
}

// 4. Minify & hash src/styles.css (rewriting @font-face paths relative to dist/assets/)
let cssSrc = readFileSync(resolve(root, 'src/styles.css'), 'utf8');
for (const fontKey of ['assets/fonts/cairo-arabic.woff2', 'assets/fonts/cairo-latin.woff2']) {
  if (assetMap[fontKey]) {
    const relFromAssets = assetMap[fontKey].replace(/^assets\//, '');
    cssSrc = cssSrc.replaceAll(fontKey, relFromAssets);
  }
}
const cssOut = await esbuild.transform(cssSrc, {
  loader: 'css',
  minify: !isDev,
  sourcemap: isDev ? 'inline' : false,
  sourcefile: 'src/styles.css',
});
const cssHash = hash8(Buffer.from(cssOut.code, 'utf8'));
const cssRel = `assets/styles.${cssHash}.css`;
writeFileSync(resolve(distDir, cssRel), cssOut.code, 'utf8');

// 5. Bundle, minify & hash src/app.js (+ src/scenes.js) with injected __ASSET_MAP__
const jsBuild = await esbuild.build({
  entryPoints: [resolve(root, 'src/app.js')],
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  minify: !isDev,
  sourcemap: isDev ? 'linked' : false,
  outdir: resolve(distDir, 'assets'),
  write: false,
  define: {
    __ASSET_MAP__: JSON.stringify(assetMap),
  },
});

const jsFile = jsBuild.outputFiles.find((f) => f.path.endsWith('.js'));
const jsHash = hash8(jsFile.contents);
const jsRel = `assets/app.${jsHash}.js`;
let jsCode = jsFile.text;
if (isDev) {
  const mapFile = jsBuild.outputFiles.find((f) => f.path.endsWith('.js.map'));
  if (mapFile) {
    const mapName = `app.${jsHash}.js.map`;
    writeFileSync(resolve(distDir, 'assets', mapName), mapFile.contents);
    jsCode = jsCode.replace(/\/\/# sourceMappingURL=.+$/m, `//# sourceMappingURL=${mapName}`);
  }
}
writeFileSync(resolve(distDir, jsRel), jsCode, 'utf8');

// 6. Rewrite dist/index.html with hashed CSS, JS, and preloaded font
let html = readFileSync(resolve(root, 'index.html'), 'utf8');
if (assetMap['assets/fonts/cairo-arabic.woff2']) {
  html = html.replace('assets/fonts/cairo-arabic.woff2', assetMap['assets/fonts/cairo-arabic.woff2']);
}
html = html
  .replace('href="src/styles.css"', `href="${cssRel}"`)
  .replace('src="src/app.js"', `src="${jsRel}"`);
writeFileSync(resolve(distDir, 'index.html'), html, 'utf8');

// 7. Rewrite dist/404.html font URLs to hashed names (keep icons/favicons stable)
if (existsSync(resolve(root, '404.html'))) {
  let html404 = readFileSync(resolve(root, '404.html'), 'utf8');
  for (const fontKey of ['assets/fonts/cairo-arabic.woff2', 'assets/fonts/cairo-latin.woff2']) {
    if (assetMap[fontKey]) {
      html404 = html404.replaceAll(`/${fontKey}`, `/${assetMap[fontKey]}`);
    }
  }
  writeFileSync(resolve(distDir, '404.html'), html404, 'utf8');
}

// 8. Copy stable top-level files
for (const file of ['manifest.webmanifest', 'robots.txt', 'sitemap.xml']) {
  const src = resolve(root, file);
  if (existsSync(src)) cpSync(src, resolve(distDir, file));
}

// 9. Build versioned Service Worker (dist/sw.js) with minimal shell precache list
if (existsSync(resolve(root, 'sw.js'))) {
  const precache = [
    '/',
    '/404.html',
    `/${cssRel}`,
    `/${jsRel}`,
    assetMap['assets/fonts/cairo-arabic.woff2'] ? `/${assetMap['assets/fonts/cairo-arabic.woff2']}` : null,
    assetMap['assets/fonts/cairo-latin.woff2'] ? `/${assetMap['assets/fonts/cairo-latin.woff2']}` : null,
    assetMap['assets/layer-vo.webp'] ? `/${assetMap['assets/layer-vo.webp']}` : null,
    assetMap['assets/scene-12.webp'] ? `/${assetMap['assets/scene-12.webp']}` : null,
    assetMap['assets/bg-12.webp'] ? `/${assetMap['assets/bg-12.webp']}` : null,
  ].filter(Boolean);
  const swVersion = hash8(Buffer.from(JSON.stringify(precache)));
  const swOut = await esbuild.build({
    entryPoints: [resolve(root, 'sw.js')],
    bundle: false,
    minify: !isDev,
    target: ['es2020'],
    write: false,
    define: {
      __SW_CACHE_NAME__: JSON.stringify(`still-out-there-v-${swVersion}`),
      __SW_PRECACHE_URLS__: JSON.stringify(precache),
    },
  });
  writeFileSync(resolve(distDir, 'sw.js'), swOut.outputFiles[0].contents);
  console.log(`  SW:  sw.js (cache still-out-there-v-${swVersion}, ${precache.length} precached URLs)`);
}

const distFiles = walk(distDir);
const distBytes = distFiles.reduce((s, f) => s + statSync(f).size, 0);
console.log(`Built ${isDev ? 'DEV' : 'PROD'} output in dist/ (${distFiles.length} files, ${(distBytes / 1024 / 1024).toFixed(2)} MB)`);
console.log(`  CSS: ${cssRel} (${(Buffer.byteLength(cssOut.code) / 1024).toFixed(1)} KB)`);
console.log(`  JS:  ${jsRel} (${(Buffer.byteLength(jsCode) / 1024).toFixed(1)} KB)`);
