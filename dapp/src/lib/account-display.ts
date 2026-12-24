// Keep a genuine zero distinct from missing, malformed, or unavailable data.
function safeNumber(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !/^-?\d+(?:\.\d+)?$/.test(value.trim()))
    return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
export function moneyOrUnavailable(value: unknown): string {
  const n = safeNumber(value);
  return n === null
    ? '—'
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(n);
}
export function numberOrUnavailable(value: unknown): string {
  const n = safeNumber(value);
  return n === null
    ? '—'
    : new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 }).format(n);
}
export function transactionLabel(type: string): string {
  return (
    (
      {
        bought: 'Bought',
        boughtListed: 'Bought',
        sold: 'Sold',
        listed: 'Listed',
        fund: 'Funded',
      } as Record<string, string>
    )[type] || 'Activity'
  );
}
