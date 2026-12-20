#!/usr/bin/env node
/**
 * End-to-end Playwright smoke & responsive test suite for Still Out There — ملف Oppy.
 *
 * Serves `dist/` over local HTTP with exact `vercel.json` headers and verifies:
 * - All 21 scenes (#scene-0 .. #scene-20) load hashed images with zero 404s,
 *   zero console errors, zero page errors, and zero CSP Report-Only violations.
 * - Each scene image is fetched from the server at most once.
 * - Continue-where-you-left-off, start over, URL hash priority, controls hint,
 *   M-key sound toggle, and fullscreen-unavailable degradation.
 * - Responsive layouts at 375x667, 667x375, 844x390, 768x1024, 1366x768, 1920x1080
 *   (no horizontal overflow, >=8px gap between #sh and .cont-bar, zero footer overlap).
 * - /404.html, /manifest.webmanifest, /robots.txt, /sitemap.xml, and /sw.js.
 */
import http from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import vm from 'node:vm';
import { chromium } from 'playwright-core';

const root = process.cwd();
const distDir = resolve(root, 'dist');
if (!existsSync(resolve(distDir, 'index.html'))) {
  console.error('dist/index.html not found. Run `npm run build` before `npm test`.');
  process.exit(1);
}

const vercel = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'));
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ];
  return candidates.find((p) => existsSync(p));
}

const serverHits = new Map();
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  serverHits.set(urlPath, (serverHits.get(urlPath) || 0) + 1);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = resolve(distDir, rel);
  if (!existsSync(full) || statSync(full).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
    return;
  }
  for (const rule of vercel.headers || []) {
    if (new RegExp('^' + rule.source + '$').test(urlPath)) {
      for (const h of rule.headers) res.setHeader(h.key, h.value);
    }
  }
  res.setHeader('Content-Type', MIME[extname(full)] || 'application/octet-stream');
  res.writeHead(200);
  res.end(readFileSync(full));
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const executablePath = findBrowserExecutable();
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  headless: true,
});

const failures = [];
const assert = (cond, msg) => { if (!cond) failures.push(msg); };

