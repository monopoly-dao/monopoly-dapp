import { ArrowRight, FileText } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';

import AssetRegister from '../_components/AssetRegister';

export const metadata: Metadata = {
  title: 'Asset register',
  description:
    'Follow the documented acquisition and ownership lifecycle of real assets on Settley, beginning with silver bullion.',
};

export default function AssetsPage() {
  return (
    <div>
      <section className='px-[5%] py-14 sm:px-[7%] sm:py-24'>
        <p className='mb-5 font-inter text-xs uppercase tracking-[0.16em] text-dark-grey'>
          Ownership records
        </p>
        <h1 className='max-w-4xl text-5xl font-medium leading-[1.02] tracking-tight sm:text-7xl'>
          Every asset has a record.
        </h1>
        <p className='mt-6 max-w-3xl font-inter text-lg leading-relaxed text-dark-grey'>
          The register separates what has been evidenced from what remains to be
          validated. Different asset classes require different documentation,
          custody, valuation and legal arrangements.
        </p>
      </section>
      <AssetRegister showLink={false} />
      <section className='grid gap-8 px-[5%] py-14 sm:px-[7%] sm:py-20 lg:grid-cols-2'>
        <article className='border-t border-medium-grey pt-6'>
          <p className='mb-4 font-inter text-xs uppercase tracking-[0.16em] text-dark-grey'>
            Earlier prototype
          </p>
          <h2 className='text-3xl font-medium'>Property</h2>
          <p className='mt-4 max-w-lg font-inter text-dark-grey'>
            Property listings illustrate how asset-specific ownership records,
            token structures and vault terms could work. These are
            proof-of-concept listings, not live investment offerings.
          </p>
          <Link
            href='/listings'
            className='mt-6 inline-flex items-center gap-3 font-medium text-navy underline underline-offset-4'
          >
            View property demos <ArrowRight size={16} aria-hidden='true' />
          </Link>
        </article>
        <article className='border-t border-medium-grey pt-6'>
          <p className='mb-4 font-inter text-xs uppercase tracking-[0.16em] text-dark-grey'>
            Research scope
          </p>
          <h2 className='text-3xl font-medium'>
            Beyond any single asset class
          </h2>
          <p className='mt-4 max-w-lg font-inter text-dark-grey'>
            The proposed framework extends to eligible real estate,
            infrastructure, private credit, natural resources and other assets.
            Each requires its own evidence, underwriting and enforceable rights.
            No additional holdings are represented here.
          </p>
          <Link
            href='/protocol'
            className='mt-6 inline-flex items-center gap-3 font-medium text-navy underline underline-offset-4'
          >
            Read the protocol <FileText size={16} aria-hidden='true' />
          </Link>
        </article>
      </section>
    </div>
  );
}
