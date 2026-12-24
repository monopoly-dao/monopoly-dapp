import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Layers3 } from 'lucide-react';
import { UserAssetsResponse } from '@/api/profile/profileApiTypes';
import { numberOrUnavailable } from '@/lib/account-display';

function thumbnail(url?: string): string | null {
  if (!url) return null;
  if (url.startsWith('/images/') && !url.includes('..')) return url;
  try {
    const x = new URL(url);
    return x.protocol === 'https:' &&
      [
        'firebasestorage.googleapis.com',
        'res.cloudinary.com',
        'lh3.googleusercontent.com',
      ].includes(x.hostname)
      ? url
      : null;
  } catch {
    return null;
  }
}

export default function AssetTableItem({
  asset,
}: {
  asset: UserAssetsResponse;
}) {
  const details = asset.property?.propertyDetails;
  const photo = thumbnail(details?.photos?.[0]?.url);
  const location = [details?.stateOrProvince, details?.country]
    .filter(Boolean)
    .join(', ');
  const id = asset.property?._id;
  const title = details?.name || details?.symbol || 'Asset';
  return (
    <li className='border-t border-medium-grey/70 first:border-t-0 py-4 sm:py-5'>
      <div className='flex items-center gap-3 sm:gap-4 min-w-0'>
        <div className='h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-[6px] bg-cream flex items-center justify-center text-navy'>
          {photo ? (
            <Image
              src={photo}
              alt=''
              width={80}
              height={80}
              className='h-full w-full object-cover'
            />
          ) : (
            <Layers3 size={25} aria-hidden='true' />
          )}
        </div>
        <div className='min-w-0 flex-1'>
          <p className='text-base sm:text-lg font-medium leading-tight text-navy break-words'>
            {title}
          </p>
          {(details?.symbol || location) && (
            <p className='mt-1 text-xs sm:text-sm text-dark-grey break-words'>
              {[details?.symbol, location].filter(Boolean).join(' · ')}
            </p>
          )}
          {id && (
            <Link
              href={`/listing/${encodeURIComponent(id)}`}
              className='mt-2 inline-flex items-center gap-1 text-xs font-medium text-navy underline underline-offset-4'
            >
              Asset record <ArrowUpRight size={13} aria-hidden='true' />
            </Link>
          )}
        </div>
        <div className='shrink-0 text-right max-w-[39%]'>
          <p className='text-xs text-dark-grey'>Units held</p>
          <p className='mt-1 text-lg sm:text-2xl font-medium tabular-nums break-words'>
            {numberOrUnavailable(asset.units)}
          </p>
        </div>
      </div>
    </li>
  );
}
