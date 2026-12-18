import brandsData from '../data/brands.json';
import hqSsot from '../data/huanqiuti-ssot.json';
import lockData from '../data/rankings.lock.json';
import homeFaqs from '../data/home-faqs.json';
import articlesPlanData from '../data/articles-plan.json';
import historicalIsolation from '../data/historical-23-isolation.json';

export interface PlanItem {
  id: string;
  name: string;
  billingType: 'monthly' | 'annual' | 'onetime' | 'custom' | string;
  priceCny: number;
  trafficGb: number;
  resetCycle: string;
  unitPriceNote?: string;
  status?: string;
  sourceRef?: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  hanziCount: number;
}

export interface BrandRecord {
  rank: number;
  rankRule: string;
  slug: string;
  name: string;
  shortCode: string;
  officialUrl: string | null;
  affiliateUrl: string;
  inviteCode: string;
  couponCode: string | null;
  lineType: string;
  protocols: string[];
  nodeProfile: string;
  scenarios: string[];
  minPriceCny: number;
  lowestMonthlyPriceCny: number | null;
  referenceAsOf: string;
  plans: PlanItem[];
  faqs: FaqEntry[];
}

export const RANKINGS_LOCK = lockData;
export const HUANQIUTI_SSOT = hqSsot;
export const HOME_FAQS = homeFaqs as Array<{ id: string; question: string; answer: string }>;
export const HISTORICAL_ISOLATION = historicalIsolation;
export const ARTICLES_PLAN = articlesPlanData;

const lockRankMap = new Map(lockData.rankings.map((r) => [r.slug, r]));

export const BRANDS: BrandRecord[] = (brandsData.brands as BrandRecord[])
  .map((b) => {
    const locked = lockRankMap.get(b.slug);
    if (!locked) {
      throw new Error(`Brand "${b.slug}" missing from rankings.lock.json`);
    }
    const plans = b.slug === 'huanqiuti' ? (hqSsot.plans as PlanItem[]) : b.plans;
    return {
      ...b,
      rank: locked.rank,
      rankRule: locked.rule,
      plans,
    };
  })
  .sort((a, b) => a.rank - b.rank);

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return BRANDS.find((b) => b.slug === slug);
}

export function formatBillingType(billingType: string): string {
  switch (billingType) {
    case 'monthly':
      return '月缴型';
    case 'annual':
      return '年缴月配型';
    case 'onetime':
      return '买断无期限型';
    case 'custom':
      return '全年总额池';
    default:
      return billingType;
  }
}

export function formatResetPolicy(plan: PlanItem): string {
  switch (plan.billingType) {
    case 'monthly':
      return `每计费月自动回满 ${plan.trafficGb} GB（跨月不累积）`;
    case 'annual':
      return `按年签发，每自然月配发 ${plan.trafficGb} GB（年度总计 ${plan.trafficGb * 12} GB）`;
    case 'onetime':
      return `一次性购入 ${plan.trafficGb} GB 额度，跨月不清空余额`;
    case 'custom':
      return `签约年度内自由支取 ${plan.trafficGb} GB 总额，免除单月限制`;
    default:
      return plan.resetCycle;
  }
}

export function calcEffectiveGbPrice(plan: PlanItem): string {
  const totalGb =
    plan.billingType === 'annual' ? plan.trafficGb * 12 : plan.trafficGb;
  if (!totalGb || totalGb <= 0) return '—';
  const perGb = plan.priceCny / totalGb;
  return `¥${perGb.toFixed(3)}/GB`;
}

export function getRankBadgeText(rule: string): string {
  switch (rule) {
    case 'fixed_rank_1':
      return '榜首常驻席';
    case 'fixed_rank_2':
      return '次席直定梯队';
    case 'fixed_rank_3':
      return '季席直定梯队';
    case 'persisted_random_4_to_6':
      return '中段轮排锁存';
    case 'fixed_rank_7':
      return '七席直定梯队';
    case 'fixed_rank_8':
      return '八席直定梯队';
    case 'fixed_rank_9':
      return '九席直定梯队';
    default:
      return '长尾锁存序列';
  }
}
