import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetUserAssetsQuery } from '@/api/profile';
import AssetTableItem from './AssetTableItem';
import { LoadState } from './AccountState';

export default function AssetsSection({
  userFirebaseId,
}: {
  userFirebaseId: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const page = Math.max(1, Math.floor(Number(searchParams.get('page')) || 1));
  const { currentData, isLoading, isFetching, isError, refetch } =
    useGetUserAssetsQuery(
      { userFirebaseId, page, limit: 10 },
      { skip: !userFirebaseId }
    );
  if (!userFirebaseId || isLoading || (!currentData && isFetching))
    return <LoadState label='Loading holdings…' />;
  if (isError || !currentData || !Array.isArray(currentData.data))
    return <LoadState label='Holdings unavailable' retry={refetch} />;
  if (currentData.data.length === 0)
    return (
      <div className='py-6'>
        <p className='text-sm text-dark-grey'>No assets held yet.</p>
        <Link
          href='/listings'
          className='mt-4 inline-block text-sm font-medium underline underline-offset-4'
        >
          Browse assets
        </Link>
      </div>
    );
  const totalPages = currentData.meta?.totalPages ?? 1;
  const changePage = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(next));
    router.replace(`?${params.toString()}`, { scroll: false });
  };
  return (
    <>
      <ul aria-label='Asset holdings' className='divide-y-0'>
        {currentData.data.map((asset) => (
          <AssetTableItem key={asset._id} asset={asset} />
        ))}
      </ul>
      {totalPages > 1 && (
        <nav
          aria-label='Holdings pages'
          className='flex items-center justify-end gap-3 border-t border-medium-grey pt-4 text-sm'
        >
          <button
            type='button'
            aria-label='Previous page'
            disabled={page <= 1}
            onClick={() => changePage(page - 1)}
            className='rounded-[4px] border border-medium-grey p-2 disabled:opacity-40'
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            {page} of {totalPages}
          </span>
          <button
            type='button'
            aria-label='Next page'
            disabled={page >= totalPages}
            onClick={() => changePage(page + 1)}
            className='rounded-[4px] border border-medium-grey p-2 disabled:opacity-40'
          >
            <ChevronRight size={17} />
          </button>
        </nav>
      )}
    </>
  );
}
