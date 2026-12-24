const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/silver-spot.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const m = { exports: {} };
new Function('exports', 'module', code)(m.exports, m);
const { parseSilverQuote, silverListingPrice, isSilverQuoteStale } = m.exports;
const raw = { symbol: 'XAG', currency: 'CHF', price: 36.9393578658, exchangeRate: 0.8658, updatedAt: '2026-12-24T13:56:09Z' };
const now = Date.parse(raw.updatedAt) + 1000;
const quote = (price = raw.price) => parseSilverQuote({ ...raw, price }, now);
test('CHF price follows market at 30% premium', () => {
  const a = silverListingPrice(quote(), 5);
  assert.equal(a.listingChf, 240.11);
  assert.ok(Math.abs(a.spotUsd - 213.325005) < 0.000001);
  assert.ok(Math.abs(a.listingUsd * raw.exchangeRate - a.listingChf) < 0.000001);
  assert.equal(silverListingPrice(quote(50), 5).listingChf, 325);
  assert.equal(silverListingPrice(quote(40), 5).listingChf, 260);
});
test('cost floor holds even when spot falls and does not inflate collateral', () => {
  const a = silverListingPrice(quote(10), 5);
  assert.equal(a.listingChf, 234);
  assert.equal(a.spotChf, 50);
  assert.ok(a.premiumPercent > 30);
  assert.equal(silverListingPrice(quote(20), 5).listingChf, 234);
});
test('reject malformed or non-CHF quotes and mark old quotes', () => {
  for (const overrides of [{exchangeRate:0},{exchangeRate:NaN},{currency:'USD'},{price:-1},{updatedAt:'invalid'}]) {
    assert.throws(() => parseSilverQuote({...raw,...overrides}, now));
  }
  assert.equal(isSilverQuoteStale(quote(), now), false);
  assert.equal(isSilverQuoteStale(quote(), now+16*60*1000), true);
});
