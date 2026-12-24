# Settley product analytics — measurement plan (v1)

## The product questions

1. Which discovery channels reach a relevant asset? Where does discovery fall away?
2. Do browsers that explore an asset proceed into signup and an authenticated session?
3. Which product surfaces lead to a meaningful demo interaction, rather than a shallow visit?
4. Do consenting browsers return to interact within 7 days? Is interest in physical silver distinct from the property demo?

**Current north star:** weekly distinct consenting browsers completing a meaningful demo interaction (silver preview interaction, property preview completion, or acknowledged demo property order). Count browser IDs, not members or investors. Treat demo engagement as product learning, not commercial traction. Track demo order acknowledgements separately from local previews. Do not treat a click, page view, fixture or demo token as verified ownership.

**Future commercial north star:** weekly unique verified owners completing a meaningful real ownership/funding action, counted from the authorised backend ledger. Not available here; do not create this event from wallet/credit UI, preview results, balances, or a client response. Backend settlement/ownership record, not PostHog, will be authoritative.

## Events and ownership

All event payloads contain only a manually allowed event name, random browser UUID and the following optional fixed vocabulary. No raw URL, referrer, email, wallet address, account ID, property ID, balances, inputs, form contents or credit amounts. No automatic events, session replay, identify, alias or user profiles.

| Event | Actual trigger | Allowed property |
|---|---|---|
| discovery_viewed | Public home, protocol, article or asset-category route rendered | page: home/articles/protocol/property/precious_metals |
| listings_viewed | Listings route rendered | none |
| asset_detail_viewed | Silver record or valid property detail data rendered | asset_category: property/precious_metals |
| signup_viewed | Signup route rendered | none |
| signup_started | Valid email-signup submit or Google signup click | method: email/google |
| signup_request_accepted | Email registration endpoint returned success, before email verification | method: email |
| login_started | Valid login submit or Google login click | method: email/google |
| account_session_seen | NextAuth confirmed session with backend identity and token, at most once per loaded root/transition; **not necessarily a new member** | none |
| dashboard_viewed | Authenticated account shell rendered or demo/live view changed | network: demo/live; live funding remains unavailable |
| asset_preview_interacted | Explicit silver preview tab or input action; no inputs sent | asset_category: precious_metals |
| demo_action_explored | Explicit property demo tab selection | asset_category: property; network: demo |
| demo_preview_completed | Local property borrow/lend fixture resolved | asset_category: property; network: demo |
| demo_order_acknowledged | Existing demo property purchase API acknowledged | asset_category: property; network: demo |

The three discovery events can include `acquisition_channel` only from an exact allowlist of UTM source values: x/twitter → x, instagram, linkedin, google, newsletter. Unknown or absent remains unattributed. No campaign names, referrer parsing or raw query strings. Use `?utm_source=x` etc on links to support the breakdown.

PostHog captures only explicit-consent browser activity. Counts are not all site traffic; multiple devices or withdrawn/recreated consent IDs will affect them. Search Console remains an aggregate acquisition/reporting source, not a signup denominator. Existing backend auth records count actual registrations/verified identities; demo backend records count actual test-chain positions. No read of those production datasets is needed to enable this PR. Use aggregate counts via authorised operator only; never compare different populations as exact conversion. GA4 previously initialized globally without a consent choice; that unconditional loader is removed. If GA4 is still required, reintroduce only through a separate approved, minimized, consent-gated marketing-only configuration. Historical GA4 reports remain historical; Search Console is unaffected.

## Set up PostHog (owner or authorised operator; no paid upgrade)

1. Create a **separate EU Cloud project** for Settley (not Bird or any preview/staging data). No credit card; configure hard billing limits before activation.
2. In project settings disable person profiling, recording/replay, autocapture and any other default ingestion features. Enable **discard client IP data**, disable GeoIP enrichment and configure the shortest appropriate retention; confirm contract/DPA, privacy disclosures and accessible deletion process before enabling. Transport uses the browser's network IP, but no IP is included in event fields. PostHog manual capture is best-effort, not a financial ledger.
3. In Netlify, configure **build-time** `NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN` to the EU project's write-only `phc_…` project token, not a personal API key or secret. This public project token is expected in client code. Set `NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED=true` only in production after settings and privacy review. Without both, no analytics UI, storage write, or requests. Production host allowlist is settley.co / www.settley.co; previews never send. Withdrawals stop subsequent events immediately and remove the browser ID from local storage. Consent and accepted ID expire after 90 days.
4. Use the exact production build through approved release; verify a consenting **synthetic test** browser in a dedicated EU test project with isolated build/domain configuration before real collection, or inspect one owner-controlled event in live if separately approved. Do not enter financial data or perform real transactions to validate. Browser tests mock the fixed ingestion endpoint.
5. Create saved insights in PostHog:
   - Funnel: discovery_viewed → listings_viewed → asset_detail_viewed (7 days, optional first-step channel breakdown).
   - Funnel: asset_detail_viewed → signup_viewed → signup_started → account_session_seen (7 days); filter method for email and optionally insert signup_request_accepted. Label session seen, not verified registration.
   - Funnel: account_session_seen → dashboard_viewed (demo) → demo_order_acknowledged, and separate preview engagement trend. Use an OR filter across asset_preview_interacted, demo_preview_completed, demo_order_acknowledged for weekly distinct browsers.
   - Retention: initial meaningful interaction → subsequent meaningful interaction on day 1/day 7; show consented browser cohort denominators and incomplete windows.
   - Compare property vs precious metals asset-detail/preview counts; test/live mode separate, never combine as revenue.
6. Weekly review: show step denominators and conversion, biggest drop-off only after sufficient sample, weekly engaged browsers, 7-day return of mature cohorts and one experiment hypothesis. With the first 20–30 consented journeys, prefer qualitative feedback over overinterpreting rates.

Relevant official docs: [Capture API](https://posthog.com/docs/api/capture), [anonymous vs identified](https://posthog.com/docs/data/anonymous-vs-identified-events), [privacy/data storage](https://posthog.com/docs/privacy/data-storage), [GDPR guide](https://posthog.com/docs/privacy/gdpr-compliance). No new paid account, provider key, historical import or deployment has been performed by implementing this patch.

## Regression checks (local only)

- `cd dapp && node --test tests/*.test.cjs` — 17 unit tests including six new analytics contract tests.
- Build with fictional values only: `NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED=true NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN=phc_fixture NEXTAUTH_SECRET=isolated-test-not-live NEXTAUTH_URL=http://127.0.0.1:4328 npm run build`.
- Run the local production server with the same fixture auth settings on 127.0.0.1:4328. With Playwright and Chrome available, `node tests/product-analytics-browser.cjs` intercepts every canonical-domain request and remaps to loopback, intercepts all provider requests before network, mocks the signup and session endpoints, and issues only a fictional local JWT. No production analytics or email submission. A non-default Playwright installation can be passed using `PLAYWRIGHT_MODULE`; Chrome executable using `CHROME_PATH`.
- Both mobile 390px and desktop 1280px: opt-in and decline, source capture, consented listings → silver detail → preview, exactly one preview event, fictional successful signup, authenticated Demo/Live mode, withdrawal immediately blocks events, no sensitive values in analytics payload, no unexpected writes/page errors. Live PostHog project ingestion is not verified; project is not connected by this PR.
