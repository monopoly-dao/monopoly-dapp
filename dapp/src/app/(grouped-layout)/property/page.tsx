import {
  ExploreJourneys,
  JourneyCards,
  JourneyHero,
  journeyMetadata,
  JourneyPhoto,
  JourneySection,
} from '../_components/AssetJourney';

export function generateMetadata() {
  return journeyMetadata(
    '/property',
    'Fractional property ownership',
    'Understand fractional property ownership, the rights associated with a share, and explore Settley’s interactive property demos.',
    '/images/landing-banner.png'
  );
}

export default function PropertyPage() {
  return (
    <>
      <JourneyHero
        breadcrumb='Property'
        label='Fractional property ownership'
        title='Own a share of property.'
        description='You don’t have to buy the whole building to have an economic interest in property. Explore how fractional ownership can work.'
        actions={[
          {
            label: 'Browse property demos',
            href: '/listings?assetClass=property',
          },
          { label: 'Raise capital', href: '/raise-capital' },
        ]}
      >
        <JourneyPhoto
          src='/images/landing-banner.png'
          alt='Illustrative residential property'
          caption='Illustrative property photography.'
        />
      </JourneyHero>
      <JourneyCards
        title='What does owning a share mean?'
        cards={[
          {
            title: 'The property',
            copy: 'The building, its location, valuation and the costs of owning it.',
          },
          {
            title: 'Your share',
            copy: 'A token may represent an interest in the entity that owns the property rather than a share of the building’s title deed.',
          },
          {
            title: 'Costs and rights',
            copy: 'Know what you own, what it costs and the conditions under which you could sell your share.',
          },
        ]}
      />
      <JourneySection
        title='Explore the property demos.'
        actions={[
          {
            label: 'Browse property listings',
            href: '/listings?assetClass=property',
          },
          { label: 'Try the vault', href: '/vaults#playground' },
        ]}
      >
        <p>
          The property listings are Settley’s proof of concept. Explore how
          asset tokens, documents and vault terms appear together using
          illustrative listings.
        </p>
      </JourneySection>
      <ExploreJourneys current='/property' />
    </>
  );
}
