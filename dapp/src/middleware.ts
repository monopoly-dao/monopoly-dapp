import authMiddleware, { NextRequestWithAuth } from 'next-auth/middleware';
import { NextFetchEvent, NextRequest, NextResponse } from 'next/server';

import { getArticleAvailability } from '@/lib/articles/availability';
import editorialArticles from '@/lib/articles/editorial-articles.json';

function articleUnavailable(status: 404 | 503) {
  const title =
    status === 404 ? 'Article unavailable' : 'Article temporarily unavailable';
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Settley</title><style>body{font-family:Arial,sans-serif;color:#272343;margin:0}main{max-width:680px;margin:0 auto;padding:80px 24px}h1{font-size:30px;font-weight:500}a{color:#272343}</style></head><body><main><h1>${title}</h1><a href="/articles">Back to articles</a></main></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
        ...(status === 503 ? { 'Retry-After': '60' } : {}),
      },
    }
  );
}

// App Router streaming can turn a notFound() into HTTP 200. Check only
// article detail availability before the response starts; preserve the
// existing next-auth middleware and protected route matchers verbatim.
export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const path = request.nextUrl.pathname;
  if (path === '/articles' || path === '/articles/') return NextResponse.next();
  if (path.startsWith('/articles/')) {
    try {
      const slug = path.slice('/articles/'.length).replace(/\/$/, '');
      if (editorialArticles.some((entry) => entry.slug === slug))
        return NextResponse.next();
      const result = await getArticleAvailability(slug);
      return result.kind === 'published'
        ? NextResponse.next()
        : articleUnavailable(404);
    } catch {
      return articleUnavailable(503);
    }
  }
  if (['/login', '/login2', '/signup', '/reset-password'].includes(path)) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, follow');
    return response;
  }
  const response =
    (await authMiddleware(request as NextRequestWithAuth, event)) ||
    NextResponse.next();
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export const config = {
  matcher: [
    '/login',
    '/login2',
    '/signup',
    '/reset-password',
    '/wishlist',
    '/dashboard/:path*',
    '/portfolio/:path*',
    '/articles/:path*',
  ],
};
