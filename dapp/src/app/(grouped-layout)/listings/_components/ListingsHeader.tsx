import Image from 'next/image';

export default function ListingsHeader() {
  return (
    <div className='bg-navy pt-16 pb-24 min-h-[360px] flex px-[5%] relative mt-5'>
      <div className='w-full h-full absolute left-0 top-0'>
        <Image
          src='/images/asset-editorial.webp'
          alt='Illustrative property and silver bullion'
          width={1536}
          height={1024}
          quality={80}
          priority
          sizes='100vw'
          className='w-full h-full min-h-[360px] object-cover'
        />
        <div className='absolute inset-0 bg-black/60' />
      </div>
      <div className='z-[2] w-full flex flex-col gap-8 items-center text-white'>
        <h1 className='text-center text-3xl sm:text-4xl lg:text-6xl w-full sm:w-1/2'>
          Browse assets
        </h1>
        <p className='text-center text-lg sm:text-xl w-full sm:w-3/5'>
          Explore our acquired assets and test ownership and vault workflows
          through property demos.
        </p>
      </div>
    </div>
  );
}
