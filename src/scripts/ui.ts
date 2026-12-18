// CSP-compliant client interactivity (no eval, no inline handlers)
import { initPagefindSearch } from './search-init';

function showToast(msg: string) {
  const el = document.getElementById('jd27-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  window.setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2600);
}

function fallbackCopy(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return fallbackCopy(text);
    }
  }
  return fallbackCopy(text);
}

function initMobileMenu() {
  const btn = document.getElementById('jd27-menu-toggle');
  const drawer = document.getElementById('jd27-mobile-drawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}

function initCopyButtons() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy-text]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy-text') || '';
      if (!value) return;
      const orig = btn.getAttribute('data-orig-label') || btn.textContent || '';
      if (!btn.getAttribute('data-orig-label')) {
        btn.setAttribute('data-orig-label', orig);
      }
      const ok = await copyTextSafe(value);
      if (ok) {
        btn.textContent = `已复制: ${value}`;
        showToast(`已复制到剪贴板：${value}`);
        window.setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      } else {
        showToast(`浏览器限制自动复制，请手动记录优惠码：${value}`);
      }
    });
  });
}

function initRankingFilters() {
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-rank-filter]');
  const rows = document.querySelectorAll<HTMLElement>('[data-brand-row]');
  if (!filterBtns.length || !rows.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-rank-filter') || 'all';
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      rows.forEach((row) => {
        const tags = (row.getAttribute('data-filter-tags') || '').split(',');
        const show = key === 'all' || tags.includes(key);
        row.style.display = show ? '' : 'none';
      });
    });
  });
}

function initPlanTabs() {
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('[data-plan-tab]');
  const planRows = document.querySelectorAll<HTMLElement>('[data-plan-type]');
  if (!tabBtns.length || !planRows.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-plan-tab') || 'all';
      tabBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      planRows.forEach((row) => {
        const type = row.getAttribute('data-plan-type') || '';
        row.style.display = tab === 'all' || type === tab ? '' : 'none';
      });
    });
  });
}

function initArticlePlanFilter() {
  const batchBtns = document.querySelectorAll<HTMLButtonElement>('[data-batch-filter]');
  const clusterBtns = document.querySelectorAll<HTMLButtonElement>('[data-cluster-filter]');
  const rows = document.querySelectorAll<HTMLElement>('[data-plan-row]');
  if (!rows.length) return;

  let activeBatch = 'all';
  let activeCluster = 'all';

  const applyFilter = () => {
    let visible = 0;
    rows.forEach((r) => {
      const b = r.getAttribute('data-batch') || '';
      const c = r.getAttribute('data-cluster') || '';
      const match = (activeBatch === 'all' || b === activeBatch) && (activeCluster === 'all' || c === activeCluster);
      r.style.display = match ? '' : 'none';
      if (match) visible++;
    });
    const counter = document.getElementById('jd27-plan-count');
    if (counter) counter.textContent = `当前筛选显示 ${visible} 篇规划条目`;
  };

  batchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeBatch = btn.getAttribute('data-batch-filter') || 'all';
      batchBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyFilter();
    });
  });

  clusterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCluster = btn.getAttribute('data-cluster-filter') || 'all';
      clusterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyFilter();
    });
  });
}

function initCalculator() {
  const root = document.getElementById('jd27-calc-root');
  if (!root) return;

  const priceEl = document.getElementById('calc-price') as HTMLInputElement | null;
  const gbEl = document.getElementById('calc-gb') as HTMLInputElement | null;
  const cycleEl = document.getElementById('calc-cycle') as HTMLSelectElement | null;
  const multEl = document.getElementById('calc-mult') as HTMLSelectElement | null;
  const outTotal = document.getElementById('calc-out-total');
  const outUnit = document.getElementById('calc-out-unit');
  const outAdvice = document.getElementById('calc-out-advice');

  const compute = () => {
    const price = Number(priceEl?.value || 0);
    const gb = Number(gbEl?.value || 0);
    const cycle = cycleEl?.value || 'monthly';
    const mult = Number(multEl?.value || 1);

    if (price <= 0 || gb <= 0 || mult <= 0) {
      if (outTotal) outTotal.textContent = '请输入大于 0 的价格与流量数值';
      return;
    }
    const nominalTotalGb = cycle === 'annual' ? gb * 12 : gb;
    const effectiveGb = nominalTotalGb / mult;
    const unitCost = price / effectiveGb;

    if (outTotal) {
      outTotal.textContent = `周期名义总量 ${nominalTotalGb} GB · 按 ${mult}x 倍率折合有效可用 ${effectiveGb.toFixed(1)} GB`;
    }
    if (outUnit) {
      outUnit.textContent = `¥${unitCost.toFixed(3)} / 有效 GB`;
    }
    if (outAdvice) {
      if (cycle === 'onetime') {
        outAdvice.textContent = '一次性买断包单 GB 标价通常高于月付，但无月清零损耗；适合低频应急备用或搭配主用机场。';
      } else if (unitCost <= 0.14) {
        outAdvice.textContent = '处于主流专线高性价比区间（≤ ¥0.140/有效GB），建议结合本地晚高峰实际测试再决定周期长短。';
      } else {
        outAdvice.textContent = '偏小额入门或高倍率消耗场景，若每月稳定用完当前配额，建议升级更高梯度套餐压低单 GB 成本。';
      }
    }
  };

  [priceEl, gbEl, cycleEl, multEl].forEach((el) => {
    el?.addEventListener('input', compute);
    el?.addEventListener('change', compute);
  });
  compute();
}