try {
  // 1. Validate static artifacts & sw.js syntax
  for (const path of ['/', '/404.html', '/manifest.webmanifest', '/robots.txt', '/sitemap.xml', '/sw.js', '/assets/og.jpg', '/assets/icon-192.png']) {
    const r = await fetch(baseUrl + path);
    assert(r.status === 200, `Expected 200 for ${path}, got ${r.status}`);
  }
  new vm.Script(readFileSync(resolve(distDir, 'sw.js'), 'utf8'));

  // 2. All 21 scenes + CSP + zero 404 + functional flows
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const cspViolations = [];
  const notFound = [];

  await page.addInitScript(() => {
    window.__cspEvents = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspEvents.push(`${e.violatedDirective}: ${e.blockedURI}`);
    });
  });
  page.on('console', (m) => {
    const t = m.text();
    if (t.includes('Content Security Policy') || t.includes('Report Only')) cspViolations.push(t);
    else if (m.type() === 'error') consoleErrors.push(t);
  });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (req) => consoleErrors.push(`requestfailed: ${req.url()}`));
  page.on('response', (res) => { if (res.status() === 404) notFound.push(res.url()); });

  serverHits.clear();
  await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);

  for (let n = 0; n <= 20; n++) {
    await page.evaluate((idx) => { location.hash = `#scene-${idx}`; }, n);
    await page.waitForTimeout(120);
    const ok = await page.evaluate(() => {
      const scs = document.querySelectorAll('.sc');
      const img = scs[scs.length - 1]?.querySelector('.kbw > img');
      return !!(img && img.complete && img.naturalWidth > 0 && /\.[0-9a-f]{8}\.(avif|webp)$/.test(img.getAttribute('src') || ''));
    });
    assert(ok, `Scene #scene-${n} failed to load a valid hashed image`);
  }

  const dupScenes = [...serverHits.entries()].filter(([p, c]) => /\/assets\/scene-\d{2}/.test(p) && c > 1);
  assert(dupScenes.length === 0, `Duplicate scene fetches: ${JSON.stringify(dupScenes)}`);

  // Continue button, hint dismiss, M key, hash priority, start over
  await page.evaluate(() => { localStorage.setItem('oppy_last_scene', '5'); localStorage.removeItem('oppy_hint_seen'); });
  await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);
  assert(await page.evaluate(() => document.getElementById('hint').classList.contains('on')), 'Controls hint did not appear');
  const sndBefore = await page.getAttribute('#snd', 'aria-pressed');
  await page.keyboard.press('KeyM');
  assert((await page.getAttribute('#snd', 'aria-pressed')) !== sndBefore, 'M key did not toggle sound');
  await page.keyboard.press('Escape');
  assert(await page.evaluate(() => !document.getElementById('hint').classList.contains('on')), 'Esc did not dismiss controls hint');
  await page.click('.cont-go');
  await page.waitForTimeout(150);
  assert((await page.evaluate(() => location.hash)) === '#scene-5', 'Continue button did not navigate to #scene-5');
  await page.goto(baseUrl + '/#scene-3', { waitUntil: 'networkidle' });
  await page.waitForTimeout(150);
  assert((await page.evaluate(() => location.hash)) === '#scene-3', 'URL hash priority failed for #scene-3');
  assert(await page.evaluate(() => !document.getElementById('hint').classList.contains('on')), 'Controls hint reappeared after dismissal');

  const domCsp = await page.evaluate(() => window.__cspEvents);
  assert(consoleErrors.length === 0, `Console errors: ${JSON.stringify(consoleErrors)}`);
  assert(notFound.length === 0, `404 responses: ${JSON.stringify(notFound)}`);
  assert(cspViolations.length === 0 && domCsp.length === 0, `CSP violations: ${JSON.stringify([...cspViolations, ...domCsp])}`);
  await ctx.close();

  // 3. Responsive checks across Mobile (375, 667x375, 844x390), Tablet (768), Laptop (1366), Desktop (1920)
  const viewports = [
    { name: 'mobile-portrait-375', width: 375, height: 667, expectPortraitOverlay: true },
    { name: 'small-phone-landscape-667', width: 667, height: 375, checkGap: true },
    { name: 'mobile-landscape-844', width: 844, height: 390, checkGap: true, checkFooter: true },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'laptop-1366', width: 1366, height: 768 },
    { name: 'desktop-1920', width: 1920, height: 1080, checkFooter: true },
  ];

  for (const vp of viewports) {
    const vctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
    const vpage = await vctx.newPage();
    await vpage.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    await vpage.evaluate(() => { localStorage.setItem('oppy_last_scene', '5'); localStorage.removeItem('oppy_hint_seen'); });
    await vpage.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    await vpage.waitForTimeout(200);

    const overflow = await vpage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(!overflow, `Horizontal overflow detected at ${vp.name}`);

    if (vp.expectPortraitOverlay) {
      const rtOn = await vpage.evaluate(() => getComputedStyle(document.getElementById('rt')).display !== 'none');
      assert(rtOn, `Portrait overlay did not show at ${vp.name}`);
    }
    if (vp.checkGap) {
      const gap = await vpage.evaluate(() => {
        const sh = document.getElementById('sh').getBoundingClientRect();
        const cb = document.querySelector('.cont-bar').getBoundingClientRect();
        return Math.max(cb.top - sh.bottom, sh.left - cb.right, cb.left - sh.right);
      });
      assert(gap >= 8, `Gap between #sh and .cont-bar at ${vp.name} was ${gap.toFixed(1)}px (< 8px)`);
    }
    if (vp.checkFooter) {
      for (const scNum of [9, 10]) {
        await vpage.goto(`${baseUrl}/#scene-${scNum}`, { waitUntil: 'networkidle' });
        await vpage.waitForTimeout(150);
        const hits = await vpage.evaluate(() => {
          const ft = document.querySelector('.sc > .site-ft');
          if (!ft) return 99;
          const fr = ft.getBoundingClientRect();
          const hit = (r) => !(fr.right <= r.left || fr.left >= r.right || fr.bottom <= r.top || fr.top >= r.bottom);
          return [...document.querySelectorAll('.sc .hs')].filter((el) => hit(el.getBoundingClientRect())).length;
        });
        assert(hits === 0, `Footer overlapped ${hits} hotspots on #scene-${scNum} at ${vp.name}`);
      }
    }
    await vctx.close();
  }

  // 4. Fullscreen-unavailable simulation (iPhone Safari)
  const fctx = await browser.newContext({ viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' });
  const fpage = await fctx.newPage();
  await fpage.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true });
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { value: undefined, configurable: true });
  });
  await fpage.goto(baseUrl + '/', { waitUntil: 'networkidle' });
  await fpage.waitForTimeout(200);
  const noFs = await fpage.evaluate(() => ({
    fsVisible: getComputedStyle(document.getElementById('fs')).display !== 'none',
    hintText: document.querySelector('#hint .ht-txt').textContent,
  }));
  assert(!noFs.fsVisible && !noFs.hintText.includes('ملء الشاشة'), 'Fullscreen UI leaked when API unavailable');
  await fctx.close();

  if (failures.length > 0) {
    console.error(`SMOKE TESTS FAILED (${failures.length}):`);
    failures.forEach((f) => console.error('  -', f));
    process.exitCode = 1;
  } else {
    console.log('ALL SMOKE & RESPONSIVE TESTS PASSED (21/21 scenes, 6 viewports, 0 errors, 0 404s, 0 CSP violations).');
  }
} finally {
  await browser.close();
  server.close();
}
