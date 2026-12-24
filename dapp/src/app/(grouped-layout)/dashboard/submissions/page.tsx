'use client';
import Link from 'next/link';
import { useAccountNetwork } from '../_components/AccountShell';
import { LiveState } from '../_components/AccountState';

// The legacy submissions API replaces real responses with a fixture. Do not
// show that fixture as a user's submission or provide invented record links.
export default function SubmissionsPage() {
  const network = useAccountNetwork();
  return (
    <div className='space-y-6'>
      <h1 className='text-3xl sm:text-4xl font-medium'>Submissions</h1>
      {network === 'live' ? (
        <LiveState subject='Live submissions' />
      ) : (
        <section className='rounded-[8px] border border-medium-grey bg-white p-6'>
          <span className='rounded-[4px] bg-cream px-2 py-1 text-xs font-medium'>
            Preview
          </span>
          <h2 className='text-xl font-medium mt-4'>
            Bring an asset to Settley
          </h2>
          <p className='mt-2 text-sm text-dark-grey'>
            Explore how asset owners can access capital.
          </p>
          <Link
            href='/raise-capital'
            className='mt-5 inline-block rounded-[6px] bg-navy px-4 py-3 text-white font-medium text-sm'
          >
            Explore raising capital
          </Link>
        </section>
      )}
    </div>
  );
}
