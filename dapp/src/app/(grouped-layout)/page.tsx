import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';

import AssetRegister from './_components/AssetRegister';
import FAQ from './_components/FAQ';
import HowItWorks from './_components/HowItWorks';
import PersonaSelector from './_components/PersonaSelector';

export const metadata: Metadata = {
  title: 'The vault of ownership | Real asset infrastructure',
  description:
    'Settley is building the infrastructure for documented ownership and conditional liquidity across real-world assets.',
  openGraph: {
    title: 'Settley | The vault of ownership',
    description:
      'Follow real assets from acquisition through ownership records, valuation and the proposed liquidity layer.',
    images: ['/images/og-asset-register.png'],
  },
  keywords: [
    'Settley',
    'real world assets',
    'asset ownership',
    'asset register',
    'conditional liquidity',
    'tokenized real assets',
    'fractional property ownership',
  ],
};

export default function Page() {
  return (
    <div>
      <section className='grid items-end gap-10 px-[5%] pb-14 pt-12 sm:px-[7%] sm:pb-20 sm:pt-20 lg:grid-cols-[1.4fr_0.6fr] lg:gap-16'>
        <div>
          <p className='mb-6 flex items-center gap-2 font-inter text-xs font-medium uppercase tracking-[0.16em] text-dark-grey'>
            <span className='h-2 w-2 rounded-full bg-navy' />
            Real asset infrastructure
          </p>
          <h1 className='max-w-4xl text-[50px] font-medium leading-[0.99] tracking-[-0.035em] sm:text-[76px] lg:text-[100px]'>
            The vault of
            <span className='block text-navy'>ownership.</span>
          </h1>
        </div>
        <div className='max-w-lg border-t border-medium-grey pt-6'>
          <p className='font-inter text-base leading-relaxed text-dark-grey sm:text-lg'>
            We are building a way to connect real assets with verifiable
            ownership records, tokenized interests and liquidity that depends on
            funded capital and enforceable rights.
          </p>
          <div className='mt-6 flex flex-wrap gap-3'>
            <Link
              href='/assets'
              className='inline-flex items-center gap-3 rounded-md bg-navy px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-navy/90'
            >
              View asset register <ArrowRight size={17} aria-hidden='true' />
            </Link>
            <Link
              href='/protocol'
              className='inline-flex items-center gap-3 rounded-md border border-navy px-5 py-3 text-sm font-medium text-navy transition-colors hover:bg-navy/5'
            >
              The protocol <ArrowDownRight size={17} aria-hidden='true' />
            </Link>
          </div>
        </div>
      </section>

      <AssetRegister />

      <HowItWorks />

      <PersonaSelector />

      <div className='px-[5%] lg:px-[7%]'>
        <FAQ />
      </div>
    </div>
  );
}
