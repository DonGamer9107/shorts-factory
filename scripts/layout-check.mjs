#!/usr/bin/env node
/**
 * layout-check.mjs — Audits window.LAYOUT for overlapping text or partial hero occlusion.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadChromium } from './lib-browser.mjs';

const args = process.argv.slice(2), file = args[0];
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : Number(args[i + 1]); };
if (!file) { console.error('usage: node layout-check.mjs page.html [--every 0.1] [--min 4]'); process.exit(1); }
const EVERY = opt('--every', .1), MIN = opt('--min', 4);

const chromium = await loadChromium();
let browser; try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const page = await browser.newPage();
await page.goto(pathToFileURL(resolve(file)).href + '?render');
const { FRAMES, FPS } = await page.evaluate(() => ({ FRAMES: window.FRAMES, FPS: window.FPS }));
const frames = []; for (let t = 0; t * FPS < FRAMES; t += EVERY) frames.push(Math.round(t * FPS));
const layouts = await page.evaluate(fs => fs.map(f => { window.draw(f); return window.LAYOUT || null; }), frames);
await browser.close();
if (layouts.every(l => l === null)) { console.error('Missing window.LAYOUT: call claim(...) while drawing.'); process.exit(1); }

const inter = (a, b) => [Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)), Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))];
const inside = (a, b) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
const onScreen = a => a.x + a.w > 0 && a.y + a.h > 0 && a.x < 1e5 && a.w > 0 && a.h > 0;
const hits = new Map();
layouts.forEach((L, i) => {
  if (!L) return; const boxes = L.filter(onScreen);
  for (let p = 0; p < boxes.length; p++) for (let q = p + 1; q < boxes.length; q++) {
    const a = boxes[p], b = boxes[q]; if (a.kind !== 'text' && b.kind !== 'text') continue;
    const [ox, oy] = inter(a, b); if (ox < MIN || oy < MIN) continue;
    if (a.kind === 'text' && b.kind === 'keep' && inside(a, b)) continue;
    if (b.kind === 'text' && a.kind === 'keep' && inside(b, a)) continue;
    const key = `${a.id} × ${b.id}`; if (!hits.has(key)) hits.set(key, []); hits.get(key).push(frames[i] / FPS);
  }
});
if (!hits.size) { console.log(`CLEAN: no text collisions in ${frames.length} sampled frames (every ${EVERY}s).`); process.exit(0); }
const spans = ts => { const out = []; for (const t of ts) { const last = out[out.length - 1]; if (last && t - last[1] <= EVERY * 1.5) last[1] = t; else out.push([t, t]); } return out.map(([a, b]) => a === b ? `${a.toFixed(1)}s` : `${a.toFixed(1)}-${b.toFixed(1)}s`).join(', '); };
for (const [k, ts] of hits) console.log(`${k}: ${spans(ts)}`);
process.exitCode = 1;
