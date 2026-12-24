import 'server-only';

import { NextRequest, NextResponse } from 'next/server';
import { AcquisitionChannel, CHANNELS, GA4_PAGES, mediumFor, validGA4Page } from '@/lib/ga4-acquisition';

export const dynamic = 'force-dynamic';

// Existing Settley web stream only. Never read client-supplied destinations.
const MEASUREMENT_ID = 'G-6KTMP46N1M';
const INGESTION = 'https://region1.google-analytics.com/mp/collect';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const allowedHosts = ['settley.co', 'www.settley.co'];

function result(status: number) {
  return new NextResponse(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

function secret() {
  return process.env.SETTLEY_GA4_SERVER_ENABLED === 'true'
    ? process.env.GA4_MEASUREMENT_PROTOCOL_SECRET
    : undefined;
}

function knownHost(request: NextRequest) {
  return allowedHosts.includes(request.headers.get('host') ?? '');
}

// Presence only; no provider request, never a secret or value.
export async function HEAD(request: NextRequest) {
  return result(knownHost(request) && secret() ? 204 : 503);
}

export async function POST(request: NextRequest) {
  const host = request.headers.get('host');
  if (!knownHost(request) || request.headers.get('origin') !== `https://${host}` ||
      request.headers.get('sec-fetch-site') !== 'same-origin') return result(403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return result(415);
  if (Number(request.headers.get('content-length') || 0) > 1024) return result(413);
  const apiSecret = secret();
  if (!apiSecret) return result(503);

  let input: Record<string, unknown>;
  try {
    const reader = request.body?.getReader();
    if (!reader) return result(400);
    let size = 0;
    const decoder = new TextDecoder();
    let payload = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024) { await reader.cancel(); return result(413); }
      payload += decoder.decode(value, { stream: true });
    }
    payload += decoder.decode();
    const parsed: unknown = JSON.parse(payload);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return result(400);
    input = parsed as Record<string, unknown>;
  } catch { return result(400); }

  const { page, source, clientId, sessionId, consent } = input;
  if (Object.keys(input).some(key => !['page', 'source', 'clientId', 'sessionId', 'consent'].includes(key)) ||
      consent !== true || !validGA4Page(page) ||
      typeof clientId !== 'string' || !uuidPattern.test(clientId) ||
      typeof sessionId !== 'number' || !Number.isSafeInteger(sessionId) ||
      sessionId <= 0 || sessionId > Math.floor(Date.now() / 1000) + 600 ||
      (source !== null && !CHANNELS.includes(source as AcquisitionChannel))) return result(400);

  const events: { name: string; params: Record<string, string | number> }[] = [];
  if (source !== null) {
    const channel = source as AcquisitionChannel;
    events.push({ name: 'campaign_details', params: { source: channel, medium: mediumFor(channel), session_id: sessionId }});
  }
  events.push({ name: 'page_view', params: {
    page_location: `https://settley.co${GA4_PAGES[page]}`,
    page_title: page,
    session_id: sessionId,
    ...(source !== null ? { acquisition_channel: source as AcquisitionChannel } : {}),
  }});
  try {
    const destination = new URL(INGESTION);
    destination.searchParams.set('measurement_id', MEASUREMENT_ID);
    destination.searchParams.set('api_secret', apiSecret);
    const upstream = await fetch(destination, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        consent: { ad_user_data: 'DENIED', ad_personalization: 'DENIED' },
        events,
      }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    });
    // GA 204 acknowledges HTTP receipt, not validation or attribution.
    return result(upstream.ok ? 204 : 502);
  } catch {
    return result(502);
  }
}
