export type SilverQuote = {
  price: number;
  priceChf: number;
  chfPerUsd: number;
  updatedAt: string;
};

export const SILVER_SPOT_SOURCE = 'https://gold-api.com/';
export const SILVER_SPOT_URL = 'https://api.gold-api.com/price/XAG/CHF';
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
    record.currency !== 'CHF' ||
    typeof record.exchangeRate !== 'number' ||
    !Number.isFinite(record.exchangeRate) ||
    record.exchangeRate <= 0 ||
    typeof record.price !== 'number' ||
    !Number.isFinite(record.price) ||
    record.price <= 0 ||
    !Number.isFinite(time) ||
    time <= 0 ||
    time > now + 60_000
  )
    throw new Error('Invalid silver quote');
  return {
    price: record.price / record.exchangeRate,
    priceChf: record.price,
    chfPerUsd: record.exchangeRate,
    updatedAt: new Date(time).toISOString(),
  };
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

// CHF is the listing currency. The minimum is a rounded commercial floor,
// not a market valuation. The adjustable premium is over spot, not a yield.
export const SILVER_LISTING_PREMIUM = 0.3;
export const SILVER_LISTING_FLOOR_CHF = 234;

export function silverListingPrice(quote: SilverQuote, troyOunces: number) {
  const spotChf = quote.priceChf * troyOunces;
  const spotUsd = quote.price * troyOunces;
  const listingChf =
    Math.ceil(
      Math.max(
        SILVER_LISTING_FLOOR_CHF,
        spotChf * (1 + SILVER_LISTING_PREMIUM)
      ) * 100
    ) / 100;
  return {
    spotChf,
    spotUsd,
    listingChf,
    listingUsd: listingChf / quote.chfPerUsd,
    premiumPercent: (listingChf / spotChf - 1) * 100,
  };
}

export const chf = (value: number, maximumFractionDigits = 2) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'CHF',
    maximumFractionDigits,
  }).format(value);
