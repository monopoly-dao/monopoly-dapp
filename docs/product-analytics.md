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

PostHog captures only explicit-consent browser activity. Counts are not all site traffic; multiple devices or withdrawn/recreated consent IDs will affect them. Search Console remains an aggregate acquisition/reporting source, not a signup denominator. Existing backend auth records count actual registrations/verified identities; demo backend records count actual test-chain positions. No read of those production datasets is needed to enable this PR. Use aggregate counts via authorised operator only; never compare different populations as exact conversion.

## Preserve GA4 acquisition without loading a tag

The owner chose to keep both providers under the explicit optional analytics choice. Existing GA4 web measurement ID **G-6KTMP46N1M** is preserved. Its former unconditional script is removed; a narrowly scoped EU Measurement Protocol server relay sends only consented public-page acquisition data. GA4 does not receive product events, authenticated routes, checkout/balance/credit interactions, cookie contents, raw referrer, ID or query strings, or the PostHog browser UUID. No Google tag or SDK loads, so property-level Enhanced Measurement cannot attach listeners to our SPA. Stated acquisition permission covers both named providers, with separate random browser IDs (90-day browser expiry). GA4 tab session ID is an opaque numeric time-based key, rotated after 30 minutes of inactivity; no invented engagement time is sent. The relay forwards no visitor IP or browser headers.

Only fixed public route categories are allowed, with article detail grouped under /articles and known silver detail included; demo dynamic listing paths, login/signup/dashboard/portfolio and all private paths are excluded from GA4. Source is restricted to the five allowlisted UTM values or a known referring hostname classified locally after consent. Never forward the raw referrer. Campaign details (when a known source exists) and one coarse canonical page_view per rendered public path go to the existing property. No duplicative signup/preview actions. Google explicitly warns fully server-side Measurement Protocol reports can lack original session attribution; this privacy-scoped measurement is not directly comparable to historic unrestricted GA4 sessions or engagement. Compare public page_view event counts and register an event-scoped acquisition_channel dimension if the owner agrees; validate actual standard reports rather than promising equivalence. Search Console indexing and traffic reports remain unaffected.

**Release gate:** the existing Google Analytics collection stops if this draft is deployed without configuring this relay. Do not merge before the owner has configured the existing web stream and verified the presence-only readiness and privacy controls (or explicitly approves an interruption). Google Analytics Admin permission/secret is not inferred from Search Console access.

1. In the existing GA4 property (Admin > Data streams), locate the web stream whose Measurement ID matches G-6KTMP46N1M exactly. No new property or stream.
2. In that stream, go to Measurement Protocol API secrets and create/manage a secret specifically for the server relay. Use the private server environment variable GA4_MEASUREMENT_PROTOCOL_SECRET in Netlify's Functions Production context (mark secret; never send in chat, repository or frontend). Set SETTLEY_GA4_SERVER_ENABLED=true in Functions Production only. Set NEXT_PUBLIC_SETTLEY_GA4_ENABLED=true in Builds Production only to enable the consented browser sender.
3. Confirm both providers' retention and privacy disclosure, GA4 data sharing/advertising settings and the existing stream identity. The payload explicitly denies ad user data/personalization. The relay is disabled without the private secret and both appropriate flags. The server accepts only the known HTTPS production origin, same-origin fetch metadata, body under 1024 bytes and exact vocabulary. Netlify's second code-based edge rule (60 requests/minute/IP+domain on /api/analytics/ga4) protects the relay, separate from the existing newsletter rule. No automated requests to validate limits on production.
4. HEAD /api/analytics/ga4 on the canonical production host gives 204 only when server flag and secret are present; not proof of ingestion. Confirm effective edge rule in deployment log (second exact rule) and safe privacy test on local mocked transport. Explicitly approve one owner-controlled consented synthetic public page_view to verify GA4 DebugView/realtime after provider setup, with no signups or financial actions. The Google 204 response alone is not proof of ingestion.

Official: [GA4 Measurement Protocol sending](https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events), [reference](https://developers.google.com/analytics/devguides/collection/protocol/ga4/reference), [pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views), [Enhanced Measurement](https://support.google.com/analytics/answer/9216061), [policy](https://developers.google.com/analytics/devguides/collection/protocol/ga4/policy). No provider secrets or accounts modified by this PR.

## Set up PostHog (owner or authorised operator; no paid upgrade)

1. Create a **separate EU Cloud project** for Settley (not Bird or any preview/staging data). No credit card; configure hard billing limits before activation.
2. In project settings disable person profiling, recording/replay, autocapture and any other default ingestion features. Enable **discard client IP data**, disable GeoIP enrichment and configure the shortest appropriate retention; confirm contract/DPA, privacy disclosures and accessible deletion process before enabling. Transport uses the browser's network IP, but no IP is included in event fields. PostHog manual capture is best-effort, not a financial ledger.
3. In Netlify, configure **build-time** `NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN` to the EU project's write-only `phc_…` project token, not a personal API key or secret. This public project token is expected in client code. Set `NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED=true` only in production after settings and privacy review. Without either provider configured, no analytics UI, storage write, or requests. Each provider is separately enableable and the joint disclosure covers both. Production host allowlist is settley.co / www.settley.co; previews never send. Withdrawals stop subsequent events immediately and remove the browser ID from local storage where storage is writable. If browser storage is full/read-only, the in-memory revoke latch blocks capture for the current document and removal is attempted; storage persistence across reload cannot be guaranteed while storage is inaccessible. An explicit successful new opt-in is required to clear the latch. Consent and accepted browser ID expire after 90 days, and invalid/expired local records are purged on access. Prior collected events are not automatically deleted by expiry or withdrawal; configure provider retention and ensure a deletion process before enabling.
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

- `cd dapp && node --test tests/*.test.cjs` — 28 tests including consent failure, provider-isolation and GA4 relay contract tests.
- Build with fictional values only: `NEXT_PUBLIC_SETTLEY_ANALYTICS_ENABLED=true NEXT_PUBLIC_SETTLEY_POSTHOG_TOKEN=phc_fixture NEXT_PUBLIC_SETTLEY_GA4_ENABLED=true NEXTAUTH_SECRET=isolated-test-not-live NEXTAUTH_URL=http://127.0.0.1:4328 npm run build`.
- Run the local production server with the same fixture auth settings on 127.0.0.1:4328. With Playwright and Chrome available, `node tests/product-analytics-browser.cjs` intercepts every canonical-domain request and remaps to loopback, intercepts both PostHog and GA4 relay requests before network, mocks the signup and session endpoints, and issues only a fictional local JWT. No production analytics or email submission. A non-default Playwright installation can be passed using `PLAYWRIGHT_MODULE`; Chrome executable using `CHROME_PATH`.
- Both mobile 390px and desktop 1280px: opt-in and decline, source capture, consented listings → silver detail → preview, exactly one preview event, fictional successful signup, authenticated Demo/Live mode, withdrawal immediately blocks events, no sensitive values in analytics payload, no unexpected writes/page errors. Live PostHog project ingestion is not verified; project is not connected by this PR.
