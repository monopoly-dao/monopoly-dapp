'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { ArrowUpRight, Layers3, Wallet } from 'lucide-react';
import { useGetWalletStatsQuery } from '@/api/profile';
import { useAccountNetwork } from './_components/AccountShell';
import { LoadState } from './_components/AccountState';
import AssetsSection from './_components/AssetsSection';
import VaultActivitySection from './_components/VaultActivitySection';
import { moneyOrUnavailable, numberOrUnavailable } from '@/lib/account-display';

export default function Page() {
  const { data: session } = useSession();
  const userFirebaseId = session?.userFirebaseId ?? '';
  const network = useAccountNetwork();
  const { currentData, isLoading, isFetching, isError, refetch } =
    useGetWalletStatsQuery(userFirebaseId, {
      skip: !userFirebaseId || network !== 'demo',
    });
  const stats = currentData?.data;
  const waiting = !userFirebaseId || isLoading || (!stats && isFetching);
  return (
    <div className='space-y-7'>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <h1 className='text-3xl sm:text-4xl font-medium leading-tight'>
          Portfolio
        </h1>
        <Link
          href='/listings'
          className='inline-flex items-center gap-1 rounded-[6px] border border-navy px-3 py-2 text-sm font-medium'
        >
          Browse assets <ArrowUpRight size={16} aria-hidden='true' />
        </Link>
      </div>
      <>
        <div className='grid grid-cols-2 gap-3 sm:gap-5'>
          <section className='rounded-[8px] bg-navy text-white p-4 sm:p-6 min-w-0'>
            <div className='flex items-start justify-between gap-2'>
              <p className='text-xs sm:text-sm text-white/90'>
                Available balance
              </p>
              <Wallet size={20} aria-hidden='true' className='shrink-0' />
            </div>
            <p className='mt-4 text-xl sm:text-4xl tabular-nums font-medium break-words'>
              {network === 'live'
                ? '—'
                : waiting
                ? '…'
                : isError
                ? '—'
                : moneyOrUnavailable(stats?.walletBalance)}
            </p>
          </section>
          <section className='rounded-[8px] border border-medium-grey bg-white p-4 sm:p-6 min-w-0'>
            <div className='flex items-start justify-between gap-2'>
              <p className='text-xs sm:text-sm text-dark-grey'>
                Asset positions
              </p>
              <Layers3 size={20} aria-hidden='true' className='shrink-0' />
            </div>
            <p className='mt-4 text-xl sm:text-4xl tabular-nums font-medium break-words'>
              {network === 'live'
                ? '—'
                : waiting
                ? '…'
                : isError
                ? '—'
                : numberOrUnavailable(stats?.totalProperties)}
            </p>
          </section>
        </div>
        {network === 'live' ? (
          <p className='text-sm text-dark-grey'>
            Live funding is not open yet.
          </p>
        ) : (
          <>
            {isError && (
              <LoadState label='Balance unavailable' retry={refetch} />
            )}
            <section
              id='holdings'
              className='rounded-[8px] border border-medium-grey bg-white p-4 sm:p-6'
            >
              <div className='mb-5 flex flex-wrap items-center justify-between gap-2'>
                <h2 className='text-xl font-medium'>Holdings</h2>
                <Link
                  href='/dashboard/transactions'
                  className='text-sm font-medium underline underline-offset-4'
                >
                  Activity
                </Link>
              </div>
              <AssetsSection userFirebaseId={userFirebaseId} />
            </section>
            <VaultActivitySection userFirebaseId={userFirebaseId} />
          </>
        )}
      </>
    </div>
  );
}
