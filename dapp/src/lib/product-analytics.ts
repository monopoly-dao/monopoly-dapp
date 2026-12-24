// Manual, consent-gated events. No SDK, identify, autocapture or session replay.
export const CONSENT_KEY = 'settley_analytics_consent_v1';
export const CONSENT_CHANGED = 'settley-analytics-consent';
export const CONSENT_LIFETIME_MS = 90 * 24 * 60 * 60 * 1000;
export const EU_CAPTURE_URL = 'https://eu.i.posthog.com/i/v0/e/';

type Page = 'home' | 'articles' | 'property' | 'precious_metals' | 'protocol';
type Category = 'property' | 'precious_metals';
type Network = 'demo' | 'live';
type AuthMethod = 'email' | 'google';

export type ProductEvent =
  | { name: 'discovery_viewed'; page: Page }
  | { name: 'listings_viewed' }
  | { name: 'asset_detail_viewed'; asset_category: Category }
  | { name: 'signup_viewed' }
  | { name: 'signup_started'; method: AuthMethod }
  | { name: 'signup_request_accepted'; method: 'email' }
  | { name: 'login_started'; method: AuthMethod }
  | { name: 'account_session_seen' }
  | { name: 'dashboard_viewed'; network: Network }
  | { name: 'asset_preview_interacted'; asset_category: 'precious_metals' }
  | { name: 'demo_action_explored'; asset_category: 'property' }
  | { name: 'demo_preview_completed'; asset_category: 'property' }
  | { name: 'demo_order_acknowledged'; asset_category: 'property' };

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const pages = ['home', 'articles', 'property', 'precious_metals', 'protocol'];
const categories = ['property', 'precious_metals'];
const methods = ['email', 'google'];

export type Consent = { choice: 'accepted'; expiresAt: number; id: string } |
  { choice: 'declined'; expiresAt: number };

export function parseConsent(raw: string | null, now = Date.now()): Consent | null {
  try {
    const value = raw ? JSON.parse(raw) : null;
    if (!value || !Number.isFinite(value.expiresAt) ||
        value.expiresAt <= now || value.expiresAt > now + CONSENT_LIFETIME_MS) return null;
    if (value.choice === 'declined') return { choice: 'declined', expiresAt: value.expiresAt };
    if (value.choice === 'accepted' && uuidPattern.test(value.id)) {
      return { choice: 'accepted', expiresAt: value.expiresAt, id: value.id };
    }
  } catch { /* Invalid storage is not consent. */ }
  return null;
}

export function readConsent(): Consent | null {
  if (typeof window === 'undefined') return null;
  try { return parseConsent(window.localStorage.getItem(CONSENT_KEY)); }
  catch { return null; }
}

export function chooseConsent(choice: Consent['choice']): Consent | null {
  if (typeof window === 'undefined') return null;
  try {
    const expiresAt = Date.now() + CONSENT_LIFETIME_MS;
    const current = readConsent();
    const next: Consent = choice === 'accepted'
      ? { choice, expiresAt, id: current?.choice === 'accepted' ? current.id : window.crypto.randomUUID() }
      : { choice, expiresAt };
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CONSENT_CHANGED));
    return next;
  } catch { return null; }
}

export function analyticsAvailable(host = typeof window === 'undefined' ? '' : window.location.hostname) {
  // Build-time opt-in; production sites only. Previews cannot pollute the live project.
  return process.env.NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED === 'true' &&
    /^phc_[A-Za-z0-9_-]+$/.test(process.env.NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN ?? '') &&
    (host === 'settley.co' || host === 'www.settley.co');
}

// Reconstruct the exact allowlist at runtime. Never spread event fields into a payload.
export function eventProperties(event: ProductEvent): Record<string, string | boolean> | null {
  const base = { '$process_person_profile': false, '$geoip_disable': true };
  switch (event.name) {
    case 'discovery_viewed':
      return pages.includes(event.page) ? { ...base, page: event.page } : null;
    case 'asset_detail_viewed':
      return categories.includes(event.asset_category) ? { ...base, asset_category: event.asset_category } : null;
    case 'signup_started':
    case 'login_started':
      return methods.includes(event.method) ? { ...base, method: event.method } : null;
    case 'signup_request_accepted':
      return event.method === 'email' ? { ...base, method: 'email' } : null;
    case 'dashboard_viewed':
      return event.network === 'demo' || event.network === 'live' ? { ...base, network: event.network } : null;
    case 'asset_preview_interacted':
      return event.asset_category === 'precious_metals' ? { ...base, asset_category: 'precious_metals' } : null;
    case 'demo_action_explored':
    case 'demo_preview_completed':
    case 'demo_order_acknowledged':
      return event.asset_category === 'property' ? { ...base, asset_category: 'property', network: 'demo' } : null;
    case 'listings_viewed':
    case 'signup_viewed':
    case 'account_session_seen':
      return base;
    default:
      return null;
  }
}

// Only a fixed channel vocabulary; arbitrary campaign strings and referrers are never exported.
export function acquisitionChannel(search: string): string | null {
  const source = new URLSearchParams(search).get('utm_source')?.toLowerCase();
  switch (source) {
    case 'x': case 'twitter': return 'x';
    case 'instagram': case 'linkedin': case 'google': case 'newsletter': return source;
    default: return null;
  }
}

export function captureProductEvent(event: ProductEvent): boolean {
  if (!analyticsAvailable()) return false;
  const consent = readConsent();
  if (consent?.choice !== 'accepted') return false;
  const properties = eventProperties(event);
  if (!properties) return false;
  try {
    if (event.name === 'discovery_viewed' || event.name === 'listings_viewed' || event.name === 'asset_detail_viewed') {
      const source = acquisitionChannel(window.location.search);
      if (source) properties.acquisition_channel = source;
    }
    void fetch(EU_CAPTURE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN,
        distinct_id: consent.id,
        event: event.name,
        properties,
      }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      keepalive: true,
    }).catch(() => undefined);
    return true;
  } catch { return false; /* Analytics never blocks a product action. */ }
}

export function discoveryEvent(pathname: string): ProductEvent | null {
  if (pathname === '/') return { name: 'discovery_viewed', page: 'home' };
  if (pathname === '/articles' || pathname.startsWith('/articles/')) return { name: 'discovery_viewed', page: 'articles' };
  if (pathname === '/property') return { name: 'discovery_viewed', page: 'property' };
  if (pathname === '/precious-metals') return { name: 'discovery_viewed', page: 'precious_metals' };
  if (pathname === '/protocol') return { name: 'discovery_viewed', page: 'protocol' };
  if (pathname === '/listings') return { name: 'listings_viewed' };
  if (pathname === '/signup') return { name: 'signup_viewed' };
  return null;
}
