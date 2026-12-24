const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const ts=require('typescript');
const {NextRequest}=require('next/server');
function compile(file){return ts.transpileModule(fs.readFileSync(path.join(__dirname,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText}
const shared={exports:{}};new Function('exports','module',compile('../src/lib/ga4-acquisition.ts'))(shared.exports,shared);
const code=compile('../src/app/api/analytics/ga4/route.ts');
function route(env,fetch){const m={exports:{}};new Function('exports','module','require','process','fetch',code)(m.exports,m,name=>name==='server-only'?{}:name==='@/lib/ga4-acquisition'?shared.exports:require(name),{env},fetch);return m.exports}
const origin='https://settley.co';
const body={page:'articles',source:'x',clientId:'827287bc-778c-42d5-953d-5b7284955a02',sessionId:Math.floor(Date.now()/1000),consent:true};
const env={SETTLEY_GA4_SERVER_ENABLED:'true',GA4_MEASUREMENT_PROTOCOL_SECRET:'fictional-secret'};
function request(input=body,headers={}){return new NextRequest(origin+'/api/analytics/ga4',{method:'POST',body:JSON.stringify(input),headers:{host:'settley.co',origin,'sec-fetch-site':'same-origin','content-type':'application/json',...headers}})}
test('only exact public categories, recognized source and no consentless/private input',async()=>{
 const api=route(env,()=>assert.fail('provider called'));
 for(const input of [{...body,consent:false},{...body,page:'dashboard'},{...body,page:'/listing/private-id'},{...body,clientId:'email@example.invalid'},{...body,source:'arbitrary-source'},{...body,amount:20},{...body,page:'constructor'},{...body,sessionId:-1}]) assert.equal((await api.POST(request(input))).status,400);
 assert.equal((await api.POST(request(body,{origin:'https://evil.invalid'}))).status,403);
 assert.equal((await api.POST(request(body,{'sec-fetch-site':'cross-site'}))).status,403);
 assert.equal((await api.POST(request(body,{host:'preview.netlify.app'}))).status,403);
 assert.equal((await api.POST(request(body,{'content-type':'text/plain'}))).status,415);
 assert.equal((await api.POST(request({...body,extra:'a'.repeat(1100)}))).status,413);
 assert.equal((await route({},()=>assert.fail('provider called unconfigured')).POST(request())).status,503);
});
test('fixed existing GA4 stream, EU transport, independent pseudonym and minimal page view; no forwards of headers',async()=>{
 const api=route(env,async(url,init)=>{
  assert.equal(url.origin,'https://region1.google-analytics.com');
  assert.equal(url.pathname,'/mp/collect');
  assert.equal(url.searchParams.get('measurement_id'),'G-6KTMP46N1M');
  assert.equal(url.searchParams.get('api_secret'),'fictional-secret');
  assert.deepEqual(init.headers,{'Content-Type':'application/json'});
  assert.equal(init.redirect,'error');
  assert.deepEqual(JSON.parse(init.body),{client_id:body.clientId,consent:{ad_user_data:'DENIED',ad_personalization:'DENIED'},events:[
   {name:'campaign_details',params:{source:'x',medium:'social',session_id:body.sessionId}},
   {name:'page_view',params:{page_location:'https://settley.co/articles',page_title:'articles',session_id:body.sessionId,acquisition_channel:'x'}}
  ]});
  return new Response(null,{status:204});
 });
 const res=await api.POST(request(body,{'referer':'https://settley.co/secret?email=private','cookie':'private','x-forwarded-for':'127.0.0.1'}));
 assert.equal(res.status,204);assert.equal(await res.text(),'');
});
test('readiness is presence-only and source/route vocabulary does not send input strings',async()=>{
 const api=route(env,()=>assert.fail('provider called during readiness'));
 const readiness=await api.GET(new NextRequest(origin+'/api/analytics/ga4',{headers:{host:'settley.co'}}));
 assert.equal(readiness.status,204);assert.equal(await readiness.text(),'');assert.equal(readiness.headers.get('cache-control'),'no-store');
 assert.equal((await route({},()=>assert.fail('provider called during readiness')).GET(new NextRequest(origin+'/api/analytics/ga4',{headers:{host:'settley.co'}}))).status,503);
 assert.equal((await api.GET(new NextRequest(origin+'/api/analytics/ga4',{headers:{host:'preview.netlify.app'}}))).status,503);
 assert.equal(shared.exports.ga4Page('/articles/random-private-looking-slug'),'articles');
 assert.equal(shared.exports.ga4Page('/dashboard/123'),null);
 assert.equal(shared.exports.ga4Source('?utm_source=email%40example.invalid','https://evil.invalid/person'),null);
 assert.equal(shared.exports.ga4Source('','https://t.co/private'), 'x');
});
test('second Netlify shared limit is confined to GA4 relay',async()=>{
 const edge=fs.readFileSync(path.join(__dirname,'../netlify/edge-functions/ga4-rate-limit.js'),'utf8');
 const m=await import(`data:text/javascript;base64,${Buffer.from(edge).toString('base64')}`);
 assert.deepEqual(m.config,{path:'/api/analytics/ga4',rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip','domain']}});
 const out=await m.default(request(),{next:async()=>new Response(null,{status:204})});
 assert.equal(out.headers.get('x-ga4-guard'),'1');
});
