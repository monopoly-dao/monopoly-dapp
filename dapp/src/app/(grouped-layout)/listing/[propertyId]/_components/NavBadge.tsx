'use client';

import { formatAmount } from '@/utils/utils';
import { useGetNavQuery } from '@/api/vaults';

type Props = {
  assetToken: string | null | undefined;
};

export default function NavBadge({ assetToken }: Props) {
  const { data: navResponse, isLoading } = useGetNavQuery(
    assetToken || 'dummy',
    { skip: !assetToken }
  );

  const nav = navResponse?.data;

  if (!assetToken) return null;

  if (isLoading) {
    return (
      <div className='rounded-[8px] border border-[#D6D3D1] bg-cream/30 p-4 mb-4'>
        <p className='text-sm text-[#57534E]'>Loading NAV...</p>
      </div>
    );
  }

  if (!nav || !nav.valid) {
    return (
      <div className='rounded-[8px] border border-[#D6D3D1] bg-cream/30 p-4 mb-4'>
        <p className='text-sm text-[#57534E] mb-1'>Example net asset value</p>
        <p className='text-sm text-[#57534E]'>
          NAV not published <span className='text-[#D6D3D1]'>○</span> Unpriced
        </p>
      </div>
    );
  }

  const navValue = Number(nav.value) / 1e18;

  return (
    <div className='rounded-[8px] border border-[#D6D3D1] bg-cream/30 p-4 mb-4'>
      <p className='text-sm text-[#57534E] mb-1'>Example net asset value</p>
      <p className='text-xl font-medium'>${formatAmount(navValue)}</p>
    </div>
  );
}
