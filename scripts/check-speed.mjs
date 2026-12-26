// Lighthouse on the served build, mobile settings, one page at a time so the numbers are fair.
//   node scripts/check-speed.mjs [path ...]      (needs Google Chrome installed)
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { serve } from './serve.mjs';

const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['', 'dinner-menu/', 'take-out-menu/', 'gallery/'];
const server = await serve();
const chrome = await launch({ chromeFlags: ['--headless=new'] });
let failed = 0;

for (const path of paths) {
  const { lhr } = await lighthouse(server.url + path, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
  const score = (k) => Math.round(lhr.categories[k].score * 100);
  const lcp = lhr.audits['largest-contentful-paint'].numericValue / 1000;
  const cls = lhr.audits['cumulative-layout-shift'].numericValue;
  const tbt = lhr.audits['total-blocking-time'].numericValue;
  const pass = score('performance') >= 90 && score('accessibility') >= 95 && lcp < 2.5 && cls < 0.1;
  if (!pass) failed++;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${(path || 'home').padEnd(20)} perf ${score('performance')}  a11y ${score('accessibility')}  best ${score('best-practices')}  seo ${score('seo')}  LCP ${lcp.toFixed(2)}s  CLS ${cls.toFixed(3)}  TBT ${Math.round(tbt)}ms  ${Math.round(lhr.audits['total-byte-weight'].numericValue / 1024)}KB`);
  const weak = Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && !['informative', 'notApplicable', 'manual'].includes(a.scoreDisplayMode));
  if (weak.length) console.log(`     below 0.9: ${weak.map((a) => `${a.id}${a.displayValue ? ` (${a.displayValue})` : ''}`).join(', ')}`);
}
await chrome.kill();
server.close();
process.exit(failed ? 1 : 0);
