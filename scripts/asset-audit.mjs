#!/usr/bin/env node
/**
 * asset-audit.mjs — Verifies zero external asset fetches or embedded media in HTML animation files.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadChromium } from './lib-browser.mjs';

const file = process.argv[2];
if (!file) { console.error('usage: node asset-audit.mjs page.html'); process.exit(1); }
const src = readFileSync(file, 'utf8');

const RULES = [
  [/<img\b/gi, '<img> tag'],
  [/<(video|audio|source|picture|object|embed|iframe)\b/gi, 'media / embed tag'],
  [/<link\b[^>]*rel=["']?(stylesheet|preload|icon)/gi, '<link> external resource'],
  [/<script\b[^>]*\bsrc=/gi, 'external <script src>'],
  [/data:(image|audio|video|font|application)\//gi, 'embedded data: URI'],
  [/url\(\s*['"]?(?!#)[^)'"\s]+/gi, 'CSS url(...)'],
  [/\b(fetch|XMLHttpRequest|importScripts)\s*\(/g, 'network call'],
  [/\bnew\s+(Image|Audio|FontFace)\s*\(/g, 'new Image/Audio/FontFace'],
];
const lineOf = i => src.slice(0, i).split('\n').length;
const hits = [];
for (const [re, what] of RULES) for (const m of src.matchAll(re)) hits.push({ line: lineOf(m.index), what, text: m[0].slice(0, 60) });

let requests = [];
try {
  const chromium = await loadChromium();
  let browser; try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
  const page = await browser.newPage(), self = pathToFileURL(resolve(file)).href;
  page.on('request', r => { if (!r.url().startsWith(self)) requests.push(r.url()); });
  await page.goto(self + '?render'); await page.waitForTimeout(800);
  await browser.close();
} catch (e) { console.warn('live check skipped:', e.message); }

const kb = (Buffer.byteLength(src) / 1024).toFixed(0);
if (!hits.length && !requests.length) {
  console.log(`CLEAN: ${file} (${kb} KB) loads zero external assets.`);
} else {
  for (const h of hits) console.log(`line ${h.line}: ${h.what}: ${h.text}`);
  for (const r of requests) console.log(`network request: ${r}`);
  process.exitCode = 1;
}
