#!/usr/bin/env node
/**
 * check_env.mjs — Cross-platform prerequisite check for story-shorts-studio.
 */
import { execFileSync } from 'node:child_process';
import { loadChromium } from './lib-browser.mjs';

const rows = [];
const check = (name, ok, detail, fix = '') => rows.push({ name, ok, detail, fix });

const major = parseInt(process.versions.node.split('.')[0], 10);
check('Node.js (>=18)', major >= 18, `v${process.versions.node}`, 'Install Node.js LTS from https://nodejs.org/');

for (const bin of ['ffmpeg', 'ffprobe']) {
  try {
    const out = execFileSync(bin, ['-version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).split('\n')[0].trim();
    check(bin, true, out);
  } catch {
    check(bin, false, 'Not found on PATH', 'Install FFmpeg (winget install Gyan.FFmpeg / brew install ffmpeg)');
  }
}

let pyCmd = null;
for (const cmd of ['python', 'python3', 'py']) {
  try {
    const args = cmd === 'py' ? ['-3', '--version'] : ['--version'];
    const out = execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    if (out.toLowerCase().includes('python 3')) {
      pyCmd = cmd;
      check('Python 3', true, `${cmd}: ${out}`);
      break;
    }
  } catch {}
}
if (!pyCmd) check('Python 3', false, 'Not found on PATH', 'Install Python 3.10+');

try {
  const chromium = await loadChromium();
  let b, detail;
  try { b = await chromium.launch({ channel: 'chrome' }); detail = 'Chrome channel launched cleanly'; }
  catch { b = await chromium.launch(); detail = 'Playwright Chromium launched cleanly'; }
  await b.close();
  check('Playwright + Browser', true, detail);
} catch (e) {
  check('Playwright + Browser', false, e.message.split('\n')[0], 'Run: npm install playwright-core && npx playwright install chromium (or install Chrome)');
}

if (pyCmd) {
  const pyArgs = cmd => (pyCmd === 'py' ? ['-3', '-c', cmd] : ['-c', cmd]);
  try {
    const res = execFileSync(pyCmd, pyArgs(
      "import importlib.util as u; print(','.join(m for m in ('pypdf','fitz','pdfplumber','kokoro_onnx') if u.find_spec(m)))"
    ), { encoding: 'utf8' }).trim();
    check('Optional Python extras', true, res || 'none (stdlib .txt/.md/.csv/.json/.docx work without extras)');
  } catch {}
}

let anyFailed = false;
for (const r of rows) {
  console.log(`${r.ok ? '[PASS]' : '[FAIL]'} ${r.name}: ${r.detail}`);
  if (!r.ok) {
    anyFailed = true;
    console.log(`       Fix -> ${r.fix}`);
  }
}
process.exit(anyFailed ? 1 : 0);
