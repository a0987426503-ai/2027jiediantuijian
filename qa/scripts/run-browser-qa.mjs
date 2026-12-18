import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const CSS_PATH = path.join(ROOT, 'src', 'styles', 'global.css');
const PLAN_PATH = path.join(ROOT, 'src', 'data', 'articles-plan.json');

// Assert no global overflow-x: hidden mask in global.css
const globalCss = fs.readFileSync(CSS_PATH, 'utf8');
if (/(?:html|body)\s*\{[^}]*overflow-x\s*:\s*hidden/i.test(globalCss)) {
  console.error('[FAIL] Prohibited global overflow-x: hidden found on html/body in global.css');
  process.exit(1);
}

function parseHeadersFile() {
  const raw = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
  const globalHeaders = {};
  let inGlobal = false;
  for (const line of raw.split(/\r?\n/)) {
    if (line.trim() === '/*') { inGlobal = true; continue; }
    if (line.trim().startsWith('/') && line.trim() !== '/*') { inGlobal = false; continue; }
    if (inGlobal && line.includes(':')) {
      const idx = line.indexOf(':');
      globalHeaders[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  }
  return globalHeaders;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const globalHeaders = parseHeadersFile();

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST, urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  } else if (!fs.existsSync(filePath)) {
    const asDir = path.join(filePath, 'index.html');
    if (fs.existsSync(asDir)) filePath = asDir;
    else {
      res.writeHead(404, { ...globalHeaders, 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(path.join(DIST, '404.html')));
      return;
    }
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { ...globalHeaders, 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (!fs.existsSync(chromePath)) {
  console.error('Chrome executable not found at', chromePath);
  process.exit(1);
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const planData = JSON.parse(fs.readFileSync(PLAN_PATH, 'utf8'));
const publishedArticleRoutes = planData.plans
  .filter((p) => p.batch === 'TASK 02-01' || p.batch === 'TASK 02-02' || p.batch === 'TASK 02-03' || p.batch === 'TASK 02-04')
  .map((p) => p.targetUrl);

const baseRoutes = [
  '/',
  '/jichang-bangdan/',
  '/huanqiuti-zhuanqu/',
  '/jichang-minglu/',
  '/jichang-minglu/huanqiuti/',
  '/jichang-minglu/shandianshu/',
  '/jichang-minglu/guangsuyun/',
  '/jiedian-zhuanti/',
  '/jiedian-zhuanti/diyu-jiedian/',
  '/jiedian-wenzhang/',
  '/duizhao-tai/',
  '/suanjia-gongju/',
  '/wenda-ku/',
  '/fangfa-yanzheng/',
  '/tuiguang-shuoming/',
  '/guanyu-women/',
  '/mianze-yinsi/',
  '/chaxun/',
  '/tiaozhuan/shandianshu/',
];

const routes = [...baseRoutes, ...publishedArticleRoutes];

const viewports = [
  { name: 'narrow-320', width: 320, height: 640 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'wide-1920', width: 1920, height: 1080 },
];

const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const errors = [];

try {
  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const CONCURRENCY = 4;
    const queue = [...routes];
    const workers = Array.from({ length: CONCURRENCY }, async () => {
      const page = await context.newPage();
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`[console.error @ ${vp.name}] ${msg.text()}`);
      });
      page.on('pageerror', (err) => {
        errors.push(`[pageerror @ ${vp.name}] ${err.message}`);
      });
      while (queue.length > 0) {
        const r = queue.shift();
        if (!r) break;
        await page.goto(`${baseUrl}${r}`, { waitUntil: r === '/chaxun/' ? 'networkidle' : 'load' });
        const check = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          const h1 = document.querySelector('h1');
          const h1Rect = h1 ? h1.getBoundingClientRect() : null;
          const footer = document.querySelector('footer');
          const footerText = footer ? footer.innerText : '';
          return {
            overflow,
            h1Text: h1 ? h1.textContent?.trim() : '',
            h1Visible: Boolean(h1Rect && h1Rect.width > 0 && h1Rect.height > 0),
            hasSwbl: footerText.includes('@swbl1100'),
            hasRss: /\bRSS\b|rss\.xml/i.test(document.body.innerText),
            hasSm: /网站地图|站点地图|\bsitemap\b/i.test(document.body.innerText),
          };
        });
        if (check.overflow > 0) errors.push(`[OVERFLOW ${check.overflow}px] ${r} @ ${vp.name}`);
        if (!check.h1Visible || !check.h1Text) errors.push(`[H1 MISSING/HIDDEN] ${r} @ ${vp.name}`);
        if (!check.hasSwbl) errors.push(`[MISSING @swbl1100 IN FOOTER] ${r} @ ${vp.name}`);
        if (check.hasRss || check.hasSm) errors.push(`[FOREGROUND RSS/SM LEAK] ${r} @ ${vp.name}`);
      }
      await page.close();
    });
    await Promise.all(workers);
    await context.close();
  }

  // Interactive & CSP + Pagefind WASM + Article checks
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[interactive console.error] ${msg.text()}`);
  });
  page.on('pageerror', (err) => {
    errors.push(`[interactive pageerror] ${err.message}`);
  });

  // 1. Homepage copy & rank filter
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('[data-copy-text="HQ66"]');
  let toastVisible = 0;
  try {
    await page.locator('#jd27-toast.is-visible').waitFor({ state: 'visible', timeout: 2000 });
    toastVisible = await page.locator('#jd27-toast.is-visible').count();
  } catch {
    toastVisible = 0;
  }
  if (toastVisible !== 1) errors.push('[INTERACTION FAIL] Copy button toast did not appear');
  await page.click('[data-rank-filter="trojan"]');
  const visibleRows = await page.locator('[data-brand-row]:visible').count();
  if (visibleRows !== 3) errors.push(`[INTERACTION FAIL] Trojan filter expected 3 rows, got ${visibleRows}`);

  // 2. Calculator
  await page.goto(`${baseUrl}/suanjia-gongju/`, { waitUntil: 'networkidle' });
  await page.fill('#calc-price', '96');
  await page.fill('#calc-gb', '60');
  await page.selectOption('#calc-cycle', 'annual');
  const unitText = await page.locator('#calc-out-unit').textContent();
  if (!unitText?.includes('0.133')) errors.push(`[CALC FAIL] Expected ¥0.133, got ${unitText}`);

  // 3. 1v1 Compare
  await page.goto(`${baseUrl}/duizhao-tai/`, { waitUntil: 'networkidle' });
  await page.selectOption('#cmp-brand-b', 'shandianshu');
  const cmpText = await page.locator('#cmp-result').textContent();
  if (!cmpText?.includes('闪电鼠') || !cmpText?.includes('sds88')) errors.push('[COMPARE FAIL] Shandianshu sds88 not rendered');

  // 4. Pagefind WASM under real CSP _headers: brand AND new TASK 02-01 article keyword
  await page.goto(`${baseUrl}/chaxun/`, { waitUntil: 'networkidle' });
  const input = page.locator('.pagefind-ui__search-input');
  await input.waitFor({ state: 'visible', timeout: 5000 });
  await input.fill('闪电鼠');
  await page.locator('.pagefind-ui__result-link').first().waitFor({ state: 'visible', timeout: 5000 });
  const resCount = await page.locator('.pagefind-ui__result-link').count();
  if (resCount < 1) errors.push('[PAGEFIND FAIL] Zero results for "闪电鼠" under real CSP');

  await input.fill('圣何塞');
  await page.locator('.pagefind-ui__result-link[href*="us-west-vs-us-east"]').first().waitFor({ state: 'visible', timeout: 5000 });
  const artHits = await page.locator('.pagefind-ui__result-link[href*="/jiedian-wenzhang/"]').count();
  if (artHits < 1) errors.push('[PAGEFIND ARTICLE FAIL] Batch 1 article not indexed in Pagefind search for "圣何塞"');

  await input.fill('法兰克福');
  await page.locator('.pagefind-ui__result-link[href*="uk-de-nl-european-node-selection"]').first().waitFor({ state: 'visible', timeout: 5000 });
  const art2Hits = await page.locator('.pagefind-ui__result-link[href*="uk-de-nl-european-node-selection"]').count();
  if (art2Hits < 1) errors.push('[PAGEFIND BATCH 2 FAIL] Batch 2 article not indexed in Pagefind search for "法兰克福"');

  await input.fill('阿什本');
  await page.locator('.pagefind-ui__result-link[href*="us-east-ashburn-virginia-cloud-access"]').first().waitFor({ state: 'visible', timeout: 5000 });
  const art3aHits = await page.locator('.pagefind-ui__result-link[href*="us-east-ashburn-virginia-cloud-access"]').count();
  if (art3aHits < 1) errors.push('[PAGEFIND BATCH 3 FAIL] Batch 3 #045 article not indexed in Pagefind search for "阿什本"');

  await input.fill('透明直购');
  await page.locator('.pagefind-ui__result-link[href*="no-coupon-transparent-brands-review"]').first().waitFor({ state: 'visible', timeout: 5000 });
  const art3bHits = await page.locator('.pagefind-ui__result-link[href*="no-coupon-transparent-brands-review"]').count();
  if (art3bHits < 1) errors.push('[PAGEFIND BATCH 3 FAIL] Batch 3 #127 article not indexed in Pagefind search for "透明直购"');

  await input.fill('SoftBank');
  await page.locator('.pagefind-ui__result-link[href*="japan-iij-vs-softbank-congestion-hours"]').first().waitFor({ state: 'visible', timeout: 5000 });
  const art4aHits = await page.locator('.pagefind-ui__result-link[href*="japan-iij-vs-softbank-congestion-hours"]').count();
  if (art4aHits < 1) errors.push('[PAGEFIND BATCH 4 FAIL] Batch 4 #141 article not indexed in Pagefind search for "SoftBank"');

  await input.fill('全景选型');
  await page.locator('.pagefind-ui__result-link[href*="yearly-review-of-20-core-airports-matrix"]').first().waitFor({ state: 'visible', timeout: 5000 });
  const art4bHits = await page.locator('.pagefind-ui__result-link[href*="yearly-review-of-20-core-airports-matrix"]').count();
  if (art4bHits < 1) errors.push('[PAGEFIND BATCH 4 FAIL] Batch 4 #200 article not indexed in Pagefind search for "全景选型"');

  // 5. Article interactive & 320px code block containment check
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('#jd27-menu-toggle');
  const drawerOpen = await page.locator('#jd27-mobile-drawer.is-open').count();
  if (drawerOpen !== 1) errors.push('[MOBILE DRAWER FAIL] Drawer did not open at 320px');

  await page.goto(`${baseUrl}/jiedian-wenzhang/ai-coding-and-llm-node-isolation/`, { waitUntil: 'networkidle' });
  const art320Overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (art320Overflow > 0) errors.push(`[ARTICLE 320PX CODE/LAYOUT OVERFLOW ${art320Overflow}px]`);

  await page.goto(`${baseUrl}/jiedian-wenzhang/openwrt-openclash-router-node-dispatch/`, { waitUntil: 'networkidle' });
  const art2320Overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (art2320Overflow > 0) errors.push(`[BATCH2 ARTICLE 320PX CODE/LAYOUT OVERFLOW ${art2320Overflow}px]`);

  await page.goto(`${baseUrl}/jiedian-wenzhang/huanqiuti-vs-dalaoyun-node-and-tier/`, { waitUntil: 'networkidle' });
  const art3320Overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (art3320Overflow > 0) errors.push(`[BATCH3 ARTICLE 320PX LAYOUT OVERFLOW ${art3320Overflow}px]`);

  await page.goto(`${baseUrl}/jiedian-wenzhang/yearly-review-of-20-core-airports-matrix/`, { waitUntil: 'networkidle' });
  const art4320Overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (art4320Overflow > 0) errors.push(`[BATCH4 CAPSTONE #200 320PX LAYOUT OVERFLOW ${art4320Overflow}px]`);

  await ctx.close();
} finally {
  await browser.close();
  server.close();
}

console.log(
  `Browser QA complete: ${routes.length} routes (${baseRoutes.length} core + ${publishedArticleRoutes.length} articles) × ${viewports.length} viewports (${routes.length * viewports.length} combinations) + 14 interactive & CSP Pagefind WASM tests.`
);
if (errors.length > 0) {
  for (const e of errors) console.error(e);
  process.exit(1);
}
console.log('ALL BROWSER QA & CSP TESTS PASSED (0 errors, 0 overflow)');
