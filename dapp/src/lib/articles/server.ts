import 'server-only';

import { cache } from 'react';

import { publicOrigin } from '@/lib/public-metadata';

import { getArticleAvailability, reviewedArticles } from './availability';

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
    const availability = await getArticleAvailability(slug);
    if (availability.kind !== 'published') return availability;
    const { rule, source } = availability;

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
    const firstDate = dateOrFallback(source.createdAt, rule.publishedAt);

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

// Retain historical main and beta paths on their verified host.
export const articleOrigin = publicOrigin;
