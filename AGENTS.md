# Settley Agent Context

This repo is for Settley, maintained under the Monopoly DAO GitHub organization.

## Product Positioning Rules

- Settley is real-asset infrastructure, not merely a real-estate marketplace.
- The public positioning is asset-agnostic real-asset infrastructure. Property is an earlier proof of concept; the first confirmed physical asset acquisition is silver bullion (Asset #001).
- Settley exists to make eligible assets easier to own, finance, collateralize, and settle onchain.
- Public copy should stay simple and distinguish documented evidence from plans: acquisition, title, custody, dated valuation, tokenization and conditional liquidity. Do not present any unvalidated stage as complete.
- Use `property` for the asset users care about and `tokens` for what investors buy or hold.
- Technical pages and internal docs may use tokenization, lending vaults, compliance, collateral, onchain/offchain settlement, repayment, and enforcement language.
- Do not reduce Settley to "just real estate" in FAQs, metadata, docs, authenticated investor flows, or future landing copy.
- Use `onchain` and `offchain` spelling.
- Avoid unexplained `LP` language in public UI. Prefer `lender` or `liquidity provider` only when the audience is technical enough for it.

## Source Material

- Current protocol working paper: https://doi.org/10.5281/zenodo.25418437 (version-independent DOI; bundled PDF is an earlier edition).
- Stellar architecture plan: `docs/settley-stellar-technical-architecture.md`
- Product marketing context: `.agents/product-marketing.md`

## Copy Guardrails

- Homepage and public navigation should lead with real assets and the evidence register, not property-first positioning. Existing property workflows are demos, not current offerings.
- FAQs and deeper copy should preserve the broader infrastructure story.
- Technical or future-state capability wording (qualify as proposed; do not invite investment, lending or borrowing):
  - `Own part of a property or asset.`
  - `Buy property tokens.`
  - `Buy tokens that represent property ownership.`
  - `Lend against real-asset collateral.`
  - `Raise money without selling the whole asset.`
  - `Infrastructure for tokenized real assets.`
- Avoid vague or narrow wording:
  - `real-estate platform` as the whole category
  - `asset-backed opportunities` without explaining ownership or lending
  - `opened to capital`
  - unexplained `LPs`
  - `on-chain` or `off-chain`

## Brand And UI Rules

- Use the shared `SettleyLogo` component for visible Settley wordmarks. Do not recreate the logo with typed text such as `Settley.` or a page-specific font class.
- The canonical public brand mark is `SettleyLogo colour='new'`, which renders `dapp/public/svg/Settley.svg`. Use this by default for auth, landing, and dashboard brand placement.
- `Logo DARK.svg` and `Logo WHITE.svg` are compact legacy marks. Do not use them for new brand placements unless the user explicitly asks for the compact mark.
- Brand logo assets live in `dapp/public/svg/` and are exposed through `dapp/src/components/SettleyLogo.tsx`.
- Use existing font tokens instead of inventing page-local brand typography:
  - `font-n-montreal` for the core product UI where the existing app uses it.
  - `font-inter` for dense body copy, forms, captions, and dashboard text.
  - `font-playfair` only for editorial/section headings where the current design already uses that treatment, never for the Settley wordmark.
- Public pages and authenticated pages should feel like the same product. When porting UI from another branch, preserve the shared logo, color tokens, button style, and copy rules before changing layout.
- Do not hard-code one-off logo text, brand colors, or new font families in individual pages unless a design-system file or shared component is updated at the same time.
