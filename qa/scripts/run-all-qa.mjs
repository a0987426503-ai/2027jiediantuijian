import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const DATA_DIR = path.join(ROOT, 'src', 'data');

const failures = [];
const checks = [];
function assert(cond, name, detail = '') {
  if (cond) {
    checks.push(`[PASS] ${name}${detail ? ' — ' + detail : ''}`);
  } else {
    failures.push(`[FAIL] ${name}${detail ? ' — ' + detail : ''}`);
  }
}

function walkFiles(dir, extFilter, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '_astro' || e.name === 'pagefind') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, extFilter, out);
    else if (e.isFile() && (!extFilter || extFilter(p))) out.push(p);
  }
  return out;
}

function countHanzi(s) {
  return (s.match(/[\u4e00-\u9fff]/g) || []).length;
}

function cleanTags(s) {
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

const lock = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'rankings.lock.json'), 'utf8'));
const hqSsot = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'huanqiuti-ssot.json'), 'utf8'));
const brandsFile = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'brands.json'), 'utf8'));
const homeFaqs = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'home-faqs.json'), 'utf8'));
const planFile = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'articles-plan.json'), 'utf8'));
const isolation = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'historical-23-isolation.json'), 'utf8'));

// 1. Brands & Ranking lock & Huanqiuti SSOT & Shandianshu update
assert(brandsFile.brands.length === 20, '20家现役核心品牌总数', `实际=${brandsFile.brands.length}`);
assert(brandsFile.totalPlans === 78, '全站归档参考套餐总数', `实际=${brandsFile.totalPlans}`);
assert(hqSsot.plans.length === 10, '环球梯SSOT现售套餐数', `实际=${hqSsot.plans.length}`);
assert(hqSsot.lowestMonthlyPriceCny === 19, '环球梯最低月付门槛', `实际=¥${hqSsot.lowestMonthlyPriceCny}`);

const r = lock.rankings;
assert(r.length === 20, '排名锁数量=20');
assert(r[0]?.slug === 'huanqiuti' && r[0]?.rank === 1, '排名锁第1名=环球梯');
assert(r[1]?.slug === 'dalaoyun' && r[1]?.rank === 2, '排名锁第2名=大佬云');
assert(r[2]?.slug === 'yunjixiexian' && r[2]?.rank === 3, '排名锁第3名=云界线');
const g46 = r.slice(3, 6).map((x) => x.slug).sort();
assert(JSON.stringify(g46) === JSON.stringify(['liulianyun', 'shandianshu', 'shenxingjiasu']), '第4–6名仅含神行/榴莲/闪电鼠');
assert(r[6]?.slug === 'shanyue' && r[6]?.rank === 7, '排名锁第7名=闪跃');
assert(r[7]?.slug === 'jilianyun' && r[7]?.rank === 8, '排名锁第8名=极连云');
assert(r[8]?.slug === 'guangsuyun' && r[8]?.rank === 9, '排名锁第9名=光速云');

const sds = brandsFile.brands.find((b) => b.slug === 'shandianshu');
assert(
  sds && sds.affiliateUrl === 'https://ppsvip01.shandianshuaff.com/#/?code=iDcKeUkn' && sds.inviteCode === 'iDcKeUkn' && sds.couponCode === 'sds88',
  '闪电鼠最新推广链接/邀请码/优惠码核验',
  `${sds?.affiliateUrl} / ${sds?.couponCode}`
);

for (const histName of isolation.historicalOnlyExclusiveNames) {
  assert(!brandsFile.brands.some((b) => b.name === histName), `隔离历史23家独有品牌: ${histName}`);
}

const allowedAffiliateUrls = new Set(brandsFile.brands.map((b) => b.affiliateUrl));

