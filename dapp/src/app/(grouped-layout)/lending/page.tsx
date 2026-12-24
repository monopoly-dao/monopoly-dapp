import {
  ExploreJourneys,
  JourneyCards,
  JourneyHero,
  journeyMetadata,
  JourneySection,
  lenderContact,
} from '../_components/AssetJourney';

export function generateMetadata() {
  return journeyMetadata(
    '/lending',
    'Asset-backed lending',
    'Understand asset-backed lending, collateral, repayment terms and the conditional liquidity framework being developed by Settley.'
  );
}

export default function LendingPage() {
  return (
    <>
      <JourneyHero
        breadcrumb='For lenders'
        label='Asset-backed lending'
        title='Lend against valuable assets.'
        description='Explore the framework for loans secured by eligible assets, including how collateral, repayment and recovery would work.'
        actions={[
          { label: 'Register lending interest', href: lenderContact },
          { label: 'Read the protocol', href: '/protocol' },
        ]}
      />
      <JourneyCards
        title='What backs a loan?'
        cards={[
          {
            title: 'The collateral',
            copy: 'The asset the borrower owns, its valuation and the rights over it that can be pledged.',
          },
          {
            title: 'The loan',
            copy: 'The amount requested, the rate, repayment date and the terms a lender would review.',
          },
          {
            title: 'The risk',
            copy: 'The borrower may stop paying or the asset may lose value. Collateral does not guarantee repayment.',
          },
        ]}
      />
      <JourneySection
        title='Review the collateral and the terms.'
        actions={[
          { label: 'Explore the vault', href: '/vaults#lenders' },
          { label: 'Contact Settley', href: lenderContact },
        ]}
      >
        <p>
          A secured loan may give lenders rights over collateral. Recovery
          depends on the agreement, enforceable rights and the value of that
          asset.
        </p>
        <p>
          Settley’s vault demo shows how these terms could be presented before a
          lender makes a funding decision.
        </p>
      </JourneySection>
      <ExploreJourneys current='/lending' />
    </>
  );
}