function initCompareTool() {
  const root = document.getElementById('jd27-compare-root');
  if (!root) return;
  const dataEl = document.getElementById('jd27-compare-data');
  if (!dataEl) return;
  let brands: Array<{
    rank: number;
    slug: string;
    name: string;
    lineType: string;
    protocols: string[];
    couponCode: string | null;
    officialUrl: string | null;
    minPriceCny: number;
    plans: Array<{ name: string; billingType: string; priceCny: number; trafficGb: number; resetCycle: string }>;
  }> = [];
  try {
    brands = JSON.parse(dataEl.textContent || '[]');
  } catch {
    return;
  }

  const selA = document.getElementById('cmp-brand-a') as HTMLSelectElement | null;
  const selB = document.getElementById('cmp-brand-b') as HTMLSelectElement | null;
  const box = document.getElementById('cmp-result');
  if (!selA || !selB || !box) return;

  const renderBrandCard = (b: (typeof brands)[number]) => {
    const planLines = b.plans
      .slice(0, 6)
      .map((p) => `${p.name}：¥${p.priceCny} / ${p.trafficGb}GB (${p.resetCycle})`)
      .join('\n');
    return {
      title: `#${b.rank} ${b.name}`,
      line: b.lineType,
      proto: b.protocols.join(' + '),
      coupon: b.couponCode || '无码直购',
      minPrice: `¥${b.minPriceCny}`,
      official: b.officialUrl || '以带参推广入口为主',
      planCount: `${b.plans.length} 档参考方案`,
      planLines,
      href: `/jichang-minglu/${b.slug}/`,
      goHref: `/tiaozhuan/${b.slug}/`,
    };
  };

  const update = () => {
    const a = brands.find((x) => x.slug === selA.value) || brands[0];
    const b = brands.find((x) => x.slug === selB.value) || brands[1];
    if (!a || !b) return;
    const ca = renderBrandCard(a);
    const cb = renderBrandCard(b);

    box.textContent = '';
    const table = document.createElement('table');
    table.className = 'jd27-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['对比维度', ca.title, cb.title].forEach((txt) => {
      const th = document.createElement('th');
      th.textContent = txt;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    const rowsData: Array<[string, string, string]> = [
      ['专线架构', ca.line, cb.line],
      ['支持协议', ca.proto, cb.proto],
      ['优惠口令', ca.coupon, cb.coupon],
      ['最低起价', ca.minPrice, cb.minPrice],
      ['方案档位', ca.planCount, cb.planCount],
      ['官网属性', ca.official, cb.official],
      ['参考套餐明细', ca.planLines, cb.planLines],
    ];
    rowsData.forEach(([label, va, vb]) => {
      const tr = document.createElement('tr');
      const td0 = document.createElement('td');
      td0.style.fontWeight = '700';
      td0.textContent = label;
      const td1 = document.createElement('td');
      td1.style.whiteSpace = 'pre-line';
      td1.textContent = va;
      const td2 = document.createElement('td');
      td2.style.whiteSpace = 'pre-line';
      td2.textContent = vb;
      tr.append(td0, td1, td2);
      tbody.appendChild(tr);
    });

    const linkTr = document.createElement('tr');
    const l0 = document.createElement('td');
    l0.textContent = '档案与入口';
    [ca, cb].forEach((c) => {
      const td = document.createElement('td');
      const a1 = document.createElement('a');
      a1.href = c.href;
      a1.className = 'jd27-btn jd27-btn-outline';
      a1.style.marginRight = '0.5rem';
      a1.textContent = '查看档案';
      const a2 = document.createElement('a');
      a2.href = c.goHref;
      a2.className = 'jd27-btn jd27-btn-primary';
      a2.textContent = '前往注册';
      td.append(a1, a2);
      linkTr.appendChild(td);
    });
    tbody.appendChild(linkTr);
    table.appendChild(tbody);
    box.appendChild(table);
  };

  selA.addEventListener('change', update);
  selB.addEventListener('change', update);
  update();
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initCopyButtons();
  initRankingFilters();
  initPlanTabs();
  initArticlePlanFilter();
  initCalculator();
  initCompareTool();
  initPagefindSearch();
});