// 2. 200-Article Plan & TASK 02-01 + 02-02 + 02-03 + 02-04 Final Batch Lock check
assert(planFile.totalPlanned === 200 && planFile.plans.length === 200, '200篇文章规划总量=200');
assert(
  planFile.batchDistribution['TASK 02-01'] === 20 &&
    planFile.batchDistribution['TASK 02-02'] === 20 &&
    planFile.batchDistribution['TASK 02-03'] === 100 &&
    planFile.batchDistribution['TASK 02-04'] === 60,
  '20+20+100+60批次映射',
  JSON.stringify(planFile.batchDistribution)
);
const b1Plans = planFile.plans.filter((p) => p.batch === 'TASK 02-01');
const b2Plans = planFile.plans.filter((p) => p.batch === 'TASK 02-02');
const b3Plans = planFile.plans.filter((p) => p.batch === 'TASK 02-03');
const b4Plans = planFile.plans.filter((p) => p.batch === 'TASK 02-04');
const publishedPlans = [...b1Plans, ...b2Plans, ...b3Plans, ...b4Plans];
const restPlans = planFile.plans.filter((p) => p.status !== 'published');
assert(
  planFile.totalPublished === 200 &&
    planFile.remainingPlanned === 0 &&
    b1Plans.length === 20 &&
    b2Plans.length === 20 &&
    b3Plans.length === 100 &&
    b4Plans.length === 60 &&
    publishedPlans.every((p) => p.status === 'published') &&
    restPlans.length === 0,
  'TASK 02-01 + 02-02 + 02-03 + 02-04 全四批200篇精准完结且无剩余待产条目',
  `published=${planFile.totalPublished}, remainingPlanned=${planFile.remainingPlanned}, rest=${restPlans.length}`
);

const pTitles = new Set(planFile.plans.map((p) => p.title));
const pSlugs = new Set(planFile.plans.map((p) => p.slug));
const pKws = new Set(planFile.plans.map((p) => p.primaryKeyword));
assert(pTitles.size === 200 && pSlugs.size === 200 && pKws.size === 200, '200篇规划标题/Slug/主关键词零重复');

// 3. Scan dist/ HTML files
assert(fs.existsSync(DIST), 'dist构建目录存在');
const htmlFiles = walkFiles(DIST, (p) => p.endsWith('.html'));
assert(htmlFiles.length === 259, 'dist HTML页面数检查（59基础+200文章）', `总计=${htmlFiles.length}`);

const forbiddenSrcAndDist = ['QbLF8tjB', 'm28TvPVX', 'ace668811', 'TASK 02-', '待核实', '尚未核实', '资料缺失', '证据不足', '信息不完整', '无法确认', '待验证', '内部审核中'];
const banned15Regex = /(?:^|[^\d.])15\s*元(?![\d])/;
let frontRssHits = 0;
let frontSmHits = 0;
let tgSwblFooterHits = 0;
let oldTgHits = 0;
let ban15Hits = 0;
let forbiddenHits = [];
let sensitiveHits = [];
let outboundAffiliateErrors = [];
const titlesMap = new Map();
const indexableUrls = new Set();
const allExistingPaths = new Set();
let h1Errors = [];
let descOgErrors = [];
let canonicalErrors = [];
let faqParityErrors = [];
let articleRouteErrors = [];

const renderedArticleFaqs = [];

