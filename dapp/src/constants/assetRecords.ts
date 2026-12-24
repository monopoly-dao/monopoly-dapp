// Public acquisition record. These fields are sourced from Settley's own
// published Asset 001 profile; the payment date is merchant-confirmed.
// Keep transaction records and unverified details out of this public projection.
export const silverAsset = {
  id: 'SETT-001',
  name: 'Silver bullion',
  assetClass: 'Precious metals',
  quantity: '5 troy oz',
  troyOunces: 5,
  acquisition: 'Acquired',
  acquiredMonth: 'December 2026',
  paymentDate: '15 December 2026',
  href: '/listing/silver-001',
} as const;
