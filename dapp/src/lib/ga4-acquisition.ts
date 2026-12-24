// Shared exact public-page vocabulary. No authenticated pages or dynamic IDs.
export const GA4_PAGES = {
  home: '/',
  listings: '/listings',
  articles: '/articles',
  property: '/property',
  precious_metals: '/precious-metals',
  silver_detail: '/listing/silver-001',
  protocol: '/protocol',
  faqs: '/faqs',
  lending: '/lending',
  raise_capital: '/raise-capital',
  vaults: '/vaults',
} as const;
export type GA4Page = keyof typeof GA4_PAGES;
export const CHANNELS = ['x', 'instagram', 'linkedin', 'google', 'newsletter'] as const;
export type AcquisitionChannel = typeof CHANNELS[number];

export function ga4Page(path: string): GA4Page | null {
  if (path.startsWith('/articles/')) return 'articles'; // never transmit article slug
  const match = Object.entries(GA4_PAGES).find(([, value]) => value === path);
  return match ? match[0] as GA4Page : null;
}

export function ga4Source(search: string, referrer: string): AcquisitionChannel | null {
  const source = new URLSearchParams(search).get('utm_source')?.toLowerCase();
  if (source === 'twitter' || source === 'x') return 'x';
  if (CHANNELS.includes(source as AcquisitionChannel)) return source as AcquisitionChannel;
  // Read only after consent. Match known hostnames, never export raw URLs.
  try {
    const hostname = new URL(referrer).hostname;
    if (['twitter.com','www.twitter.com','x.com','www.x.com','t.co'].includes(hostname)) return 'x';
    if (['instagram.com','www.instagram.com','l.instagram.com'].includes(hostname)) return 'instagram';
    if (['linkedin.com','www.linkedin.com','lnkd.in'].includes(hostname)) return 'linkedin';
    if (['google.com','www.google.com','google.co.uk','www.google.co.uk'].includes(hostname)) return 'google';
  } catch { /* no known referrer */ }
  return null;
}

export function validGA4Page(page: unknown): page is GA4Page {
  return typeof page === 'string' && Object.prototype.hasOwnProperty.call(GA4_PAGES,page);
}

export function mediumFor(channel: AcquisitionChannel) {
  if (channel === 'newsletter') return 'email';
  if (channel === 'google') return 'referral'; // distinguish from paid/organic attribution not verified here
  return 'social';
}
