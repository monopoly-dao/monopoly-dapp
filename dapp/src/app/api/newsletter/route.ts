import 'server-only';

import { NextRequest, NextResponse } from 'next/server';

import { emitPostHogLog } from '@/lib/posthog-logs';
import { getPostHogClient } from '@/lib/posthog-server';

export const dynamic = 'force-dynamic';

function response(status: number) {
  return NextResponse.json(
    { ok: status === 200 },
    {
      status,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}

function getServerToken() {
  // Dynamic legacy lookup is transitional and remains server-side.
  const legacyName = ['NEXT_PUBLIC', 'MAILERLITE_API_TOKEN'].join('_');
  return process.env.MAILERLITE_API_TOKEN || process.env[legacyName];
}

// Presence-only readiness check: never calls the provider or returns secret
// data. It is subject to the same path-based edge rate limit as POST.
export async function GET() {
  return new NextResponse(null, {
    status: getServerToken() ? 204 : 503,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      // Next can reconstruct an internal loopback URL behind Netlify. Compare
      // the browser origin against the actual incoming host instead.
      const incomingHost = request.headers.get('host');
      const browserOrigin = new URL(origin);
      if (
        browserOrigin.host !== incomingHost ||
        !['https:', 'http:'].includes(browserOrigin.protocol)
      )
        return response(403);
    } catch {
      return response(403);
    }
  }
  if (request.headers.get('sec-fetch-site') === 'cross-site')
    return response(403);
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return response(415);
  if (Number(request.headers.get('content-length') || 0) > 1024)
    return response(413);

  let input: unknown;
  try {
    const payload = await request.text();
    if (payload.length > 1024) return response(413);
    input = JSON.parse(payload)?.email;
  } catch {
    return response(400);
  }
  if (typeof input !== 'string') return response(400);
  const email = input.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return response(400);

  const token = getServerToken();
  if (!token) {
    emitPostHogLog('error', 'newsletter subscription not configured', {
      route: '/api/newsletter',
    });
    return response(503);
  }
  try {
    const upstream = await fetch('https://settley.fly.dev/subscribe', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (upstream.ok) {
      // Anonymous route: without the browser's ids the event is personless.
      const posthog = getPostHogClient();
      posthog?.capture({
        distinctId:
          request.headers.get('x-posthog-distinct-id') || undefined,
        event: 'newsletter_subscribed',
        properties: {
          $session_id:
            request.headers.get('x-posthog-session-id') || undefined,
        },
      });
      await posthog?.flush().catch(() => undefined);
    }
    emitPostHogLog(
      upstream.ok ? 'info' : 'warn',
      upstream.ok
        ? 'newsletter subscription accepted'
        : 'newsletter subscription rejected by provider',
      { route: '/api/newsletter', upstream_status: upstream.status }
    );
    return response(upstream.ok ? 200 : 502);
  } catch (error) {
    emitPostHogLog('error', 'newsletter provider request failed', {
      route: '/api/newsletter',
      error_type: error instanceof Error ? error.name : 'unknown',
    });
    return response(502);
  }
}
