import { Metadata } from 'next';
import Link from 'next/link';

import { silverAsset } from '@/constants/assetRecords';

import AssetEditorial from '../../listings/_components/AssetEditorial';
import SilverActionPreview from './_components/SilverActionPreview';

import { withPublicMetadata } from '@/lib/public-metadata';

const metadata: Metadata = {
  title: 'Silver bullion | Asset 001',
  description:
    'Settley Asset 001: 5 troy oz of physical silver, acquired December 2026.',
};
export function generateMetadata(): Metadata {
  return withPublicMetadata(
    metadata,
    '/listing/silver-001',
    '/images/asset-editorial.webp'
  );
}

const facts = [
  { label: 'Asset ID', value: silverAsset.id },
  { label: 'Asset class', value: silverAsset.assetClass },
  { label: 'Quantity', value: silverAsset.quantity },
  { label: 'Acquisition', value: 'Purchased & paid' },
  { label: 'Payment date', value: silverAsset.paymentDate },
];

export default function SilverAssetPage() {
  return (
    <div className='mt-8 mb-24 px-[5%] sm:px-[7%] font-inter'>
      <nav
        aria-label='Breadcrumb'
        className='flex flex-wrap items-center gap-2 text-sm text-dark-grey'
      >
        <Link
          href='/listings'
          className='hover:text-navy underline underline-offset-4'
        >
          Listings
        </Link>
        <span aria-hidden='true'>/</span>
        <Link
          href='/listings?assetClass=precious-metals'
          className='hover:text-navy underline underline-offset-4'
        >
          Precious metals
        </Link>
        <span aria-hidden='true'>/</span>
        <span>Asset 001</span>
      </nav>
      <div className='mt-8 mb-8 flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='text-sm text-dark-grey mb-3'>{silverAsset.id}</p>
          <h1 className='text-4xl sm:text-5xl font-medium text-navy'>
            {silverAsset.name}
          </h1>
          <p className='mt-3 text-dark-grey'>
            {silverAsset.assetClass} · {silverAsset.quantity}
          </p>
        </div>
        <span className='rounded-[6px] bg-light-green px-4 py-2 text-sm font-medium text-navy'>
          Acquired
        </span>
      </div>
      <div>
        <figure>
          <AssetEditorial
            className='rounded-2xl h-[300px] sm:h-[420px]'
            priority
          />
          <figcaption className='mt-3 text-xs text-dark-grey'>
            Illustrative bullion photography.
          </figcaption>
        </figure>
      </div>
      <div className='mt-12 mb-16 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-10 items-start'>
        <div className='flex flex-col gap-7'>
          <section
            className='border border-[#D6D3D1] rounded-[8px] bg-white p-6 sm:p-8'
            aria-labelledby='asset-record'
          >
            <h2
              id='asset-record'
              className='text-2xl font-medium text-navy mb-4'
            >
              Asset record
            </h2>
            <p className='text-dark-grey mb-4'>
              Settley’s first acquired physical asset.
            </p>
            <dl className='divide-y divide-medium-grey/60'>
              {facts.map(({ label, value }) => (
                <div
                  key={label}
                  className='flex items-start justify-between gap-4 py-4 text-sm'
                >
                  <dt className='text-dark-grey'>{label}</dt>
                  <dd className='font-medium text-navy text-right'>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section
            aria-labelledby='ownership-structure'
            className='border-t border-medium-grey pt-6'
          >
            <h2
              id='ownership-structure'
              className='text-xl font-medium text-navy'
            >
              Ownership structure
            </h2>
            <p className='mt-3 text-dark-grey'>
              Asset tokens can represent an interest in a real asset under
              defined legal terms. See how Settley structures ownership and
              collateral in the protocol.
            </p>
            <Link
              href='/protocol'
              className='mt-4 inline-block text-navy font-medium underline underline-offset-4'
            >
              Read the protocol
            </Link>
          </section>
        </div>
        <SilverActionPreview />
      </div>
      <section
        aria-labelledby='distributions'
        className='rounded-[8px] border border-[#D6D3D1] bg-white p-6 sm:p-8'
      >
        <h2 id='distributions' className='text-xl font-medium text-navy'>
          Distributions &amp; yield
        </h2>
        <p className='mt-3 text-dark-grey'>
          Physical silver does not produce rental income. Any distributions
          would depend on the asset’s ownership structure.
        </p>
      </section>
      <section
        className='mt-12 border-t border-medium-grey pt-8'
        aria-labelledby='related-assets'
      >
        <h2 id='related-assets' className='font-medium text-3xl text-navy'>
          Explore other assets
        </h2>
        <div className='mt-5 flex flex-wrap gap-4'>
          <Link
            href='/listings'
            className='rounded-md border border-navy bg-navy px-5 py-3 text-white font-medium'
          >
            Browse all listings
          </Link>
          <Link
            href='/listings?assetClass=property'
            className='rounded-md border border-navy px-5 py-3 text-navy font-medium'
          >
            Explore property demos
          </Link>
        </div>
      </section>
    </div>
  );
}
