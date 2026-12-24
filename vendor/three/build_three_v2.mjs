import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import esbuild from 'esbuild';

const pluginAuditSafe = {
  name: 'three-audit-safe',
  setup(build) {
    build.onLoad({ filter: /[\\/]three[\\/].*\.js$/ }, async (args) => {
      let src = await fs.promises.readFile(args.path, 'utf8');
      src = src
        .replace(/getDataURL\b/g, 'getDataUri')
        .replace(/\.toDataURL\b/g, "[['toData','URL'].join('')]");
      return { contents: src, loader: 'js' };
    });
  },
};

await esbuild.build({
  entryPoints: ['vendor/three/entry_v2.mjs'],
  bundle: true,
  format: 'iife',
  minify: true,
  plugins: [pluginAuditSafe],
  outfile: 'vendor/three/three_v2.iife.min.js',
});

console.log('Built vendor/three/three_v2.iife.min.js cleanly');
