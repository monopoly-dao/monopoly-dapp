import { silverAsset } from '@/constants/assetRecords';

import {
  ExploreJourneys,
  JourneyCards,
  JourneyHero,
  journeyMetadata,
  JourneySection,
} from '../_components/AssetJourney';
import AssetEditorial from '../listings/_components/AssetEditorial';

export function generateMetadata() {
  return journeyMetadata(
    '/precious-metals',
    'Precious metals ownership',
    'Explore Settley’s first acquired asset, 5 troy oz of physical silver, and how precious metals can fit into asset ownership.',
    '/images/asset-editorial.webp'
  );
}

export default function PreciousMetalsPage() {
  return (
    <>
      <JourneyHero
        breadcrumb='Precious metals'
        label='Physical assets'
        title='Precious metals ownership.'
        description='Physical silver is our first acquired asset. Explore its record and the framework for representing real-asset ownership digitally.'
        actions={[
          { label: 'View our silver asset', href: silverAsset.href },
          {
            label: 'Browse precious metals',
            href: '/listings?assetClass=precious-metals',
          },
        ]}
      >
        <figure>
          <AssetEditorial className='rounded-[8px] h-[260px] sm:h-[360px]' />
          <figcaption className='mt-3 flex flex-wrap gap-x-3 text-sm text-dark-grey'>
            <span className='font-medium text-navy'>
              {silverAsset.id} · {silverAsset.quantity} ·{' '}
              {silverAsset.acquisition}
            </span>
            <span>Illustrative bullion photography.</span>
          </figcaption>
        </figure>
      </JourneyHero>
      <JourneyCards
        title='From physical asset to digital ownership.'
        cards={[
          {
            title: 'Acquire',
            copy: 'Start with a real asset. Settley purchased and paid for five troy ounces of silver.',
          },
          {
            title: 'Document',
            copy: 'Ownership records describe the asset and the rights attached to it.',
          },
          {
            title: 'Represent',
            copy: 'A token can represent a legally structured interest in an asset, depending on its terms.',
          },
        ]}
      />
      <JourneySection
        title='Can precious metals help raise capital?'
        actions={[
          { label: 'Explore raising capital', href: '/raise-capital' },
          { label: 'Read the protocol', href: '/protocol' },
        ]}
      >
        <p>
          Precious metals may be used as collateral. Any loan depends on asset
          eligibility, valuation, agreed terms and available funding.
        </p>
      </JourneySection>
      <ExploreJourneys current='/precious-metals' />
    </>
  );
}
