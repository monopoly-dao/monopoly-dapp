const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/product-analytics.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const gaCode = ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/lib/ga4-acquisition.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const ga={exports:{}};new Function('exports','module',gaCode)(ga.exports,ga);
function loadModule() {
  const m = {exports:{}};
  new Function('exports','module','require',code)(m.exports,m,name=>name==='./ga4-acquisition'?ga.exports:require(name));
  return m.exports;
}
let a = loadModule();
const id = '9fa287bc-778c-42d5-953d-5b7284955a01';
const gaId = '827287bc-778c-42d5-953d-5b7284955a02';
function withBrowser(fn, hostname = 'settley.co', enabled = 'true', gaEnabled='false') {
  a = loadModule(); // fresh document
  const originalWindow = global.window;
  const originalFetch = global.fetch;
  const originalDocument = global.document;
  const before = { enabled: process.env.NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED, key: process.env.NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN, ga: process.env.NEXT_PUBLIC_SETTLEY_GA4_ENABLED };
  const values = new Map(), session = new Map(), calls = [];
  let n=0;
  global.document={referrer:'https://www.google.com/?query=private'};
  global.window = {
    location: { hostname, search: '?utm_source=x&email=private%40example.invalid' },
    localStorage: { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) },
    sessionStorage: {getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
    crypto: { randomUUID: () => ++n % 2 ? id : gaId }, dispatchEvent: () => {},
  };
  global.fetch = (url, options) => { calls.push({ url, options, body: JSON.parse(options.body) }); return Promise.resolve({ ok: true }); };
  process.env.NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED = enabled;
  process.env.NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN = 'phc_fixture';
  process.env.NEXT_PUBLIC_SETTLEY_GA4_ENABLED = gaEnabled;
  try { fn(calls, values); } finally {
    global.window = originalWindow;
    global.fetch = originalFetch;
    global.document = originalDocument;
    for (const [key, value] of [['NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED', before.enabled], ['NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN', before.key],['NEXT_PUBLIC_SETTLEY_GA4_ENABLED',before.ga]]) {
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
  values.set(a.CONSENT_KEY, JSON.stringify({ choice:'accepted', id, gaId, expiresAt: Date.now()-1 }));
  assert.equal(a.captureProductEvent({ name: 'listings_viewed' }), false);
  assert.equal(values.has(a.CONSENT_KEY), false, 'expired record purged');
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

test('withdrawal fails closed when storage write or removal throws, until a new successful opt-in', () => withBrowser((calls, values) => {
  a.chooseConsent('accepted');
  assert.equal(a.captureProductEvent({name:'listings_viewed'}), true);
  const stale = values.get(a.CONSENT_KEY);
  let removalAttempted = 0;
  const set = global.window.localStorage.setItem;
  const remove = global.window.localStorage.removeItem;
  global.window.localStorage.setItem = () => { throw Error('storage-full'); };
  global.window.localStorage.removeItem = () => { removalAttempted++; throw Error('storage-readonly'); };
  assert.equal(a.chooseConsent('declined').choice,'declined');
  assert.ok(removalAttempted>0);
  assert.equal(values.get(a.CONSENT_KEY),stale);
  assert.equal(a.readConsent().choice,'declined');
  assert.equal(a.captureProductEvent({name:'listings_viewed'}),false);
  assert.equal(a.chooseConsent('accepted').choice,'declined');
  assert.equal(a.captureProductEvent({name:'listings_viewed'}),false);
  global.window.localStorage.setItem=set;
  global.window.localStorage.removeItem=remove;
  assert.equal(a.chooseConsent('accepted').choice,'accepted');
  assert.equal(a.captureProductEvent({name:'listings_viewed'}),true);
  assert.equal(calls.length,2);
}));
test('withdrawal removes stale accepted ID even if only the storage write fails', () => withBrowser((calls, values) => {
  a.chooseConsent('accepted');
  global.window.localStorage.setItem = () => { throw Error('storage-full'); };
  a.chooseConsent('declined');
  assert.equal(values.has(a.CONSENT_KEY),false);
  assert.equal(a.captureProductEvent({name:'listings_viewed'}),false);
  assert.equal(calls.length,0);
}));

test('GA4 uses separate browser id, public pages only, no PostHog duplicate or raw URL, consent first',()=>withBrowser((calls,values)=>{
  assert.equal(a.captureGA4Page('/'),false);
  assert.equal(values.size,0);
  a.chooseConsent('accepted');
  assert.equal(a.captureGA4Page('/dashboard/loans/private'),false);
  assert.equal(a.captureGA4Page('/signup'),false);
  assert.equal(a.captureProductEvent({name:'listings_viewed'}),false,'PostHog disabled independently');
  assert.equal(a.captureGA4Page('/articles/never-send-this-slug'),true);
  assert.equal(calls.length,1);
  assert.equal(calls[0].url,'/api/analytics/ga4');
  assert.equal(calls[0].body.clientId,gaId);
  assert.notEqual(calls[0].body.clientId,id);
  assert.equal(calls[0].body.page,'articles');
  assert.equal(calls[0].body.source,'x');
  assert.equal(calls[0].body.consent,true);
  assert.equal(calls[0].options.credentials,'omit');
  assert.equal(calls[0].options.referrerPolicy,'no-referrer');
  assert.ok(!JSON.stringify(calls).includes('never-send-this-slug'));
  a.chooseConsent('declined');
  assert.equal(a.captureGA4Page('/'),false);
  assert.equal(calls.length,1);
},'settley.co','false','true'));
test('GA4 previews and disabled flag never send',()=>{
  withBrowser(calls=>{a.chooseConsent('accepted');a.captureGA4Page('/');assert.equal(calls.length,0)},'deploy-preview.netlify.app','false','true');
  withBrowser(calls=>{a.chooseConsent('accepted');a.captureGA4Page('/');assert.equal(calls.length,0)},'settley.co','true','false');
});
