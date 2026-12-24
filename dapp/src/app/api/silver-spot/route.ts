import { unstable_cache } from 'next/cache';
import { NextResponse } from 'next/server';

import { emitPostHogLog } from '@/lib/posthog-logs';
import { parseSilverQuote, SILVER_SPOT_URL } from '@/lib/silver-spot';

export const dynamic = 'force-dynamic';

// Cache the validated data, rather than failures, across the public card and
// detail page. No user information is sent to the fixed market-data endpoint.
const getSilverSpot = unstable_cache(
  async () => {
    const response = await fetch(SILVER_SPOT_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error('Silver quote unavailable');
    return parseSilverQuote(await response.json());
  },
  ['silver-spot-chf-v2'],
  { revalidate: 300 }
);

export async function GET() {
  try {
    const quote = await getSilverSpot();
    return NextResponse.json(quote, {
      headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' },
    });
  } catch (error) {
    emitPostHogLog('warn', 'silver spot quote unavailable', {
      route: '/api/silver-spot',
      error_type: error instanceof Error ? error.name : 'unknown',
    });
    return NextResponse.json(
      { error: 'Silver spot quote unavailable' },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
