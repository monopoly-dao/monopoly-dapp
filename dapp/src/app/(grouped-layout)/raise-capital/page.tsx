import {
  ExploreJourneys,
  JourneyCards,
  JourneyHero,
  journeyMetadata,
  JourneySection,
  ownerContact,
} from '../_components/AssetJourney';

export function generateMetadata() {
  return journeyMetadata(
    '/raise-capital',
    'Raise capital against real assets',
    'Explore two ways to raise capital against eligible assets: selling a share or borrowing against collateral, without a full sale.'
  );
}

export default function RaiseCapitalPage() {
  return (
    <>
      <JourneyHero
        breadcrumb='Raise capital'
        label='For owners'
        title='Raise capital. Keep what you own.'
        description='Your property, precious metals or other eligible assets could help you raise money without selling everything.'
        actions={[
          { label: 'Raise from my asset', href: ownerContact },
          { label: 'How vaults work', href: '/vaults#owners' },
        ]}
      />
      <JourneyCards
        title='Two ways to raise money.'
        cards={[
          {
            title: 'Sell a share',
            copy: 'Sell a structured share of what you own and keep the rest. Your remaining ownership, income and control depend on the agreement.',
          },
          {
            title: 'Borrow against your asset',
            copy: 'Pledge eligible collateral rather than selling it. You take on debt and agree repayment terms; failure to repay may put the collateral at risk.',
          },
        ]}
      />
      <JourneySection
        title='Tell us about your asset.'
        actions={[
          { label: 'Contact Settley', href: ownerContact },
          { label: 'Try the vault', href: '/vaults#playground' },
        ]}
      >
        <p>
          What do you own? How much do you need, and when? Would you prefer to
          sell a share or borrow?
        </p>
        <p>
          Start with an email to discuss your asset, ownership records and
          funding objectives.
        </p>
      </JourneySection>
      <ExploreJourneys current='/raise-capital' />
    </>
  );
}
