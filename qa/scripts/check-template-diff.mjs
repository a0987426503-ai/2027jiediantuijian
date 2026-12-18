import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS_ROOT = 'D:\\公司赞助';
const TARGET_NAME = '2027jiediantuijian.mom';
const DIST = path.join(ROOT, 'dist');

function jaccard(a, b) {
  const sa = new Set(a);
  const sb = new Set(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / (sa.size + sb.size - inter);
}

function extractFingerprint(distDir) {
  const indexPath = path.join(distDir, 'index.html');
  const html = fs.readFileSync(indexPath, 'utf8');
  const classes = new Set();
  for (const m of html.matchAll(/class=["']([^"']+)["']/gi)) {
    for (const c of m[1].split(/\s+/)) {
      if (c && !/^(flex|grid|gap-|p-|px-|py-|m-|mt-|mb-|text-|bg-|border-|rounded|w-|h-|max-w|min-|items-|justify-|hidden|block|inline)/.test(c)) {
        classes.add(c);
      }
    }
  }
  const routes = new Set();
  for (const e of fs.readdirSync(distDir, { withFileTypes: true })) {
    if (e.isDirectory() && e.name !== '_astro' && e.name !== 'pagefind') routes.add(e.name);
  }
  const cssDir = path.join(distDir, '_astro');
  const colorTokens = new Set();
  if (fs.existsSync(cssDir)) {
    for (const f of fs.readdirSync(cssDir).filter((x) => x.endsWith('.css')).slice(0, 4)) {
      const css = fs.readFileSync(path.join(cssDir, f), 'utf8');
      for (const m of css.matchAll(/--[a-z0-9-]+:\s*#[0-9a-f]{3,8}/gi)) {
        colorTokens.add(m[0].toLowerCase().replace(/\s+/g, ''));
      }
    }
  }
  return { classes, routes, colorTokens };
}

const ourFp = extractFingerprint(DIST);
const corpusDirs = fs.readdirSync(CORPUS_ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== TARGET_NAME && fs.existsSync(path.join(CORPUS_ROOT, d.name, 'dist')))
  .map((d) => d.name)
  .sort();

let maxCombinedSim = 0;
let maxSite = '';
const perSite = [];

for (const site of corpusDirs) {
  const fp = extractFingerprint(path.join(CORPUS_ROOT, site, 'dist'));
  const classSim = jaccard(ourFp.classes, fp.classes);
  const routeSim = jaccard(ourFp.routes, fp.routes);
  const colorSim = jaccard(ourFp.colorTokens, fp.colorTokens);
  const combined = (classSim * 0.45 + routeSim * 0.35 + colorSim * 0.2) * 100;
  perSite.push({ site, combinedPct: Number(combined.toFixed(2)), classSim: Number((classSim * 100).toFixed(2)), routeSim: Number((routeSim * 100).toFixed(2)), colorSim: Number((colorSim * 100).toFixed(2)) });
  if (combined > maxCombinedSim) {
    maxCombinedSim = combined;
    maxSite = site;
  }
}

perSite.sort((a, b) => b.combinedPct - a.combinedPct);
console.log(`Template/Visual Fingerprint Baseline vs ${corpusDirs.length} historical sites:`);
console.log(`Our CSS classes=${ourFp.classes.size}, Top-level routes=${ourFp.routes.size}, Color tokens=${ourFp.colorTokens.size}`);
console.log(`Max combined similarity: ${maxCombinedSim.toFixed(2)}% (vs ${maxSite})`);
console.log('Top 5 closest sites:', JSON.stringify(perSite.slice(0, 5)));

if (corpusDirs.length !== 32 || maxCombinedSim > 5) {
  console.error('TEMPLATE INDEPENDENCE GATE FAILED (>5%)');
  process.exit(1);
}
console.log('TEMPLATE INDEPENDENCE GATE PASSED (<=5.00%)');
