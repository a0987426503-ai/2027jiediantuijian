import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS_ROOT = 'D:\\公司赞助';
const TARGET_NAME = '2027jiediantuijian.mom';
const DIST = path.join(ROOT, 'dist');
const PLAN_PATH = path.join(ROOT, 'src', 'data', 'articles-plan.json');
const BRANDS_PATH = path.join(ROOT, 'src', 'data', 'brands.json');
const HOME_FAQ_PATH = path.join(ROOT, 'src', 'data', 'home-faqs.json');
const REPORT_PATH =
  'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\963c7ac5-9100-462e-9fa2-ac6dbaf14cce\\scratch\\task0204_originality_report.json';

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'pagefind' || e.name === '_astro') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.isFile() && e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function cleanText(s) {
  return s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function bigrams(str) {
  const s = str.toLowerCase().replace(/[\s\-_｜|：:，,。.?？!！/()（）[\]【】「」·、]+/g, '');
  const set = new Set();
  for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
  return set;
}

function dice(a, b) {
  const sa = bigrams(a);
  const sb = bigrams(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return (2 * inter) / (sa.size + sb.size);
}

// Keep exact minimal mandatory shared facts exclusion from TASK 01 baseline
function get8Grams(text, excludeFacts = false, extraFactTokens = []) {
  let clean = text;
  if (excludeFacts) {
    clean = clean
      .replace(/https?:\/\/[^\s"'<>]+/gi, '§')
      .replace(/(环球梯|大佬云|云界线|神行加速|榴莲云|闪电鼠|闪跃|极连云|光速云|光年梯|梯子云|可信云|浪网|暮光加速|快狸|边缘节点|飞V|速界|隐形人|灵动云)/g, '§')
      .replace(/(j5VBUvw0|HQ66|iDcKeUkn|sds88|Iz1GlCVa|dly88|6Y9vSMcc|yjx888|MsZP3u7G|ll88|6tQ7zHUc|sx0077|bXTk7wDp|shanyue|jwCMOvQO|JLY888|E0h6nk90|AMM|PQhPFDhO|GNT80|Sp0UiVhB|sFKkfEYs|kxy80|eX0eW9FH|JSEqkYiV|e0cAmK7F|kl888|mLLL6h6F|xk808|gpjPGyNB|kcoensXG|sujie888|eoNgb3g7|RpGCuoDH|swbl1100)/g, '§')
      .replace(/(Clash Verge Rev|Clash Meta|Clash for Windows|Quantumult X|Shadowrocket|sing-box|OpenClash|Mihomo|FlClash|v2rayNG|v2rayN|Hiddify|Karing|Stash|Surge|OpenWrt|NekoBox|VLESS|Trojan|Hysteria2|Shadowsocks|IEPL|IPLC|BGP|nofollow sponsored noopener noreferrer|含推广链接，通过链接注册可能为本站带来佣金)/gi, '§');

    for (const token of extraFactTokens) {
      if (token && token.length >= 3) {
        clean = clean.split(token).join('§');
      }
    }
    clean = clean.replace(/(?:¥\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:元|GB|TB)(?:\/月|\/年)?)/gi, '§');
  }

  const segments = clean.split('§');
  const grams = [];
  for (const seg of segments) {
    const normalized = seg.replace(/[\s\p{P}\p{S}]+/gu, '').toLowerCase();
    for (let i = 0; i <= normalized.length - 8; i++) {
      grams.push(normalized.slice(i, i + 8));
    }
  }
  return grams;
}

const corpusDirs = fs.readdirSync(CORPUS_ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== TARGET_NAME && fs.existsSync(path.join(CORPUS_ROOT, d.name, 'dist')))
  .map((d) => d.name)
  .sort();

console.log(`Loaded ${corpusDirs.length} historical dist blogs as read-only baseline.`);

const corpusTitles = [];
const corpusFaqQuestions = new Set();
// 32-bit unsigned bitmask per 8-gram to pinpoint top similar historical site accurately
const corpus8Grams = new Map();

for (let siteIdx = 0; siteIdx < corpusDirs.length; siteIdx++) {
  const site = corpusDirs[siteIdx];
  const bit = (1 << siteIdx) >>> 0;
  const files = walkHtml(path.join(CORPUS_ROOT, site, 'dist'));
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    const tMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    corpusTitles.push({
      site,
      title: tMatch ? cleanText(tMatch[1]) : '',
      h1: h1Match ? cleanText(h1Match[1]) : '',
    });

    const lds = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
    for (const s of lds) {
      try {
        const obj = JSON.parse(s.replace(/<script[^>]*>|<\/script>/gi, '').trim());
        const stack = Array.isArray(obj) ? [...obj] : [obj];
        while (stack.length) {
          const cur = stack.pop();
          if (!cur || typeof cur !== 'object') continue;
          if (cur['@graph']) stack.push(...cur['@graph']);
          if (cur['@type'] === 'FAQPage' && Array.isArray(cur.mainEntity)) {
            for (const q of cur.mainEntity) if (q?.name) corpusFaqQuestions.add(cleanText(String(q.name)));
          }
        }
      } catch {}
    }

    const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
    const bodyText = cleanText(mainMatch ? mainMatch[0] : html);
    for (const g of get8Grams(bodyText, false)) {
      corpus8Grams.set(g, ((corpus8Grams.get(g) || 0) | bit) >>> 0);
    }
  }
}

// 1. Verify 200 planned titles against 32-site titles
const planData = JSON.parse(fs.readFileSync(PLAN_PATH, 'utf8'));
const histTitleSet = new Set(corpusTitles.flatMap((x) => [x.title, x.h1]).filter(Boolean));
let exactTitleHits = 0;
let highSimHits = 0;
let maxPlanSim = 0;
for (const p of planData.plans) {
  if (histTitleSet.has(p.title)) exactTitleHits++;
  let best = 0;
  for (const h of corpusTitles) {
    const s = Math.max(dice(p.title, h.title), dice(p.title, h.h1));
    if (s > best) best = s;
  }
  if (best > maxPlanSim) maxPlanSim = best;
  if (best >= 0.55) highSimHits++;
}

// 2. Verify all 410 FAQs (home 10 + brands 200 + TASK 02-01 200) against 16,006 historical FAQs
const brandsData = JSON.parse(fs.readFileSync(BRANDS_PATH, 'utf8'));
const homeFaqs = JSON.parse(fs.readFileSync(HOME_FAQ_PATH, 'utf8'));
const planNamesFactTokens = [
  ...brandsData.brands.flatMap((b) => b.plans.map((p) => p.name)),
  ...brandsData.brands.map((b) => {
    try { return new URL(b.affiliateUrl).hostname; } catch { return ''; }
  }),
  ...brandsData.brands.map((b) => {
    try { return b.officialUrl ? new URL(b.officialUrl).hostname : ''; } catch { return ''; }
  }),
].filter(Boolean).sort((a, b) => b.length - a.length);

// Collect built indexable pages
const ourFiles = walkHtml(DIST).filter((f) => {
  const rel = path.relative(DIST, f).replace(/\\/g, '/');
  return !rel.startsWith('tiaozhuan/') && !rel.startsWith('chaxun/') && rel !== '404.html';
});

let totalRawGrams = 0;
let hitRawGrams = 0;
let totalSubstantiveGrams = 0;
let hitSubstantiveGrams = 0;
const pageMetrics = [];
const articleReports = [];
const builtArticleFaqs = [];
const articleBodyTexts = [];

for (const f of ourFiles) {
  const rel = '/' + path.relative(DIST, f).replace(/\\/g, '/').replace(/index\.html$/, '');
  const html = fs.readFileSync(f, 'utf8');
  const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[0] : html;
  const text = cleanText(mainHtml);

  const rawGrams = get8Grams(text, false);
  const rawHit = rawGrams.filter((g) => corpus8Grams.has(g)).length;
  totalRawGrams += rawGrams.length;
  hitRawGrams += rawHit;

  const subGrams = get8Grams(text, true, planNamesFactTokens);
  const siteCounts = new Array(corpusDirs.length).fill(0);
  let subHit = 0;
  for (const g of subGrams) {
    const mask = corpus8Grams.get(g);
    if (mask) {
      subHit++;
      for (let i = 0; i < corpusDirs.length; i++) {
        if ((mask & (1 << i)) !== 0) siteCounts[i]++;
      }
    }
  }
  totalSubstantiveGrams += subGrams.length;
  hitSubstantiveGrams += subHit;

  const subPct = subGrams.length ? (subHit / subGrams.length) * 100 : 0;
  const rawPct = rawGrams.length ? (rawHit / rawGrams.length) * 100 : 0;
  pageMetrics.push({ rel, rawPct: Number(rawPct.toFixed(2)), subPct: Number(subPct.toFixed(2)), len: text.length });

  if (rel.startsWith('/jiedian-wenzhang/') && rel !== '/jiedian-wenzhang/') {
    // Per-site highest match
    let topSiteIdx = 0;
    let topSiteCount = 0;
    for (let i = 0; i < siteCounts.length; i++) {
      if (siteCounts[i] > topSiteCount) {
        topSiteCount = siteCounts[i];
        topSiteIdx = i;
      }
    }
    const topHistoricalSite = corpusDirs[topSiteIdx];
    const topHistoricalSitePct = subGrams.length ? Number(((topSiteCount / subGrams.length) * 100).toFixed(2)) : 0;

    // Paragraph-level highest match inside .jd27-article-body / .jd27-answer-box / .jd27-faq-answer
    const pMatches = [...mainHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => cleanText(m[1]))
      .filter((p) => p.length >= 25);

    let topPara = { snippet: '', subPct: 0, hits: 0, total: 0 };
    const proseParagraphs = [];
    for (const p of pMatches) {
      const pg = get8Grams(p, true, planNamesFactTokens);
      if (pg.length === 0) continue;
      const ph = pg.filter((g) => corpus8Grams.has(g)).length;
      const pp = Number(((ph / pg.length) * 100).toFixed(2));
      if (pp > topPara.subPct || (pp === topPara.subPct && ph > topPara.hits)) {
        topPara = {
          snippet: p.slice(0, 72) + (p.length > 72 ? '…' : ''),
          subPct: pp,
          hits: ph,
          total: pg.length,
        };
      }
    }

    const bodySecMatch = mainHtml.match(/<div[^>]*class=["'][^"']*jd27-article-body[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*(?:<!--|\s*<section)/i);
    const bodyOnlyHtml = bodySecMatch ? bodySecMatch[1] : mainHtml;
    const bodyParagraphs = [...bodyOnlyHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => cleanText(m[1]))
      .filter((p) => p.length >= 20);
    proseParagraphs.push(...bodyParagraphs);

    // Also compute authored-only (body + FAQ answers + answerFirst, excluding shared SSOT plan chrome)
    const answerFirstMatch = mainHtml.match(/<section[^>]*class=["'][^"']*jd27-answer-box[^"']*["'][^>]*>([\s\S]*?)<\/section>/i);
    const answerFirstText = answerFirstMatch ? cleanText(answerFirstMatch[1]) : '';
    const bodyOnlyText = cleanText(bodyOnlyHtml);

    // Article FAQs
    const faqMatches = [
      ...mainHtml.matchAll(/<h3[^>]*class=["'][^"']*jd27-faq-q[^"']*["'][^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*class=["'][^"']*jd27-faq-answer[^"']*["'][^>]*>([\s\S]*?)<\/p>/gi),
    ];
    for (const m of faqMatches) {
      builtArticleFaqs.push({
        rel,
        question: cleanText(m[1]).replace(/^Q\d+\.\s*/, '').trim(),
        answer: cleanText(m[2]).trim(),
      });
    }
    const faqText = faqMatches.map((m) => `${cleanText(m[1])} ${cleanText(m[2])}`).join(' ');
    const authoredText = `${answerFirstText} ${bodyOnlyText} ${faqText}`;
    const authoredGrams = get8Grams(authoredText, true, planNamesFactTokens);

    const planItem = planData.plans.find((p) => p.targetUrl === rel);
    articleReports.push({
      id: planItem ? planItem.id : 0,
      batch: planItem ? planItem.batch : '',
      slug: planItem ? planItem.slug : rel,
      rel,
      title: planItem ? planItem.title : '',
      charLen: text.length,
      rawTotal: rawGrams.length,
      rawHits: rawHit,
      rawPct: Number(rawPct.toFixed(2)),
      subTotal: subGrams.length,
      subHits: subHit,
      subPct: Number(subPct.toFixed(2)),
      topHistoricalSite,
      topHistoricalSiteHits: topSiteCount,
      topHistoricalSitePct,
      topParagraph: topPara,
    });

    articleBodyTexts.push({
      id: planItem ? planItem.id : 0,
      batch: planItem ? planItem.batch : '',
      rel,
      gramsSet: new Set(subGrams),
      authoredGramsSet: new Set(authoredGrams),
      bodyParagraphs: proseParagraphs,
    });
  }
}

articleReports.sort((a, b) => a.id - b.id);
articleBodyTexts.sort((a, b) => a.id - b.id);

// Pairwise inter-article duplication among all 40 published articles (780 pairs)
// Plus segmented stats: batch0202 internal (190 pairs) and batch0202 vs batch0201 cross-batch (400 pairs)
const pairComparisons = [];
let exactParagraphDupes = 0;
const paraOwner = new Map();
for (const a of articleBodyTexts) {
  for (const p of a.bodyParagraphs) {
    if (paraOwner.has(p) && paraOwner.get(p) !== a.id) {
      exactParagraphDupes++;
    } else {
      paraOwner.set(p, a.id);
    }
  }
}
for (let i = 0; i < articleBodyTexts.length; i++) {
  for (let j = i + 1; j < articleBodyTexts.length; j++) {
    const A = articleBodyTexts[i];
    const B = articleBodyTexts[j];
    const [smaller, larger] = A.gramsSet.size <= B.gramsSet.size ? [A.gramsSet, B.gramsSet] : [B.gramsSet, A.gramsSet];
    let inter = 0;
    for (const g of smaller) if (larger.has(g)) inter++;
    const containPct = smaller.size ? Number(((inter / smaller.size) * 100).toFixed(2)) : 0;

    const [aSmall, aLarge] =
      A.authoredGramsSet.size <= B.authoredGramsSet.size
        ? [A.authoredGramsSet, B.authoredGramsSet]
        : [B.authoredGramsSet, A.authoredGramsSet];
    let authInter = 0;
    for (const g of aSmall) if (aLarge.has(g)) authInter++;
    const authoredPct = aSmall.size ? Number(((authInter / aSmall.size) * 100).toFixed(2)) : 0;

    pairComparisons.push({
      pair: `#${A.id} vs #${B.id}`,
      batchA: A.batch,
      batchB: B.batch,
      overlapPct: containPct,
      sharedGrams: inter,
      authoredOverlapPct: authoredPct,
      authoredSharedGrams: authInter,
    });
  }
}
pairComparisons.sort((a, b) => b.overlapPct - a.overlapPct);
const avgInterArticlePct = pairComparisons.length
  ? Number((pairComparisons.reduce((s, p) => s + p.overlapPct, 0) / pairComparisons.length).toFixed(2))
  : 0;
const maxInterArticlePct = pairComparisons.length ? pairComparisons[0].overlapPct : 0;

const b2InternalPairs = pairComparisons.filter((p) => p.batchA === 'TASK 02-02' && p.batchB === 'TASK 02-02');
const b2VsB1Pairs = pairComparisons.filter(
  (p) => (p.batchA === 'TASK 02-02' && p.batchB === 'TASK 02-01') || (p.batchA === 'TASK 02-01' && p.batchB === 'TASK 02-02')
);
const b3InternalPairs = pairComparisons.filter((p) => p.batchA === 'TASK 02-03' && p.batchB === 'TASK 02-03');
const b3VsEarlierPairs = pairComparisons.filter(
  (p) =>
    (p.batchA === 'TASK 02-03' && (p.batchB === 'TASK 02-01' || p.batchB === 'TASK 02-02')) ||
    ((p.batchA === 'TASK 02-01' || p.batchA === 'TASK 02-02') && p.batchB === 'TASK 02-03')
);
const b4InternalPairs = pairComparisons.filter((p) => p.batchA === 'TASK 02-04' && p.batchB === 'TASK 02-04');
const b4VsEarlierPairs = pairComparisons.filter(
  (p) =>
    (p.batchA === 'TASK 02-04' && (p.batchB === 'TASK 02-01' || p.batchB === 'TASK 02-02' || p.batchB === 'TASK 02-03')) ||
    ((p.batchA === 'TASK 02-01' || p.batchA === 'TASK 02-02' || p.batchA === 'TASK 02-03') && p.batchB === 'TASK 02-04')
);
const summarizePairs = (arr) => {
  const byAuthored = [...arr].sort((a, b) => b.authoredOverlapPct - a.authoredOverlapPct);
  return {
    pairsChecked: arr.length,
    avgFullPagePct: arr.length ? Number((arr.reduce((s, p) => s + p.overlapPct, 0) / arr.length).toFixed(2)) : 0,
    maxFullPagePct: arr.length ? arr[0].overlapPct : 0,
    avgAuthoredPct: arr.length ? Number((arr.reduce((s, p) => s + p.authoredOverlapPct, 0) / arr.length).toFixed(2)) : 0,
    maxAuthoredPct: byAuthored.length ? byAuthored[0].authoredOverlapPct : 0,
    top5FullPage: arr.slice(0, 5),
    top5Authored: byAuthored.slice(0, 5),
  };
};
const b2InternalSummary = summarizePairs(b2InternalPairs);
const b2VsB1Summary = summarizePairs(b2VsB1Pairs);
const b3InternalSummary = summarizePairs(b3InternalPairs);
const b3VsEarlierSummary = summarizePairs(b3VsEarlierPairs);
const b4InternalSummary = summarizePairs(b4InternalPairs);
const b4VsEarlierSummary = summarizePairs(b4VsEarlierPairs);

// FAQs check against 16,006 historical FAQs (10 home + 200 brand + 2,000 article = 2,210)
const all2210Faqs = [...homeFaqs, ...brandsData.brands.flatMap((b) => b.faqs), ...builtArticleFaqs];
const faqCollisions = all2210Faqs.filter((f) => corpusFaqQuestions.has(f.question.trim()));

const siteRawPct = totalRawGrams ? (hitRawGrams / totalRawGrams) * 100 : 0;
const siteSubPct = totalSubstantiveGrams ? (hitSubstantiveGrams / totalSubstantiveGrams) * 100 : 0;
const homeMetric = pageMetrics.find((m) => m.rel === '/');
const over5 = pageMetrics.filter((m) => m.subPct > 5);
const articlesOver5 = articleReports.filter((a) => a.subPct > 5);

const summarizeBatch = (list) => ({
  count: list.length,
  avgRawPct: list.length ? Number((list.reduce((s, a) => s + a.rawPct, 0) / list.length).toFixed(2)) : 0,
  avgSubPct: list.length ? Number((list.reduce((s, a) => s + a.subPct, 0) / list.length).toFixed(2)) : 0,
  articlesOver5Pct: list.filter((a) => a.subPct > 5).length,
  maxArticleSubPct: Math.max(...list.map((a) => a.subPct), 0),
  minArticleSubPct: Math.min(...list.map((a) => a.subPct), 0),
});
const batch1Reports = articleReports.filter((a) => a.batch === 'TASK 02-01');
const batch2Reports = articleReports.filter((a) => a.batch === 'TASK 02-02');
const batch3Reports = articleReports.filter((a) => a.batch === 'TASK 02-03');
const batch4Reports = articleReports.filter((a) => a.batch === 'TASK 02-04');
const batch0201Summary = summarizeBatch(batch1Reports);
const batch0202Summary = summarizeBatch(batch2Reports);
const batch0203Summary = summarizeBatch(batch3Reports);
const batch0204Summary = summarizeBatch(batch4Reports);
const topOverlap = [...pageMetrics].sort((a, b) => b.subPct - a.subPct).slice(0, 12);

const fullReport = {
  generatedAt: new Date().toISOString(),
  corpus: {
    sites: corpusDirs.length,
    titles: corpusTitles.length,
    uniqueFaqs: corpusFaqQuestions.size,
    eightGrams: corpus8Grams.size,
  },
  homepageMetric: homeMetric,
  siteWideIndexable: {
    pagesCount: ourFiles.length,
    rawPct: Number(siteRawPct.toFixed(2)),
    subPct: Number(siteSubPct.toFixed(2)),
    pagesOver5Pct: over5.length,
    top12Pages: topOverlap,
  },
  batch0201Summary,
  batch0202Summary,
  batch0203Summary,
  batch0204Summary,
  interArticleDuplication: {
    all200PairsChecked: pairComparisons.length,
    exactParagraphDupes,
    avgContainmentSubPct: avgInterArticlePct,
    maxContainmentSubPct: maxInterArticlePct,
    top5ClosestPairsAll200: pairComparisons.slice(0, 5),
    batch0202Internal190Pairs: b2InternalSummary,
    batch0202Vs0201Cross400Pairs: b2VsB1Summary,
    batch0203Internal4950Pairs: b3InternalSummary,
    batch0203VsEarlier4000Pairs: b3VsEarlierSummary,
    batch0204Internal1770Pairs: b4InternalSummary,
    batch0204VsEarlier8400Pairs: b4VsEarlierSummary,
  },
  faq2210CrossSiteCheck: {
    totalFaqsChecked: all2210Faqs.length,
    historicalExactQuestionCollisions: faqCollisions.length,
  },
  planned200TitlesCheck: {
    exactCollisions: exactTitleHits,
    highSimGe055: highSimHits,
    maxDice: Number(maxPlanSim.toFixed(4)),
  },
  articles: articleReports,
};

fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
fs.writeFileSync(REPORT_PATH, JSON.stringify(fullReport, null, 2), 'utf8');

console.log('--- 32-BLOG ORIGINALITY & CROSS-BATCH REPORT (FULL 200 ARTICLES: TASK 02-01..02-04) ---');
console.log(`Historical Corpus: ${corpusDirs.length} sites, ${corpusTitles.length} titles, ${corpusFaqQuestions.size} unique FAQs, ${corpus8Grams.size} 8-grams`);
console.log(`Homepage (/): rawPct=${homeMetric?.rawPct}%, subPct=${homeMetric?.subPct}%, len=${homeMetric?.len}`);
console.log(`Site-wide (${ourFiles.length} indexable): raw8GramOverlap=${siteRawPct.toFixed(2)}%, substantive8GramOverlap=${siteSubPct.toFixed(2)}%, pagesOver5Pct=${over5.length}`);
console.log(`TASK 02-01 Batch (20 articles): avgRawPct=${batch0201Summary.avgRawPct}%, avgSubPct=${batch0201Summary.avgSubPct}%, maxArticleSubPct=${batch0201Summary.maxArticleSubPct}%`);
console.log(`TASK 02-02 Batch (20 articles): avgRawPct=${batch0202Summary.avgRawPct}%, avgSubPct=${batch0202Summary.avgSubPct}%, maxArticleSubPct=${batch0202Summary.maxArticleSubPct}%`);
console.log(`TASK 02-03 Batch (100 articles): avgRawPct=${batch0203Summary.avgRawPct}%, avgSubPct=${batch0203Summary.avgSubPct}%, maxArticleSubPct=${batch0203Summary.maxArticleSubPct}%`);
console.log(`TASK 02-04 Batch (60 articles): avgRawPct=${batch0204Summary.avgRawPct}%, avgSubPct=${batch0204Summary.avgSubPct}%, articlesOver5Pct=${batch0204Summary.articlesOver5Pct}, maxArticleSubPct=${batch0204Summary.maxArticleSubPct}%`);
console.log(`Inter-Article All 200 (${pairComparisons.length} pairs): exactParagraphDupes=${exactParagraphDupes}, avgOverlap=${avgInterArticlePct}%, maxOverlap=${maxInterArticlePct}%`);
console.log(`Batch4 Internal (1770 pairs): avgFull=${b4InternalSummary.avgFullPagePct}%, maxFull=${b4InternalSummary.maxFullPagePct}%, avgAuthored=${b4InternalSummary.avgAuthoredPct}%, maxAuthored=${b4InternalSummary.maxAuthoredPct}%`);
console.log(`Batch4 vs Batch1+2+3 Cross (8400 pairs): avgFull=${b4VsEarlierSummary.avgFullPagePct}%, maxFull=${b4VsEarlierSummary.maxFullPagePct}%, avgAuthored=${b4VsEarlierSummary.avgAuthoredPct}%, maxAuthored=${b4VsEarlierSummary.maxAuthoredPct}%`);
console.log(`2210 FAQs vs 16006 historical FAQs: exactQuestionCollisions=${faqCollisions.length}`);
console.log(`200 Planned Titles: exactCollisions=${exactTitleHits}, highSim(>=0.55)=${highSimHits}, maxDice=${maxPlanSim.toFixed(4)}`);
console.log(`Detailed per-article report saved to: ${REPORT_PATH}`);

if (
  corpusDirs.length !== 32 ||
  articleReports.length !== 200 ||
  batch0201Summary.count !== 20 ||
  batch0202Summary.count !== 20 ||
  batch0203Summary.count !== 100 ||
  batch0204Summary.count !== 60 ||
  exactTitleHits > 0 ||
  highSimHits > 0 ||
  faqCollisions.length > 0 ||
  exactParagraphDupes > 0 ||
  siteSubPct > 5 ||
  batch0204Summary.avgSubPct > 5 ||
  over5.length > 0 ||
  articlesOver5.length > 0 ||
  (homeMetric && homeMetric.subPct > 3.5)
) {
  console.error('ORIGINALITY BASELINE GATE FAILED');
  process.exit(1);
}
console.log('ORIGINALITY BASELINE GATE PASSED');
