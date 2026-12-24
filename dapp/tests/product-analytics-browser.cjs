// Run against local production build made with fixture-only phc_fixture token.
// All canonical-host requests are remapped to localhost and EVERY external request is intercepted.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { encode } = require('next-auth/jwt');
const local = process.env.TEST_ORIGIN || 'http://127.0.0.1:4328';
const origin = 'https://settley.co';
const settingsKey = 'settley_analytics_consent_v2';
const cors = {'access-control-allow-origin':origin,'access-control-allow-headers':'content-type,authorization','access-control-allow-methods':'POST,GET,OPTIONS'};
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless:true, args:['--no-sandbox'],
  });
  try {
    for (const width of [390, 1280]) {
      const events=[], gaEvents=[], writes=[];
      let fixtureAuthenticated = false;
      const fixtureUser = { token:'fixture-secret-token', email:'private-fixture@example.invalid', userFirebaseId:'private-fixture-user' };
      const context = await browser.newContext({ viewport:{width,height:844} });
      await context.route('**/*', async route => {
        const req=route.request(), url=new URL(req.url());
        if (url.hostname==='eu.i.posthog.com') {
          if(req.method()==='OPTIONS') return route.fulfill({status:204,headers:cors});
          const payload=req.postDataJSON();
          assert.equal(payload.api_key,'phc_fixture','never use a production token in fixture browser');
          events.push(payload);
          return route.fulfill({status:200,headers:cors,json:{status:1}});
        }
        if(url.origin===origin) {
          if(url.pathname==='/api/analytics/ga4' && req.method()==='POST'){gaEvents.push(req.postDataJSON());return route.fulfill({status:204});}
          if (url.pathname==='/api/silver-spot') return route.fulfill({status:200,json:{priceChf:42,chfPerUsd:.8,updatedAt:new Date().toISOString()}});
          if (url.pathname==='/api/auth/session') return route.fulfill({status:200,json:fixtureAuthenticated ? {...fixtureUser,expires:new Date(Date.now()+600000).toISOString()} : {}});
          // Do not let a POST reach any local or external service.
          if(req.method()!=='GET' && req.method()!=='HEAD') { writes.push(req.url()); return route.abort(); }
          const headers = await req.allHeaders();
          const response = await route.fetch({url:local+url.pathname+url.search,headers:{...headers,host:new URL(local).host}});
          return route.fulfill({response});
        }
        if (url.hostname==='settley-auth.fly.dev' && url.pathname==='/signup') {
          if(req.method()==='OPTIONS') return route.fulfill({status:204,headers:cors});
          if(req.method()==='POST') return route.fulfill({status:200,headers:cors,json:{status:200,message:'Fixture signup accepted'}});
        }
        if(url.hostname==='settley.fly.dev') {
          if(req.method()==='OPTIONS') return route.fulfill({status:204,headers:cors});
          if(req.method()==='GET') return route.fulfill({status:200,headers:cors,json:{data:[],meta:{totalPages:1}}});
        }
        return route.abort();
      });
      const page = await context.newPage(), errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      await page.goto(origin+'/?utm_source=x&email=never-capture@example.invalid');
      await page.getByRole('region',{name:'Optional product analytics'}).waitFor();
      assert.equal(events.length,0);
      assert.equal(gaEvents.length,0);
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),settingsKey),null);
      await page.getByRole('button',{name:'Reject optional'}).click();
      assert.equal(events.length,0);
      assert.equal(gaEvents.length,0);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).choice,settingsKey),'declined');
      await page.getByRole('button',{name:'Cookie Settings'}).first().click();
      await page.getByRole('button',{name:'Allow analytics'}).click();
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem('settley_analytics_consent_v2')).choice==='accepted');
      await page.waitForTimeout(250);
      assert.equal(events.filter(e=>e.event==='discovery_viewed').length,1);
      assert.equal(events[0].properties.acquisition_channel,'x');
      assert.equal(gaEvents.length,1);assert.equal(gaEvents[0].page,'home');assert.equal(gaEvents[0].source,'x');assert.notEqual(gaEvents[0].clientId,events[0].distinct_id);
      await page.goto(origin+'/listings?assetClass=precious-metals');
      await page.waitForTimeout(350);
      assert.ok(events.some(e=>e.event==='listings_viewed'));
      await page.goto(origin+'/listing/silver-001');
      await page.getByRole('button',{name:'Borrow',exact:true}).waitFor();
      await page.getByRole('button',{name:'Borrow',exact:true}).click();
      await page.getByRole('button',{name:'Lend',exact:true}).click();
      await page.waitForTimeout(200);
      assert.ok(events.some(e=>e.event==='asset_detail_viewed'&&e.properties.asset_category==='precious_metals'));
      assert.equal(events.filter(e=>e.event==='asset_preview_interacted').length,1);
      assert.ok(events.every(e=>e.distinct_id===events[0].distinct_id));
      assert.ok(!JSON.stringify(events).includes('never-capture'));
      assert.ok(events.every(e=>e.properties.$process_person_profile===false&&e.properties.$geoip_disable===true));
      assert.ok(!events.some(e=>Object.keys(e.properties).some(k=>['email','wallet','amount','balance','url','referrer','$current_url'].includes(k))));
      const publicViews=gaEvents.length;
      await page.goto(origin+'/signup');
      await page.locator('h2:visible').filter({hasText:'Create Your Account'}).waitFor();
      await page.locator('input[id="email"]:visible').fill('synthetic@example.invalid');
      await page.locator('input[id="password"]:visible').fill('FixtureOnly9!');
      await page.locator('input[id="confirmPassword"]:visible').fill('FixtureOnly9!');
      await page.locator('button[aria-label="Sign up"]:visible').click();
      await page.locator('p:visible').filter({hasText:'Verify your email address'}).waitFor();
      await page.waitForTimeout(250);
      assert.ok(events.some(e=>e.event==='signup_viewed'));
      assert.ok(events.some(e=>e.event==='signup_started'&&e.properties.method==='email'));
      assert.ok(events.some(e=>e.event==='signup_request_accepted'&&e.properties.method==='email'));
      assert.ok(!JSON.stringify(events).includes('synthetic@example.invalid'));
      assert.ok(!JSON.stringify(events).includes('FixtureOnly9!'));
      const jwt = await encode({token:{data:fixtureUser},secret:'isolated-test-not-live',maxAge:600});
      await context.addCookies([{name:'next-auth.session-token',value:jwt,domain:'settley.co',path:'/',httpOnly:true,secure:true}]);
      fixtureAuthenticated = true;
      await page.goto(origin+'/dashboard');
      await page.getByRole('heading',{name:'Portfolio',exact:true}).waitFor();
      await page.waitForTimeout(250);
      assert.ok(events.some(e=>e.event==='account_session_seen'));
      assert.ok(events.some(e=>e.event==='dashboard_viewed'&&e.properties.network==='demo'));
      await page.getByRole('switch',{name:'Live network'}).click();
      await page.getByText('Live funding is not open yet.',{exact:true}).waitFor();
      await page.waitForTimeout(200);
      assert.ok(events.some(e=>e.event==='dashboard_viewed'&&e.properties.network==='live'));
      assert.ok(!JSON.stringify(events).includes('fixture-secret-token'));
      assert.ok(!JSON.stringify(events).includes('private-fixture'));
      assert.equal(gaEvents.length,publicViews,'no signup or account GA4 event');
      assert.ok(!JSON.stringify(gaEvents).includes('private-fixture'));
      const count=events.length;
      await page.getByRole('button',{name:'Cookie Settings'}).first().click();
      await page.getByRole('button',{name:'Reject optional'}).click();
      await page.goto(origin+'/signup'); await page.waitForTimeout(250);
      assert.equal(events.length,count);
      assert.equal(gaEvents.length,publicViews);
      assert.ok(!(await page.evaluate(key=>localStorage.getItem(key),settingsKey)).includes('id'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.deepEqual(writes,[]);
      assert.deepEqual(errors,[]);
      console.log(width,'px: pre-consent/reject/allow, source, listing → silver → preview → synthetic signup and authenticated Demo/Live dashboard, same pseudonymous ID, revoke, no writes/leaks/page errors');
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
