'use client';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useGetWishlistQuery } from '@/api/properties';
import ListingCard from '../../listings/_components/ListingCard';
import { LoadState } from '../_components/AccountState';

export default function Page() {
  const { data: session } = useSession();
  const id = session?.userFirebaseId ?? '';
  const { currentData, isLoading, isFetching, isError, refetch } =
    useGetWishlistQuery(id, { skip: !id });
  const saved = currentData?.data?.wishlist;
  return (
    <div className='space-y-6'>
      <h1 className='text-3xl sm:text-4xl font-medium'>Saved assets</h1>
      {!id || isLoading || (!currentData && isFetching) ? (
        <LoadState label='Loading saved assets…' />
      ) : isError || !Array.isArray(saved) ? (
        <LoadState label='Saved assets unavailable' retry={refetch} />
      ) : saved.length ? (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          {saved.map((property) => (
            <ListingCard
              key={property._id}
              property={property}
              isDemo
              wishlist={saved.map((item) => item._id)}
            />
          ))}
        </div>
      ) : (
        <section className='rounded-[8px] border border-medium-grey bg-white p-6'>
          <h2 className='text-xl font-medium'>Nothing saved yet</h2>
          <Link
            href='/listings'
            className='mt-4 inline-block text-sm font-medium underline underline-offset-4'
          >
            Browse assets
          </Link>
        </section>
      )}
    </div>
  );
}
