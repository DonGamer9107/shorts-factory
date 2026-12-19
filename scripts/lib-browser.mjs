/**
 * lib-browser.mjs — Shared Playwright Chromium resolver across project, HOME, NODE_PATH, and global npm folders.
 */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export async function loadChromium() {
  const candidates = [
    process.cwd(),
    join(homedir(), 'node_modules'),
    ...(process.env.NODE_PATH ? process.env.NODE_PATH.split(process.platform === 'win32' ? ';' : ':') : []),
  ];
  if (process.platform === 'win32' && process.env.APPDATA) {
    candidates.push(join(process.env.APPDATA, 'npm', 'node_modules'));
  } else {
    candidates.push('/usr/local/lib/node_modules', '/usr/lib/node_modules', '/opt/homebrew/lib/node_modules');
  }

  for (const name of ['playwright-core', 'playwright']) {
    try { return (await import(name)).chromium; } catch {}
    for (const base of candidates) {
      if (!base) continue;
      const mod = join(base.endsWith('node_modules') ? base : join(base, 'node_modules'), name);
      if (existsSync(mod)) {
        try { return createRequire(join(base, 'package.json'))(mod).chromium; } catch {}
      }
    }
  }
  throw new Error('playwright-core not found: run `npm install playwright-core` and install Chrome or `npx playwright install chromium`');
}
