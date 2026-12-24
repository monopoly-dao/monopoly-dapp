const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../src/lib/account-display.ts'),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const m={exports:{}};new Function('exports','module',code)(m.exports,m);
const {moneyOrUnavailable,numberOrUnavailable,transactionLabel}=m.exports;
test('actual zero, amount precision and missing values remain distinct',()=>{assert.equal(moneyOrUnavailable(0),'$0.00');assert.equal(moneyOrUnavailable('87.5'),'$87.50');assert.equal(moneyOrUnavailable(-5),'-$5.00');for(const v of [undefined,null,'',NaN,Infinity,'junk'])assert.equal(moneyOrUnavailable(v),'—');assert.equal(numberOrUnavailable('0.12345678'),'0.12345678')});
test('transaction labels cover actual backend event types',()=>{assert.equal(transactionLabel('boughtListed'),'Bought');assert.equal(transactionLabel('listed'),'Listed');assert.equal(transactionLabel('sold'),'Sold');assert.equal(transactionLabel('unknown'),'Activity')});
test('authenticated surfaces no longer contain fabricated repayments or mock identities',()=>{const root=path.join(__dirname,'../src/app/(grouped-layout)/dashboard');function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):e.name.endsWith('.tsx')?[path.join(p,e.name)]:[])}for(const f of walk(root)){const s=fs.readFileSync(f,'utf8');assert.doesNotMatch(s,/53200|mock_user|useGetUserLoansQuery|useGetUserLendPositionsQuery|useGetUserSubmissionsQuery|useRepayMutation/)}const guard=fs.readFileSync(path.join(__dirname,'../src/middleware.ts'),'utf8');assert.match(guard,/\/dashboard\/:path\*/);assert.match(guard,/\/portfolio\/:path\*/)});

test('profile creation is only shown for confirmed absent profile',()=>{const missing=m.exports.profileRecordMissing;assert.equal(missing({status:200,data:null},null),true);assert.equal(missing(undefined,{status:400,data:{status:400,message:'Error retrieving user details'}}),true);assert.equal(missing(undefined,{status:503,data:{message:'Service unavailable'}}),false);assert.equal(missing({status:200,data:null},{status:503,data:{message:'Service unavailable'}}),false);assert.equal(missing(undefined,{status:400,data:{status:400,message:'Other error'}}),false);assert.equal(missing({status:200,data:{firstName:'Alex'}},null),false)});
test('fixture lending and submissions never issue network mutations and session updates cannot replace identity',()=>{const vault=fs.readFileSync(path.join(__dirname,'../src/api/vaults/index.ts'),'utf8');assert.doesNotMatch(vault,/method:\s*['"](?:POST|PUT|PATCH|DELETE)['"]|transformResponse/);const auth=fs.readFileSync(path.join(__dirname,'../src/app/_lib/auth.ts'),'utf8');assert.match(auth,/if \(trigger === ['"]update['"]\) return token;/);assert.doesNotMatch(auth,/checks:\s*\[['"]none['"]\]/)});
