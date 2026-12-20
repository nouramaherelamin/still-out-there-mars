#!/usr/bin/env node
/**
 * Syncs the canonical site URL from SITE_URL env var or site.config.json
 * into static files that crawlers/social scrapers read directly
 * (index.html, robots.txt, sitemap.xml).
 *
 * Fails loudly when VERCEL_ENV=production and the URL is still a placeholder.
 *
 * Usage:
 *   node scripts/sync-site-url.mjs
 *   SITE_URL=https://still-out-there.vercel.app node scripts/sync-site-url.mjs
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const configPath = resolve(root, 'site.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));

const rawUrl = (process.env.SITE_URL || config.siteUrl || '').trim();
if (!rawUrl || !/^https?:\/\/[^/\s]+/i.test(rawUrl)) {
  console.error(`Invalid siteUrl: "${rawUrl}". Expected an http(s) origin like https://example.vercel.app`);
  process.exit(1);
}

const isPlaceholder = /YOUR-REAL-DOMAIN|YOUR-DOMAIN/i.test(rawUrl);
if (isPlaceholder && process.env.VERCEL_ENV === 'production') {
  console.error(
    `ERROR: Refusing production build with placeholder siteUrl ("${rawUrl}").\n` +
    `Set SITE_URL in Vercel Environment Variables or update site.config.json before deploying to production.`
  );
  process.exit(1);
}
if (isPlaceholder) {
  console.warn(`WARN: siteUrl is still a placeholder ("${rawUrl}"). OK for local/preview, blocked in Vercel production.`);
}

const siteUrl = rawUrl.replace(/\/+$/, '');

function updateFile(relPath, replacer) {
  const fullPath = resolve(root, relPath);
  if (!existsSync(fullPath)) return false;
  const before = readFileSync(fullPath, 'utf8');
  const after = replacer(before);
  if (after !== before) {
    writeFileSync(fullPath, after, 'utf8');
    console.log(`Updated ${relPath} -> ${siteUrl}`);
    return true;
  }
  console.log(`Unchanged ${relPath} (already ${siteUrl})`);
  return false;
}

updateFile('index.html', (html) =>
  html
    .replace(
      /(<link\s+rel="canonical"\s+href=")[^"]*(")/i,
      `$1${siteUrl}/$2`
    )
    .replace(
      /(<meta\s+property="og:url"\s+content=")[^"]*(")/i,
      `$1${siteUrl}/$2`
    )
    .replace(
      /(<meta\s+property="og:image"\s+content=")[^"]*\/assets\/og\.jpg(")/i,
      `$1${siteUrl}/assets/og.jpg$2`
    )
    .replace(
      /(<meta\s+name="twitter:image"\s+content=")[^"]*\/assets\/og\.jpg(")/i,
      `$1${siteUrl}/assets/og.jpg$2`
    )
    .replace(
      /("url":\s*")(?!https?:\/\/(?:www\.|science\.)?nasa\.gov)https?:\/\/[^"]+(")/g,
      `$1${siteUrl}/$2`
    )
    .replace(
      /("image":\s*")https?:\/\/[^"]+\/assets\/og\.jpg(")/g,
      `$1${siteUrl}/assets/og.jpg$2`
    )
);

updateFile('robots.txt', (txt) =>
  txt.replace(/^(Sitemap:\s*)https?:\/\/[^\s]+/im, `$1${siteUrl}/sitemap.xml`)
);

updateFile('sitemap.xml', (xml) =>
  xml.replace(/(<loc>)https?:\/\/[^<]+(<\/loc>)/gi, `$1${siteUrl}/$2`)
);
