const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/product-analytics.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const m = { exports: {} };
new Function('exports', 'module', code)(m.exports, m);
const a = m.exports;
const id = '9fa287bc-778c-42d5-953d-5b7284955a01';
function withBrowser(fn, hostname = 'settley.co', enabled = 'true') {
  const originalWindow = global.window;
  const originalFetch = global.fetch;
  const before = { enabled: process.env.NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED, key: process.env.NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN };
  const values = new Map(), calls = [];
  global.window = {
    location: { hostname, search: '?utm_source=x&email=private%40example.invalid' },
    localStorage: { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v) },
    crypto: { randomUUID: () => id }, dispatchEvent: () => {},
  };
  global.fetch = (url, options) => { calls.push({ url, options, body: JSON.parse(options.body) }); return Promise.resolve({ ok: true }); };
  process.env.NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED = enabled;
  process.env.NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN = 'phc_fixture';
  try { fn(calls, values); } finally {
    global.window = originalWindow;
    global.fetch = originalFetch;
    for (const [key, value] of [['NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED', before.enabled], ['NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN', before.key]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}

test('no consent, rejection, expiry and previews never send or create an analytics ID', () => withBrowser((calls, values) => {
  assert.equal(a.captureProductEvent({ name: 'listings_viewed' }), false);
  assert.equal(values.size, 0);
  a.chooseConsent('declined');
  assert.ok(!values.get(a.CONSENT_KEY).includes(id));
  assert.equal(a.captureProductEvent({ name: 'signup_started', method: 'email' }), false);
  values.set(a.CONSENT_KEY, JSON.stringify({ choice:'accepted', id, expiresAt: Date.now()-1 }));
  assert.equal(a.captureProductEvent({ name: 'listings_viewed' }), false);
  assert.equal(calls.length, 0);
}));
test('deployment flag and hostname both required', () => {
  withBrowser(calls => { a.chooseConsent('accepted'); a.captureProductEvent({name:'listings_viewed'}); assert.equal(calls.length,0); }, 'deploy-preview-1.netlify.app');
  withBrowser(calls => { a.chooseConsent('accepted'); a.captureProductEvent({name:'listings_viewed'}); assert.equal(calls.length,0); }, 'settley.co', 'false');
});
test('consented events only send exact allowlist to EU and withdrawal stops immediately', () => withBrowser((calls, values) => {
  a.chooseConsent('accepted');
  assert.equal(a.captureProductEvent({ name:'discovery_viewed', page:'home', email:'personal', wallet:'secret' }), true);
  const {url, options, body} = calls[0];
  assert.equal(url,'https://eu.i.posthog.com/i/v0/e/');
  assert.equal(options.credentials,'omit');
  assert.equal(options.referrerPolicy,'no-referrer');
  assert.equal(options.redirect,'error');
  assert.deepEqual(body, { api_key:'phc_fixture', distinct_id:id, event:'discovery_viewed', properties:{ '$process_person_profile':false, '$geoip_disable':true, page:'home', acquisition_channel:'x' }});
  a.captureProductEvent({ name:'signup_started', method:'invalid-secret' });
  a.captureProductEvent({ name:'financial_details', amount:25 });
  a.captureProductEvent({ name:'asset_detail_viewed', asset_category:'private address' });
  assert.equal(calls.length,1);
  a.chooseConsent('declined');
  assert.ok(!values.get(a.CONSENT_KEY).includes(id));
  a.captureProductEvent({ name:'listings_viewed' });
  assert.equal(calls.length,1);
}));
test('arbitrary UTM, route identifiers, and private details are not captured', () => {
  assert.equal(a.acquisitionChannel('?utm_source=person%40example.invalid'), null);
  assert.equal(a.acquisitionChannel('?utm_source=twitter'), 'x');
  assert.deepEqual(a.discoveryEvent('/articles/private-slug'), { name:'discovery_viewed', page:'articles' });
  assert.equal(a.discoveryEvent('/dashboard/loans/abc-private-id'), null);
  assert.equal(a.discoveryEvent('/listing/private-asset-id'), null);
});
test('demo & live mode and fixture vs backend acknowledgement are separate', () => {
  assert.equal(a.eventProperties({name:'dashboard_viewed',network:'live'}).network,'live');
  assert.equal(a.eventProperties({name:'demo_preview_completed',asset_category:'property'}).network,'demo');
  assert.equal(a.eventProperties({name:'demo_order_acknowledged',asset_category:'property'}).network,'demo');
  assert.equal(a.eventProperties({name:'real_funding_completed'}),null);
});
test('no SDK or unconditional GA4 loader', () => {
  const layout = fs.readFileSync(path.join(__dirname, '../src/app/layout.tsx'), 'utf8');
  assert.doesNotMatch(layout, /googletagmanager|gtag\(/);
  assert.match(layout, /<ProductAnalytics>/);
});
