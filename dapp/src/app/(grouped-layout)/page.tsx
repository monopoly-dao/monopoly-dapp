import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import FAQ from './_components/FAQ';
import HowItWorks from './_components/HowItWorks';
import PersonaSelector from './_components/PersonaSelector';
import TrendingProperties from './_components/TrendingProperties';

import { withPublicMetadata } from '@/lib/public-metadata';

const metadata: Metadata = {
  title: 'Buy a share in real assets. Raise without selling.',
  description:
    'Own a stake in real assets, lend against them, or raise capital without buying or selling the whole asset.',
  openGraph: {
    title: 'Settley | Own real assets differently.',
    description:
      'Own a share. Fund asset-backed opportunities. Raise capital. Settley makes real assets accessible from both sides.',
  },
  keywords: [
    'Settley',
    'fractional asset ownership',
    'fractional property ownership',
    'real-world assets',
    'property investment',
    'raise against assets',
    'SettleyCo',
    'Settley co',
  ],
};
export async function generateMetadata(): Promise<Metadata> {
  return withPublicMetadata(metadata, '/', '/images/og.png');
}

const pathways = [
  {
    title: 'I own an asset',
    copy: 'Turn eligible assets into tokens and raise money without selling the whole asset.',
    next: 'See how an owner can list an asset, set terms, and receive capital.',
    cta: 'Raise from my asset',
    href: '/vaults#owners',
  },
  {
    title: 'I want to invest',
    copy: 'Browse listings and buy tokens tied to real ownership.',
    next: 'Go straight to available tokenized asset opportunities.',
    cta: 'Browse Listings',
    href: '/listings',
  },
  {
    title: 'I deploy assets',
    copy: 'Bring asset inventory to buyers and lenders with the right records in place.',
    next: 'See how documentation, ownership records, and market access fit together.',
    cta: 'List an Asset',
    href: '/vaults',
  },
  {
    title: 'I want to lend',
    copy: 'Fund asset-backed loans with clear collateral, rates, and repayment dates.',
    next: 'See what a lender reviews before funding a loan.',
    cta: 'See lending path',
    href: '/vaults#lenders',
  },
];

export default function Page() {
  return (
    <div>
      <section className='mt-16 mb-14 flex flex-col gap-8 px-[5%] sm:px-[7%] lg:mt-24 lg:mb-20'>
        <h1 className='font-medium text-[38px] w-full leading-[44px] sm:leading-[62px] lg:leading-[88px] sm:text-[56px] lg:text-[78px] max-w-[900px]'>
          <div>Buy assets.</div>
          <div>Lend against them.</div>
          <div>Raise without selling.</div>
        </h1>
        <p className='max-w-[680px] text-base sm:text-lg text-dark-grey'>
          Settley gives owners a way to raise capital, buyers a way to own a
          share, and lenders a way to fund asset-backed opportunities without
          anyone buying or selling the whole asset.
        </p>
        <div className='flex flex-col gap-3 sm:flex-row'>
          <Link
            href='/listings'
            className='rounded-md border border-navy bg-navy px-6 py-3 text-center text-white'
          >
            Browse Listings
          </Link>
          <Link
            href='mailto:hello@settley.co?subject=Raise%20from%20my%20asset'
            className='rounded-md border border-navy px-6 py-3 text-center text-navy'
          >
            Raise from my asset
          </Link>
        </div>
      </section>

      <div className='relative'>
        <Image
          src='/images/landing-banner.png'
          alt='banner'
          width={1000}
          height={595}
          quality={82}
          priority
          rel='preload'
          fetchPriority='high'
          sizes='100vw'
          className='w-full h-[250px] sm:h-[400px] lg:h-[595px] object-cover'
        />
        <div className='absolute bottom-0 bg-black/50 z-[2] py-8 text-white w-full flex justify-end pr-[10%]'>
          <Link href='/listings' className='flex items-center gap-5'>
            See available listings{' '}
            <Image
              src='/icons/white arrow.png'
              alt='arrow'
              width={33}
              height={1}
            />
          </Link>
        </div>
      </div>

      <p className='px-[5%] py-8 text-center text-xs font-semibold uppercase tracking-[0.18em] text-dark-grey sm:px-[7%]'>
        Every asset must be legally structured before it goes live on the
        platform.
      </p>

      <PersonaSelector />

      <HowItWorks />

      <TrendingProperties />

      <div className='px-[5%] lg:px-[7%]'>
        <FAQ />
      </div>
    </div>
  );
}
