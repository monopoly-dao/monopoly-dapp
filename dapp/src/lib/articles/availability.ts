import reviewPolicy from './review-policy.json';

export type ReviewRule = {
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

export const reviewedArticles: ReviewRule[] = reviewPolicy;

export type VerifiedSource = {
  status: 'published';
  slug: string;
  content: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  author?: unknown;
  tags?: unknown;
};

export type Availability =
  | { kind: 'published'; rule: ReviewRule; source: VerifiedSource }
  | { kind: 'unavailable' };

// Runs in both the page server and the article-only middleware. The review
// hash gates the exact public editorial body, never a future unreviewed edit.
export async function getArticleAvailability(
  slug: string
): Promise<Availability> {
  const rule = reviewedArticles.find(
    (entry) => entry.cmsSlug === slug || entry.historicalSlug === slug
  );
  if (!rule) return { kind: 'unavailable' };
  const baseUrl =
    process.env.ARTICLES_API_BASE_URL || 'https://settley.fly.dev';
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      const response = await fetch(
        `${baseUrl.replace(/\/$/, '')}/articles/${encodeURIComponent(
          rule.cmsSlug
        )}`,
        {
          cache: 'no-store',
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        }
      );
      if (response.status === 404) return { kind: 'unavailable' };
      if (!response.ok && response.status !== 400)
        throw new Error('Article service unavailable');
      const envelope = await response.json();
      if (envelope.status === 400 && envelope.message === 'Article not found') {
        return { kind: 'unavailable' };
      }
      if (!response.ok || envelope.status !== 200 || !envelope.data) {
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
      const bytes = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(source.content)
      );
      const hash = Array.from(new Uint8Array(bytes), (byte) =>
        byte.toString(16).padStart(2, '0')
      ).join('');
      if (hash !== rule.bodySha256) return { kind: 'unavailable' };
      return { kind: 'published', rule, source };
    } catch (error) {
      if (attempt === 1) throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error('Article service unavailable');
}
