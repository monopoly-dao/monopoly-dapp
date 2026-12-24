'use client';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import TableContainer from '@/components/table';
import { useGetUserTransactionsQuery } from '@/api/profile';
import { useAccountNetwork } from '../_components/AccountShell';
import { LiveState, LoadState } from '../_components/AccountState';
import TransactionTableItem from '../_components/TransactionTableItem';

export default function Page() {
  const searchParams = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const { data: session } = useSession();
  const userFirebaseId = session?.userFirebaseId ?? '';
  const network = useAccountNetwork();
  const { currentData, isLoading, isFetching, isError, refetch } =
    useGetUserTransactionsQuery(
      { userFirebaseId, page, limit: 10 },
      { skip: !userFirebaseId || network !== 'demo' }
    );
  return (
    <div className='space-y-6'>
      <h1 className='text-3xl sm:text-4xl font-medium'>Activity</h1>
      {network === 'live' ? (
        <LiveState subject='Live activity' />
      ) : (
        <section className='rounded-[8px] border border-medium-grey bg-white p-4 sm:p-6'>
          <h2 className='text-xl font-medium mb-5'>Transactions</h2>
          {!userFirebaseId || isLoading || (!currentData && isFetching) ? (
            <LoadState label='Loading activity…' />
          ) : isError || !currentData || !Array.isArray(currentData.data) ? (
            <LoadState label='Activity unavailable' retry={refetch} />
          ) : currentData.data.length ? (
            <TableContainer
              headers={['Asset', 'Action', 'Date', 'Units']}
              tableHeadClass='last:text-right'
              totalPages={currentData.meta?.totalPages}
              isLoading={false}
            >
              {currentData.data.map((transaction) => (
                <TransactionTableItem
                  key={transaction._id}
                  transaction={transaction}
                />
              ))}
            </TableContainer>
          ) : (
            <div className='py-6'>
              <p className='text-sm text-dark-grey'>No transactions yet.</p>
              <Link
                href='/listings'
                className='mt-4 inline-block text-sm font-medium underline underline-offset-4'
              >
                Browse assets
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
