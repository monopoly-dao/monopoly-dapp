const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/articles/availability.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
const body = 'Reviewed editorial body.';
const rule = { cmsSlug:'current-test', historicalSlug:'historic-test', bodySha256:crypto.createHash('sha256').update(body).digest('hex') };
const m = { exports: {} };
new Function('exports','module','require',code)(m.exports,m,(name)=>name==='./review-policy.json'?[rule]:require(name));
const {getArticleAvailability}=m.exports;
const response = (status, value) => new Response(JSON.stringify(value), {status,headers:{'content-type':'application/json'}});
const published = {status:200,data:{status:'published',slug:'current-test',content:body}};
test('reviewed article gate recognises aliases and fails closed on changed bodies, drafts, and wire status differences', async()=>{
 const previous=global.fetch;let calls=0;try {
  global.fetch=async()=>{calls++;return response(200,published)};
  assert.equal((await getArticleAvailability('nonexistent')).kind,'unavailable');assert.equal(calls,0);
  assert.equal((await getArticleAvailability('historic-test')).kind,'published');
  global.fetch=async()=>response(200,{status:200,data:{...published.data,content:body+' altered'}});assert.equal((await getArticleAvailability('historic-test')).kind,'unavailable');
  global.fetch=async()=>response(200,{status:200,data:{...published.data,status:'draft'}});assert.equal((await getArticleAvailability('historic-test')).kind,'unavailable');
  global.fetch=async()=>response(400,{status:400,message:'Article not found'});assert.equal((await getArticleAvailability('historic-test')).kind,'unavailable');
  global.fetch=async()=>response(200,{status:400,message:'Article not found'});assert.equal((await getArticleAvailability('historic-test')).kind,'unavailable');
  global.fetch=async()=>response(404,{});assert.equal((await getArticleAvailability('historic-test')).kind,'unavailable');
  global.fetch=async()=>response(400,{status:400,message:'Other error'});await assert.rejects(getArticleAvailability('historic-test'));
  global.fetch=async()=>response(503,{});await assert.rejects(getArticleAvailability('historic-test'));
 } finally {global.fetch=previous;}
});
