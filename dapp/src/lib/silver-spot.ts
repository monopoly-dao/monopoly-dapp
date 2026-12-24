export type SilverQuote = { price: number; updatedAt: string };

export const SILVER_SPOT_SOURCE = 'https://gold-api.com/';
export const SILVER_SPOT_URL = 'https://api.gold-api.com/price/XAG';
export const SILVER_REFRESH_MS = 5 * 60 * 1000;
export const SILVER_STALE_MS = 15 * 60 * 1000;

export function parseSilverQuote(
  value: unknown,
  now = Date.now()
): SilverQuote {
  if (!value || typeof value !== 'object')
    throw new Error('Invalid silver quote');
  const record = value as Record<string, unknown>;
  const time =
    typeof record.updatedAt === 'string' ? Date.parse(record.updatedAt) : NaN;
  if (
    record.symbol !== 'XAG' ||
    record.currency !== 'USD' ||
    typeof record.price !== 'number' ||
    !Number.isFinite(record.price) ||
    record.price <= 0 ||
    !Number.isFinite(time) ||
    time <= 0 ||
    time > now + 60_000
  )
    throw new Error('Invalid silver quote');
  return { price: record.price, updatedAt: new Date(time).toISOString() };
}

export const isSilverQuoteStale = (quote: SilverQuote, now = Date.now()) =>
  now - Date.parse(quote.updatedAt) > SILVER_STALE_MS;

export const usd = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    value
  );

// Keep feed/unit precision in the display; totals are rounded to USD cents.
export const usdQuote = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 6,
  }).format(value);

export const formatQuoteTime = (quote: SilverQuote) =>
  new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(quote.updatedAt)) + ' UTC';
