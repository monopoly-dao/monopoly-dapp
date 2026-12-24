const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { NextRequest } = require('next/server');

const source = fs.readFileSync(path.join(__dirname, '../src/app/api/newsletter/route.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
function route(env, fetch) {
  const m = { exports: {} };
  new Function('exports', 'module', 'require', 'process', 'fetch', code)(m.exports, m, (name) => name === 'server-only' ? {} : require(name), { env }, fetch);
  return m.exports;
}
const origin = 'https://example.invalid';
function request(body, headers = {}) {
  return new NextRequest(`${origin}/api/newsletter`, {
    method: 'POST', body: JSON.stringify(body),
    headers: { host: 'example.invalid', origin, 'content-type': 'application/json', ...headers },
  });
}
test('readiness is bodyless, uncached, and never calls the provider', async () => {
  const unexpected = () => assert.fail('provider called during readiness');
  for (const [env, status] of [[{}, 503], [{MAILERLITE_API_TOKEN:'fake'},204], [{NEXT_PUBLIC_MAILERLITE_API_TOKEN:'fake'},204]]) {
    const response = await route(env, unexpected).HEAD();
    assert.equal(response.status, status);
    assert.equal(await response.text(), '');
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});
test('only valid same-origin synthetic form reaches the fixed backend', async () => {
  let calls=0;
  const api = route({ MAILERLITE_API_TOKEN: 'fake' }, async (url, init) => {
    calls++;
    assert.equal(url, 'https://settley.fly.dev/subscribe');
    assert.equal(init.headers.Authorization, 'Bearer fake');
    assert.equal(JSON.parse(init.body).email, 'reader@example.invalid');
    return new Response('{}', {status: 200});
  });
  assert.equal((await api.POST(request({ email: 'invalid' }))).status,400);
  assert.equal((await api.POST(request({ email: 'reader@example.invalid' }, { origin: 'https://foreign.invalid' }))).status,403);
  assert.equal((await api.POST(request({ email: 'reader@example.invalid' }, { 'content-type': 'text/plain' }))).status,415);
  assert.equal(calls,0);
  assert.equal((await api.POST(request({ email: 'reader@example.invalid' }))).status,200);
  assert.equal(calls,1);
});
test('edge limit is scoped and forwards exactly once', async () => {
  const edge = fs.readFileSync(path.join(__dirname,'../netlify/edge-functions/newsletter-rate-limit.js'),'utf8');
  const m = await import(`data:text/javascript;base64,${Buffer.from(edge).toString('base64')}`);
  assert.deepEqual(m.config,{path:'/api/newsletter',rateLimit:{windowLimit:5,windowSize:60,aggregateBy:['ip','domain']}});
  let calls=0;
  const result = await m.default(request({email:'invalid'}), { next: async()=>{ calls++; return new Response('invalid',{status:400}); } });
  assert.equal(calls,1);
  assert.equal(result.headers.get('x-newsletter-guard'),'1');
  assert.equal(result.status,400);
});
