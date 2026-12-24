'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import posthog from 'posthog-js';
import { FaUmbrellaBeach } from 'react-icons/fa6';
import { MdPool } from 'react-icons/md';

import LoadingText from '@/components/LoadingText';
import Tooltip from '@/components/Tooltip';

import { useGetPropertyQuery } from '@/api/properties';
import { Property } from '@/api/properties/propertiesApiTypes';
import { formatAmount } from '@/utils/utils';

import PropertyActionPanel from './_components/PropertyActionPanel';
import ListingImage from '../_components/ListingImage';
import YouMightAlsoLike from '../_components/YouMightAlsoLike';
import NavBadge from './_components/NavBadge';
import DistributionsSection from './_components/DistributionsSection';

export default function PropertyDetailClient({
  initialData,
}: {
  initialData?: Property;
}) {
  const { propertyId } = useParams();
  const {
    data: property,
    error,
    isLoading,
  } = useGetPropertyQuery(propertyId as string, {
    // initialData: initialData
  });

  if (error) throw new Error('Failed to load property');

  const displayProperty = property || initialData;

  return (
    <div>
      <div className='mt-8 sm:mb-32 px-[5%] sm:px-[7%] font-inter'>
        <Link
          href='/listings'
          className='text-sm font-inter hover:text-navy transition-colors'
        >
          Back to search results
        </Link>
        <div className='mt-5'>
          <span className='inline-block rounded-[4px] bg-cream px-3 py-1 text-xs font-medium text-navy'>
            Demo
          </span>
        </div>
        <div className='grid mt-8 grid-cols-3 grid-rows-3 gap-4 h-[500px] sm:h-[800px]'>
          <div className='col-span-3 row-span-2 rounded-2xl overflow-hidden'>
            <ListingImage
              src={displayProperty?.propertyDetails.photos?.[0]?.url ?? ''}
              alt={displayProperty?.propertyDetails.name ?? ''}
            />
          </div>
          <div className='col-span-1 row-span-1 rounded-2xl overflow-hidden'>
            <ListingImage
              src={displayProperty?.propertyDetails.photos?.[1]?.url ?? ''}
              alt={displayProperty?.propertyDetails.name ?? ''}
            />
          </div>
          <div className='col-span-1 row-span-1 rounded-2xl overflow-hidden'>
            <ListingImage
              src={displayProperty?.propertyDetails.photos?.[2]?.url ?? ''}
              alt={displayProperty?.propertyDetails.name ?? ''}
            />
          </div>
          <div className='col-span-1 row-span-1 rounded-2xl overflow-hidden'>
            <ListingImage
              src={displayProperty?.propertyDetails.photos?.[3]?.url ?? ''}
              alt={displayProperty?.propertyDetails.name ?? ''}
            />
          </div>
        </div>

        <div className='mt-12 mb-16 flex flex-col-reverse sm:flex-row w-full justify-between gap-5'>
          <div className='w-full sm:w-3/5 flex flex-col gap-7'>
            <div>
              <p className='text-3xl font-medium'>
                <LoadingText
                  isLoading={isLoading}
                  value={property?.propertyDetails.name}
                />
              </p>
              <div className='flex items-center gap-4 mt-2 text-navy'>
                <div className='flex items-center gap-1'>
                  <p>
                    <LoadingText
                      isLoading={isLoading}
                      className='w-10'
                      value={property?.propertyDetails.bed}
                    />{' '}
                    Beds
                  </p>
                </div>
                <div className='flex items-center gap-1'>
                  <p>
                    <LoadingText
                      isLoading={isLoading}
                      className='w-10'
                      value={property?.propertyDetails.bath}
                    />{' '}
                    Baths
                  </p>
                </div>
                <div className='flex items-center gap-1'>
                  <p>
                    <LoadingText
                      isLoading={isLoading}
                      className='w-10'
                      value={formatAmount(property?.propertyDetails.squareFt)}
                    />{' '}
                    sqft
                  </p>
                </div>
              </div>
              <p className='mt-7 w-4/5'>
                <LoadingText
                  isLoading={isLoading}
                  className='w-full h-[80px]'
                  value={property?.propertyDetails.description}
                />
              </p>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <p className='font-medium text-xl'>Asset Symbol</p>
              <p className='font-medium text-[green]/60'>
                $
                <LoadingText
                  isLoading={isLoading}
                  className='w-10'
                  value={property?.propertyDetails.symbol}
                />
              </p>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <div className='font-medium text-xl flex items-center gap-2'>
                Property Title Deed
                <Tooltip caption='Click on View Title Deed to generate and download the deed document for this property.' />
              </div>
              <Link
                className='underline w-fit text-settley-text hover:text-navy transition-colors font-medium border-b border-settley-text'
                href={`/deed/${displayProperty?._id}`}
                target='_blank'
                onClick={() =>
                  posthog.capture('title_deed_viewed', {
                    property_id: displayProperty?._id,
                  })
                }
              >
                View Title Deed
              </Link>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <div className='font-medium text-xl flex items-center gap-2'>
                Contract Address
                <Tooltip caption='You can follow the link to view this property on the basescan blockchain explorer.' />
              </div>
              <Link
                href={`https://basescan.org/address/${displayProperty?.contractAddress}`}
                target='_blank'
                className='text-[blue] underline break-words'
              >
                <LoadingText
                  isLoading={isLoading}
                  className='w-10'
                  value={property?.contractAddress}
                />
              </Link>
            </div>
            <div className='h-[1px] w-full bg-medium-grey' />
            <div className='flex flex-col gap-4'>
              <p className='font-medium text-xl'>Features</p>
              <div className='flex items-center gap-10 mt-2 text-lg text-navy'>
                <div className='flex items-center gap-1'>
                  <MdPool />
                  <p>Pool</p>
                </div>
                <div className='flex items-center gap-1'>
                  <MdPool />
                  <p>Ocean view</p>
                </div>
                <div className='flex items-center gap-1'>
                  <FaUmbrellaBeach />
                  <p>Deck</p>
                </div>
              </div>
            </div>
          </div>
          <div className='w-full sm:w-2/5 lg:w-1/4 flex flex-col gap-4'>
            <NavBadge assetToken={displayProperty?.contractAddress} />
            <PropertyActionPanel
              propertyId={displayProperty?._id ?? ''}
              propertyName={displayProperty?.propertyDetails.name}
              propertySymbol={displayProperty?.propertyDetails.symbol}
              tokensLeft={displayProperty?.propertyDetails.unitsLeft}
              pricePerToken={1}
            />
          </div>
        </div>

        <DistributionsSection assetToken={displayProperty?.contractAddress} />
        <YouMightAlsoLike />
      </div>
    </div>
  );
}
