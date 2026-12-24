'use client';

import Link from 'next/link';

import { silverAsset } from '@/constants/assetRecords';

import useSilverSpot from '@/hooks/useSilverSpot';
import {
  chf,
  silverListingPrice,
  formatQuoteTime,
  isSilverQuoteStale,
  usd,
  usdQuote,
} from '@/lib/silver-spot';

import AssetEditorial from './AssetEditorial';

export default function SilverListingCard() {
  const { quote, loading, checkedAt } = useSilverSpot();
  const pricing = quote
    ? silverListingPrice(quote, silverAsset.troyOunces)
    : null;
  return (
    <Link
      href={silverAsset.href}
      className='block w-full min-h-[426px] relative bg-white shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy'
    >
      <AssetEditorial className='h-[220px] w-full' />
      <span className='absolute top-5 left-4 rounded-[4px] bg-light-green px-3 py-1 text-xs font-medium text-navy'>
        Acquired
      </span>
      <span className='absolute top-[194px] right-3 rounded-[3px] bg-black/60 px-2 py-1 text-[10px] text-white'>
        Illustration
      </span>
      <div className='py-6 px-4 w-full'>
        <div className='flex items-start justify-between gap-1'>
          <p className='text-navy font-medium'>{silverAsset.name}</p>
          <p className='text-navy text-sm font-medium'>{silverAsset.id}</p>
        </div>
        <p className='mt-1 text-sm text-gray-500'>{silverAsset.assetClass}</p>
        <div className='mt-3 pb-4 border-b-[2px] border-medium-grey flex items-center justify-between text-sm text-navy'>
          <span>{silverAsset.quantity}</span>
          <span>{silverAsset.acquiredMonth}</span>
        </div>
        <div className='mt-3 text-sm text-navy'>
          <p className='font-medium'>
            {pricing
              ? chf(pricing.listingChf)
              : loading
              ? 'Loading price…'
              : 'Price unavailable'}
            {quote && (
              <span className='font-normal text-dark-grey'>
                {' '}
                · Listing price
              </span>
            )}
          </p>
          {pricing && (
            <p className='mt-1 text-xs text-dark-grey'>
              ≈ {usd(pricing.listingUsd)} · Spot {chf(pricing.spotChf)}
            </p>
          )}
          {quote && (
            <p className='mt-1 text-xs text-dark-grey'>
              {usdQuote(quote.price)}/troy oz · Gold API ·{' '}
              {isSilverQuoteStale(quote, checkedAt) ? 'Last quote: ' : ''}
              {formatQuoteTime(quote)}
            </p>
          )}
        </div>
        <div className='mt-4 flex items-center justify-between gap-3'>
          <span className='text-sm font-medium text-navy underline underline-offset-4'>
            View asset record
          </span>
          <span className='text-sm text-navy/70'>Purchased &amp; paid</span>
        </div>
      </div>
    </Link>
  );
}
