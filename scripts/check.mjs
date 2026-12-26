// Builds, then runs every check. The parts do not depend on each other, so they run side by side.
//   npm run check            content, layout in two browsers, interactions, hours, fallbacks, accessibility
//   npm run check:speed      Lighthouse, on its own so nothing else skews the timings
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
execFileSync(process.execPath, [here('build.mjs')], { stdio: 'inherit' });

const PARTS = [
  ['check-content.mjs'],
  ['check-site.mjs', 'layout', 'chromium'],
  ['check-site.mjs', 'layout', 'webkit'],
  ['check-site.mjs', 'interact'],
  ['check-site.mjs', 'status'],
  ['check-site.mjs', 'fallback'],
  ['check-site.mjs', 'a11y'],
];

const results = await Promise.all(
  PARTS.map(
    ([script, ...args]) =>
      new Promise((resolve) => {
        execFile(process.execPath, [here(script), ...args], { maxBuffer: 1024 * 1024 * 16, timeout: 9 * 60 * 1000 }, (error, stdout, stderr) =>
          resolve({ name: [script, ...args].join(' '), ok: !error, output: `${stdout}${stderr}`.trim() }),
        );
      }),
  ),
);

for (const r of results) console.log(`\n== ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}\n${r.output}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} parts failed.` : `\nAll ${results.length} parts passed.`);
process.exit(failed ? 1 : 0);
