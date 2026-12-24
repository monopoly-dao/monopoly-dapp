# Settley Product Marketing Context

## One-Line Positioning

Settley is building infrastructure for documented ownership and conditional liquidity across real-world assets.

## What Settley Is Building

The proposed framework connects eligible real assets with documented rights, tokenized interests and funded purchase or credit facilities. Property was an earlier proof of concept. Asset #001 is silver bullion; purchase is confirmed, while title, custody, dated valuation, tokenization and conditional liquidity remain to be validated.

The current public experience is an evidence register and research, not an investment or financing offering. The proposed infrastructure is asset-agnostic, with asset-specific evidence, valuation, underwriting and enforceable rights.

## Proposed future-state audience roles (not current services)

- Asset owners: bring eligible assets onchain and raise money against them without forcing a full sale.
- Buyers/investors: own part of an asset with clearer rights, records, and documents.
- Lenders: provide stablecoins against real-asset collateral with agreed rates and repayment dates.
- Deployers/admins: package property or other asset inventory into compliant structures for buyers and lenders.

## Plain-language future-state patterns (qualify as proposed)

- `Own part of a property.`
- `Buy property tokens.`
- `Buy tokens that represent property ownership.`
- `Lend against a property and accept the asset as collateral.`
- `Raise money without selling the whole asset.`
- `Bring eligible assets onchain.`
- `Infrastructure for tokenized real assets.`
- `Buy ownership, fund a loan, or raise against collateral.`
- `Own property through tokens.`

## Technical Language That Is Allowed In Deeper Copy

- tokenized ownership
- asset-specific lending vault
- compliance checks
- collateral
- stablecoin settlement
- repayment date
- enforcement path
- onchain and offchain
- legal wrapper
- transfer restrictions

## Banned Or Risky Wording

- Do not describe Settley as only a `real-estate platform`.
- Do not use unexplained `LP` language in public UI.
- Do not use vague phrases like `asset-backed opportunities` unless the surrounding copy explains ownership or lending.
- Do not use abstract copy like `opened to capital`.
- Do not use `on-chain` or `off-chain`; use `onchain` and `offchain`.

## Brand Presentation Rules

- Use the shared `SettleyLogo` component for visible Settley branding.
- Default to `SettleyLogo colour='new'`, which renders the canonical `dapp/public/svg/Settley.svg` brand mark.
- Treat `Logo DARK.svg` and `Logo WHITE.svg` as compact legacy marks, not the default Settley logo.
- Do not write `Settley.` as styled text to imitate the logo.
- Keep the logo separate from editorial headings. `font-playfair` can be used for headings, but not for the brand wordmark.
- Auth, dashboard, and marketing surfaces should share the same brand system: logo component, existing color tokens, and clear asset-agnostic copy.

## Source Material

- Current working paper: https://doi.org/10.5281/zenodo.25418437 (bundled PDF is an earlier edition).
- Stellar architecture plan: `docs/settley-stellar-technical-architecture.md`
