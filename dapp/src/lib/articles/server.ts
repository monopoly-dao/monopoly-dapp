import 'server-only';

import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { cache } from 'react';

import { siteConfig } from '@/constants/config';

import reviewPolicy from './review-policy.json';

type ReviewRule = {
  cmsSlug: string;
  historicalSlug: string;
  title: string;
  description: string;
  author?: string;
  bodySha256: string;
  publishedAt: string;
  sourceUpdatedAt: string;
  bodyStart: number;
  bodyEnd: number | null;
  corrections: { line: number; replacement: string }[];
  disclaimer?: string;
};

const reviewedArticles: ReviewRule[] = reviewPolicy;

export type ReviewedArticle = {
  slug: string;
  cmsSlug: string;
  title: string;
  description: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: string;
  tags: string[];
};

type ArticleResult =
  | { kind: 'published'; article: ReviewedArticle }
  | { kind: 'unavailable' };

function reviewForSlug(slug: string) {
  return reviewedArticles.find(
    (rule) => rule.cmsSlug === slug || rule.historicalSlug === slug
  );
}

function dateOrFallback(value: unknown, fallback: string): string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value))
    ? value
    : fallback;
}

// Exact published CMS versions only. Changes to a body must be reviewed before
// it is exposed by the catalogue; an unavailable article is never replaced by
// a generated article or a different title silently.
export const getReviewedArticle = cache(
  async (slug: string): Promise<ArticleResult> => {
    const rule = reviewForSlug(slug);
    if (!rule) return { kind: 'unavailable' };

    const baseUrl =
      process.env.ARTICLES_API_BASE_URL || 'https://settley.fly.dev';
    const response = await fetch(
      `${baseUrl.replace(/\/$/, '')}/articles/${encodeURIComponent(
        rule.cmsSlug
      )}`,
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
        headers: { Accept: 'application/json' },
      }
    );
    if (response.status === 404) return { kind: 'unavailable' };
    if (!response.ok) throw new Error('Article service unavailable');

    const envelope = await response.json();
    // This CMS returns HTTP 200 with an application-level status on misses.
    if (envelope.status === 400 && envelope.message === 'Article not found') {
      return { kind: 'unavailable' };
    }
    if (envelope.status !== 200 || !envelope.data) {
      throw new Error('Unexpected article service response');
    }

    const source = envelope.data;
    if (
      source.status !== 'published' ||
      source.slug !== rule.cmsSlug ||
      typeof source.content !== 'string'
    ) {
      return { kind: 'unavailable' };
    }
    const hash = createHash('sha256').update(source.content).digest('hex');
    if (hash !== rule.bodySha256) {
      return { kind: 'unavailable' };
    }

    const lines = source.content.split('\n');
    for (const { line, replacement } of rule.corrections) {
      lines[line - 1] = replacement;
    }
    // The reviewed CMS guide contained its own SEO tags, JSON-LD and a
    // historic commercial CTA. Only the reviewed editorial body is rendered.
    const content = lines
      .slice(rule.bodyStart, rule.bodyEnd ?? undefined)
      .join('\n')
      .trim();
    const firstDate = dateOrFallback(
      source.createdAt,
      rule.publishedAt
    );

    return {
      kind: 'published',
      article: {
        slug: rule.historicalSlug,
        cmsSlug: rule.cmsSlug,
        title: rule.title,
        description: rule.description,
        content: rule.disclaimer ? `${content}\n\n${rule.disclaimer}` : content,
        createdAt: firstDate,
        updatedAt: dateOrFallback(source.updatedAt, rule.sourceUpdatedAt),
        author:
          rule.author ||
          (typeof source.author === 'string' && source.author.trim()) ||
          'Settley Team',
        tags: Array.isArray(source.tags)
          ? source.tags
              .filter((tag: unknown): tag is string => typeof tag === 'string')
              .slice(0, 5)
          : [],
      },
    };
  }
);

export async function getReviewedArticles(): Promise<ReviewedArticle[]> {
  const results = await Promise.allSettled(
    reviewedArticles.map((rule) => getReviewedArticle(rule.historicalSlug))
  );
  const articles = results.flatMap((result) =>
    result.status === 'fulfilled' && result.value.kind === 'published'
      ? [result.value.article]
      : []
  );
  if (
    !articles.length &&
    results.some((result) => result.status === 'rejected')
  ) {
    throw new Error('Article service unavailable');
  }
  return articles.sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
}

// Keep a verified historical main/beta URL on its own host. Other deployment
// environments use the primary public origin, never an arbitrary request host.
export function articleOrigin() {
  const host = headers().get('host')?.toLowerCase();
  if (host === 'settley.co' || host === 'beta.settley.co') {
    return `https://${host}`;
  }
  return siteConfig.url;
}
