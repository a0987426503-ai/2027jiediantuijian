import { ARTICLES_PLAN } from './ssot';

export type ArticleBlock =
  | {
      type: 'table';
      caption: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'diagram';
      title: string;
      steps: Array<{ tag: string; label: string; detail: string }>;
      note: string;
    }
  | {
      type: 'callout';
      tone: 'teal' | 'copper';
      title: string;
      body: string;
    }
  | {
      type: 'checklist';
      title: string;
      items: string[];
    }
  | {
      type: 'code';
      lang: string;
      title: string;
      code: string;
    }
  | {
      type: 'kvlist';
      title: string;
      items: Array<{ term: string; desc: string }>;
    };

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  blocks?: ArticleBlock[];
}

export interface ArticleFaq {
  id: string;
  question: string;
  answer: string;
}

export interface ArticleReference {
  source: string;
  scope: string;
  note: string;
}

export interface ArticleInternalLink {
  href: string;
  label: string;
  reason: string;
}

export interface PublishedArticle {
  id: number;
  batch: 'TASK 02-01' | 'TASK 02-02' | 'TASK 02-03' | 'TASK 02-04';
  slug: string;
  targetUrl: string;
  cluster: 'diyu-jiedian' | 'xianlu-jiagou' | 'xieyi-kehuduan' | 'taocan-bikeng';
  pillar: string;
  title: string;
  htmlTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  searchIntent: string;
  targetAudience: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  answerFirst: {
    heading: string;
    summary: string;
    keyPoints: string[];
    evidenceBoundary: string;
  };
  sections: ArticleSection[];
  relatedBrandSlugs: string[];
  showBrandPlansSlug?: string;
  references: ArticleReference[];
  internalLinks: ArticleInternalLink[];
  faqs: ArticleFaq[];
}

import { ALL_PUBLISHED_ARTICLES } from '../data/articles/index';

const planPublishedMap = new Map(
  ARTICLES_PLAN.plans
    .filter((p) => p.batch === 'TASK 02-01' || p.batch === 'TASK 02-02' || p.batch === 'TASK 02-03' || p.batch === 'TASK 02-04')
    .map((p) => [p.slug, p])
);

export const PUBLISHED_ARTICLES: PublishedArticle[] = [...ALL_PUBLISHED_ARTICLES].sort((a, b) => a.id - b.id);

// Verify strict alignment against articles-plan.json TASK 02-01, TASK 02-02, TASK 02-03 and TASK 02-04
if (PUBLISHED_ARTICLES.length !== 200) {
  throw new Error(`Expected 200 published TASK 02-01 + 02-02 + 02-03 + 02-04 articles, got ${PUBLISHED_ARTICLES.length}`);
}

for (const art of PUBLISHED_ARTICLES) {
  const planned = planPublishedMap.get(art.slug);
  if (!planned) {
    throw new Error(`Published article "${art.slug}" does not exist in plan`);
  }
  if (
    planned.id !== art.id ||
    planned.batch !== art.batch ||
    planned.title !== art.title ||
    planned.primaryKeyword !== art.primaryKeyword ||
    planned.targetUrl !== art.targetUrl
  ) {
    throw new Error(`Metadata mismatch for article #${art.id} (${art.slug})`);
  }
  const minSections = art.batch === 'TASK 02-01' ? 3 : 4;
  if (art.sections.length < minSections) {
    throw new Error(`Article "${art.slug}" has fewer than ${minSections} substantive sections`);
  }
  if (art.faqs.length !== 10) {
    throw new Error(`Article "${art.slug}" expected 10 FAQs, got ${art.faqs.length}`);
  }
}

export const PUBLISHED_SLUG_SET = new Set(PUBLISHED_ARTICLES.map((a) => a.slug));

export function getArticleBySlug(slug: string): PublishedArticle | undefined {
  return PUBLISHED_ARTICLES.find((a) => a.slug === slug);
}

export function getPublishedArticlesByCluster(cluster: string): PublishedArticle[] {
  return PUBLISHED_ARTICLES.filter((a) => a.cluster === cluster);
}

export function getPublishedArticlesByBrand(brandSlug: string): PublishedArticle[] {
  return PUBLISHED_ARTICLES.filter(
    (a) => a.showBrandPlansSlug === brandSlug || a.relatedBrandSlugs.includes(brandSlug)
  );
}

export function getAdjacentArticles(id: number): { prev?: PublishedArticle; next?: PublishedArticle } {
  const idx = PUBLISHED_ARTICLES.findIndex((a) => a.id === id);
  return {
    prev: idx > 0 ? PUBLISHED_ARTICLES[idx - 1] : undefined,
    next: idx >= 0 && idx < PUBLISHED_ARTICLES.length - 1 ? PUBLISHED_ARTICLES[idx + 1] : undefined,
  };
}
