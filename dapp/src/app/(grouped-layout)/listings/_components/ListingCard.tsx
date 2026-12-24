import Image from 'next/image';
import Link from 'next/link';

import WishlistButton from '@/components/WishlistButton';

import { Property } from '@/api/properties/propertiesApiTypes';
import { formatAmount } from '@/utils/utils';

type Props = {
  property: Property;
  wishlist: string[] | undefined;
  isDemo?: boolean;
};

export default function ListingCard({
  property,
  wishlist,
  isDemo = false,
}: Props) {
  const {
    propertyDetails: {
      name,
      symbol,
      stateOrProvince,
      country,
      bed,
      bath,
      squareFt,
      unitsLeft,
      photos,
    },
  } = property;

  return (
    <div className='w-full min-h-[426px] relative bg-white shadow-2xl'>
      {isDemo && (
        <span className='absolute top-5 left-4 z-[2] rounded-[4px] bg-cream px-3 py-1 text-xs font-medium text-navy'>
          Demo
        </span>
      )}
      <div onClick={(e) => e.stopPropagation()}>
        <WishlistButton
          propertyId={property._id}
          propertyName={property?.propertyDetails.name ?? ''}
          isFavourite={wishlist?.includes(property._id) ?? false}
        />
      </div>
      <Link href={`/listing/${property._id}`}>
        <Image
          src={photos[0].url}
          alt={name}
          width={300}
          height={220}
          quality={75}
          sizes='(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw'
          className='w-full h-[220px] object-cover'
          loading='lazy'
        />

        <div className='py-6 px-4 w-full'>
          <div className='flex items-start justify-between gap-1'>
            <p className='text-navy font-medium w-3/4 truncate'>{name}</p>
            <p className='text-navy font-medium text-sm uppercase'>${symbol}</p>
          </div>
          <div className='mt-1 flex items-center gap-3 text-sm text-gray-500'>
            {/* <IoLocationOutline className='text-lg' /> */}
            {stateOrProvince}, {country}
          </div>
          <div className='mt-1 pb-4 border-b-[2px] border-medium-grey flex items-center justify-between'>
            <div className='flex items-center gap-4 text-sm text-navy'>
              <div className='flex items-center gap-1'>
                {/* <BiBed /> */}
                <p>{bed} Beds</p>
              </div>
              <div className='flex items-center gap-1'>
                {/* <BiBath />  */}
                <p>{bath} Bath</p>
              </div>
              <div className='flex items-center gap-1'>
                {/* <BiBath />  */}
                <p>{formatAmount(squareFt)} sqft</p>
              </div>
            </div>
          </div>
          <div className='mt-4 flex items-end justify-between'>
            <div className='flex items-end'>
              <p className='font-bold text-2xl'>$1</p>
              <p>{isDemo ? '/demo token' : '/token'}</p>
            </div>
            <p className='text-navy/40'>
              {formatAmount(unitsLeft)}{' '}
              {isDemo ? 'demo tokens left' : 'tokens left'}
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
}
