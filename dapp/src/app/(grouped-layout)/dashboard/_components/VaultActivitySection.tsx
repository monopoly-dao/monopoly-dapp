import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

// The vault API currently returns fixture records even when a request succeeds.
// Keep its interactive demonstrations separate from actual account records.
export default function VaultActivitySection({
  userFirebaseId: _userFirebaseId,
}: {
  userFirebaseId: string;
}) {
  return (
    <section
      id='vault'
      className='rounded-[8px] border border-medium-grey bg-white p-4 sm:p-6'
    >
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='text-xl font-medium'>Credit & lending</h2>
        <span className='rounded-[4px] bg-cream px-2 py-1 text-xs font-medium'>
          Preview
        </span>
      </div>
      <div className='mt-5 grid gap-3 sm:grid-cols-2'>
        <Link
          href='/vaults#playground'
          className='flex items-center justify-between gap-3 border border-medium-grey rounded-[6px] p-4 text-sm font-medium hover:bg-cream'
        >
          Borrow against assets <ArrowUpRight size={17} aria-hidden='true' />
        </Link>
        <Link
          href='/vaults#playground'
          className='flex items-center justify-between gap-3 border border-medium-grey rounded-[6px] p-4 text-sm font-medium hover:bg-cream'
        >
          Fund asset-backed loans <ArrowUpRight size={17} aria-hidden='true' />
        </Link>
      </div>
    </section>
  );
}