for (const file of htmlFiles) {
  const rel = '/' + path.relative(DIST, file).replace(/\\/g, '/');
  let urlPath = rel === '/index.html' ? '/' : rel.replace(/\/index\.html$/, '/');
  allExistingPaths.add(urlPath);
  if (rel === '/404.html') allExistingPaths.add('/404.html');

  const html = fs.readFileSync(file, 'utf8');
  const bodyMatch = html.match(/<body[\s\S]*?<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[0].replace(/<script[\s\S]*?<\/script>/gi, '') : html;
  const visibleText = cleanTags(bodyHtml);

  if (/\bRSS\b|rss\.xml|RSS订阅|RSS\s*Feed/i.test(visibleText) || /href=["'][^"']*rss/i.test(bodyHtml)) {
    frontRssHits++;
  }
  if (/网站地图|站点地图|\bsitemap\b/i.test(visibleText) || /href=["'][^"']*sitemap/i.test(bodyHtml)) {
    frontSmHits++;
  }

  const footerMatch = bodyHtml.match(/<footer[\s\S]*?<\/footer>/i);
  if (footerMatch && /@swbl1100/.test(footerMatch[0]) && /https:\/\/t\.me\/swbl1100/.test(footerMatch[0])) {
    tgSwblFooterHits++;
  }
  if (/ace668811/i.test(html)) oldTgHits++;
  if (banned15Regex.test(visibleText)) ban15Hits++;

  for (const fw of forbiddenSrcAndDist) {
    if (visibleText.includes(fw)) forbiddenHits.push(`${urlPath}:${fw}`);
  }
  if (/d:\\公司赞助|c:\\users\\|localhost:\d+/i.test(html)) {
    sensitiveHits.push(urlPath);
  }

  // External link compliance check
  const aTags = bodyHtml.match(/<a\b[^>]*href=["']https?:\/\/[^"']+["'][^>]*>/gi) || [];
  for (const tag of aTags) {
    const hrefM = tag.match(/href=["']([^"']+)["']/i);
    if (!hrefM) continue;
    const href = hrefM[1];
    if (
      href.startsWith('https://2027jiediantuijian.mom') ||
      href === 'https://t.me/swbl1100' ||
      href === 'https://gscloud.icu/'
    ) {
      continue;
    }
    if (!allowedAffiliateUrls.has(href)) {
      outboundAffiliateErrors.push(`${urlPath} unexpected external link: ${href}`);
    } else {
      const targetOk = /target=["']_blank["']/i.test(tag);
      const relM = tag.match(/rel=["']([^"']+)["']/i);
      const relTokens = relM ? relM[1].toLowerCase().split(/\s+/) : [];
      const relOk = ['nofollow', 'sponsored', 'noopener', 'noreferrer'].every((t) => relTokens.includes(t));
      if (!targetOk || !relOk) {
        outboundAffiliateErrors.push(`${urlPath} non-compliant affiliate attrs on ${href}`);
      }
    }
  }

  // Title & Meta & OG & Robots & Canonical & H1
  const robotsMatch = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i);
  const robotsVal = robotsMatch ? robotsMatch[1] : '';
  const isIndexable = !robotsVal.includes('noindex') && urlPath !== '/404.html';

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i);
  const ogDesc = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
  const ogUrl = html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']*)["']/i);
  const ogImg = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i);

  if (!descMatch?.[1]?.trim() || !ogTitle?.[1]?.trim() || !ogDesc?.[1]?.trim() || !ogUrl?.[1]?.trim() || !ogImg?.[1]?.trim()) {
    descOgErrors.push(urlPath);
  }

  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const canon = canonMatch ? canonMatch[1] : '';
  const expectedCanon = `https://2027jiediantuijian.mom${urlPath}`;
  if (canon !== expectedCanon) canonicalErrors.push(`${urlPath} -> ${canon} (expected ${expectedCanon})`);

  const h1Matches = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) || [];
  const h1Text = h1Matches.length === 1 ? cleanTags(h1Matches[0]) : '';
  if (h1Matches.length !== 1 || !h1Text) {
    h1Errors.push(`${urlPath} (h1 count=${h1Matches.length})`);
  }

  if (isIndexable) {
    indexableUrls.add(expectedCanon);
    if (!title) titlesMap.set(`EMPTY:${urlPath}`, urlPath);
    else {
      if (titlesMap.has(title)) {
        failures.push(`[FAIL] 重复HTML Title: "${title}" on ${urlPath} and ${titlesMap.get(title)}`);
      }
      titlesMap.set(title, urlPath);
    }
  }

  // Visible FAQ items & JSON-LD 1:1 parity (both question and answer text)
  const faqMatches = [
    ...bodyHtml.matchAll(
      /<article[^>]*class=["'][^"']*jd27-faq-item[^"']*["'][^>]*>[\s\S]*?<h3[^>]*class=["'][^"']*jd27-faq-q[^"']*["'][^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*class=["'][^"']*jd27-faq-answer[^"']*["'][^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/article>/gi
    ),
  ];
  const visFaqs = faqMatches.map((m) => ({
    q: cleanTags(m[1]).replace(/^Q\d+\.\s*/, '').trim(),
    a: cleanTags(m[2]).trim(),
  }));

  const ldScripts = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  let ldFaqs = [];
  let hasArticleLd = false;
  let articleHeadline = '';
  for (const s of ldScripts) {
    try {
      const obj = JSON.parse(s.replace(/<script[^>]*>|<\/script>/gi, '').trim());
      const stack = Array.isArray(obj) ? [...obj] : [obj];
      while (stack.length) {
        const cur = stack.pop();
        if (!cur || typeof cur !== 'object') continue;
        if (cur['@graph']) stack.push(...cur['@graph']);
        if (cur['@type'] === 'Article') {
          hasArticleLd = true;
          articleHeadline = String(cur.headline || '').trim();
        }
        if (cur['@type'] === 'FAQPage' && Array.isArray(cur.mainEntity)) {
          ldFaqs.push(
            ...cur.mainEntity.map((q) => ({
              q: String(q.name || '').trim(),
              a: String(q.acceptedAnswer?.text || '').trim(),
            }))
          );
        }
      }
    } catch (err) {
      failures.push(`[FAIL] JSON-LD解析错误 on ${urlPath}: ${err.message}`);
    }
  }
  if (ldFaqs.length > 0) {
    const qMatch = visFaqs.length === ldFaqs.length && visFaqs.every((v, i) => v.q === ldFaqs[i].q);
    const aMatch = visFaqs.length === ldFaqs.length && visFaqs.every((v, i) => v.a === ldFaqs[i].a);
    if (!qMatch || !aMatch) {
      faqParityErrors.push(`${urlPath}: vis=${visFaqs.length}, ld=${ldFaqs.length}, qMatch=${qMatch}, aMatch=${aMatch}`);
    }
  }

  // Per-article check
  if (urlPath.startsWith('/jiedian-wenzhang/') && urlPath !== '/jiedian-wenzhang/') {
    const planned = publishedPlans.find((p) => p.targetUrl === urlPath);
    if (!planned) {
      articleRouteErrors.push(`未授权规划文章出现在构建目录: ${urlPath}`);
    } else {
      if (h1Text !== planned.title) {
        articleRouteErrors.push(`${urlPath} H1与规划标题不符`);
      }
      if (!hasArticleLd || articleHeadline !== planned.title) {
        articleRouteErrors.push(`${urlPath} 缺少Article JSON-LD或headline不匹配`);
      }
      if (planned.batch === 'TASK 02-02' || planned.batch === 'TASK 02-03' || planned.batch === 'TASK 02-04') {
        const bodyMatch2 = html.match(/<div[^>]*class=["'][^"']*jd27-article-body[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*(?:<!--|\s*<section)/i);
        const secCount = bodyMatch2 ? (bodyMatch2[1].match(/<section\b/gi) || []).length : 0;
        if (secCount < 4) {
          articleRouteErrors.push(`${urlPath} ${planned.batch} 正文实质章节少于4节 (实际=${secCount})`);
        }
      }
      if (visFaqs.length !== 10 || ldFaqs.length !== 10) {
        articleRouteErrors.push(`${urlPath} FAQ数量非10条 (vis=${visFaqs.length}, ld=${ldFaqs.length})`);
      }
      for (const f of visFaqs) {
        renderedArticleFaqs.push({ urlPath, question: f.q, answer: f.a, hanzi: countHanzi(f.a) });
      }
    }
  }
}

// Verify all 200 TASK 02-01..02-04 articles exist in dist
for (const p of publishedPlans) {
  if (!allExistingPaths.has(p.targetUrl)) {
    articleRouteErrors.push(`缺少已发布文章静态页面: ${p.targetUrl}`);
  }
}
assert(articleRouteErrors.length === 0, 'TASK 02-01 + 02-02 + 02-03 + 02-04 共200篇独立文章路由/Title/H1/章节/JSON-LD校验', articleRouteErrors.join('; '));

// Verify ALL 2210 FAQs (10 home + 200 brand + 2000 article)
const allBaseFaqs = [...homeFaqs, ...brandsFile.brands.flatMap((b) => b.faqs)];
const all2210Faqs = [
  ...allBaseFaqs.map((f) => ({ source: 'base', question: f.question.trim(), answer: f.answer.trim(), hanzi: countHanzi(f.answer) })),
  ...renderedArticleFaqs.map((f) => ({ source: f.urlPath, question: f.question, answer: f.answer, hanzi: f.hanzi })),
];
const short2210 = all2210Faqs.filter((f) => f.hanzi < 50);
const qSet2210 = new Set(all2210Faqs.map((f) => f.question));
const aSet2210 = new Set(all2210Faqs.map((f) => f.answer));
assert(renderedArticleFaqs.length === 2000, '全四批200篇文章FAQ总数=2000', `实际=${renderedArticleFaqs.length}`);
assert(all2210Faqs.length === 2210, '全站总FAQ数=2210 (首页10+品牌200+文章2000)', `实际=${all2210Faqs.length}`);
assert(short2210.length === 0, '全站2210条FAQ答案全部>=50汉字', `不足50字=${short2210.length}`);
assert(qSet2210.size === 2210, '全站2210条FAQ题干零重复', `唯一=${qSet2210.size}/2210`);
assert(aSet2210.size === 2210, '全站2210条FAQ答案零重复', `唯一=${aSet2210.size}/2210`);

assert(frontRssHits === 0, '前台可见区域RSS零命中', `hits=${frontRssHits}`);
assert(frontSmHits === 0, '前台可见区域Sitemap/网站地图零命中', `hits=${frontSmHits}`);
assert(tgSwblFooterHits === htmlFiles.length, '全站页脚统一包含@swbl1100', `${tgSwblFooterHits}/${htmlFiles.length}`);
assert(oldTgHits === 0, '旧账号@ace668811零残留', `hits=${oldTgHits}`);
assert(ban15Hits === 0, '环球梯已取消15元套餐零残留', `hits=${ban15Hits}`);
assert(forbiddenHits.length === 0, '禁用词与旧推广码零残留', forbiddenHits.join(', '));
assert(sensitiveHits.length === 0, 'dist无本地路径/敏感泄露', sensitiveHits.join(', '));
assert(outboundAffiliateErrors.length === 0, '全站推广外链100%匹配SSOT及合规属性', outboundAffiliateErrors.join('; '));
assert(descOgErrors.length === 0, '全站Meta Description及OG标签完整', descOgErrors.join(', '));
assert(h1Errors.length === 0, '全站每页唯一非空H1', h1Errors.join(', '));
assert(canonicalErrors.length === 0, '全站Canonical与正式域名100%一致', canonicalErrors.join(', '));
assert(faqParityErrors.length === 0, '可见FAQ题干与答案与FAQPage JSON-LD 1:1一致', faqParityErrors.join(', '));

// Sitemap bidirectional set verification (37 base + 40 articles = 77)
const smIndexPath = path.join(DIST, 'sitemap-index.xml');
assert(fs.existsSync(smIndexPath), 'sitemap-index.xml 生成存在');
const smIndexXml = fs.readFileSync(smIndexPath, 'utf8');
const subLocs = [...smIndexXml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
assert(subLocs.length > 0, 'sitemap-index指向子地图', subLocs.join(', '));

const sitemapUrls = [];
for (const loc of subLocs) {
  const fileName = loc.replace('https://2027jiediantuijian.mom/', '');
  const subPath = path.join(DIST, fileName);
  assert(fs.existsSync(subPath), `子地图文件存在: ${fileName}`);
  if (fs.existsSync(subPath)) {
    const subXml = fs.readFileSync(subPath, 'utf8');
    const urls = [...subXml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
    sitemapUrls.push(...urls);
  }
}

const smSet = new Set(sitemapUrls);
const missingInSm = [...indexableUrls].filter((u) => !smSet.has(u));
const extraInSm = [...smSet].filter((u) => !indexableUrls.has(u));
const dupesInSm = sitemapUrls.length - smSet.size;
const badDomainInSm = sitemapUrls.filter((u) => !u.startsWith('https://2027jiediantuijian.mom/'));

assert(
  indexableUrls.size === 237 && smSet.size === 237 && missingInSm.length === 0 && extraInSm.length === 0 && dupesInSm === 0 && badDomainInSm.length === 0,
  'Sitemap双向集合100%核对（37基础+200文章=237）',
  `indexable=${indexableUrls.size}, sitemap=${smSet.size}, missing=${missingInSm.length}, extra=${extraInSm.length}, dupes=${dupesInSm}, badDomain=${badDomainInSm.length}`
);

// Internal links & Pagefind index checks
let brokenLinks = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const hrefs = [...html.matchAll(/href=["'](\/[^"'#?]+)/gi)].map((m) => m[1]);
  for (const h of hrefs) {
    if (h.startsWith('/_astro/') || h.startsWith('/pagefind/') || h === '/favicon.svg') continue;
    const norm = h.endsWith('/') || h.endsWith('.html') ? h : `${h}/`;
    if (!allExistingPaths.has(norm)) {
      brokenLinks.push(`${path.relative(DIST, file)} -> ${h}`);
    }
  }
}
assert(brokenLinks.length === 0, '站内内部链接零断链', brokenLinks.slice(0, 10).join('; '));
assert(fs.existsSync(path.join(DIST, 'pagefind', 'pagefind-ui.js')), 'Pagefind搜索索引产物生成完整');
assert(fs.existsSync(path.join(DIST, 'robots.txt')) && fs.existsSync(path.join(DIST, '_headers')) && fs.existsSync(path.join(DIST, '404.html')), 'robots.txt / _headers / 404.html 完整生成');

for (const line of checks) console.log(line);
for (const line of failures) console.error(line);
console.log(`\nQA SUMMARY: ${checks.length} passed, ${failures.length} failed.`);
if (failures.length > 0) process.exit(1);
