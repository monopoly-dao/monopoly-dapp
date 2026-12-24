import { Metadata } from 'next';
import Link from 'next/link';

import { faqs } from '@/constants/appConstants';

import FAQItem from '../_components/FAQItem';

import { withPublicMetadata } from '@/lib/public-metadata';

const metadata: Metadata = {
  title: 'Frequently Asked Questions',
};
export async function generateMetadata(): Promise<Metadata> {
  return withPublicMetadata(metadata, '/faqs', '/images/og.png');
}

export default function Page() {
  return (
    <div className='px-[5%] lg:px-[7%] mt-20 mb-24'>
      <h1 className='text-[45px] w-full leading-[55px] text-center sm:leading-[75px] sm:text-[48px] mb-14 lg:mb-20'>
        FAQs
      </h1>

      <div>
        <h2 className='mb-4'>Operational</h2>
        <div className='grid grid-cols-1 gap-y-8'>
          {faqs.slice(0, 5).map((item, id) => (
            <FAQItem key={id} {...item} />
          ))}
          {faqs.slice(6).map((item, id) => (
            <FAQItem key={id} {...item} />
          ))}
        </div>
      </div>

      <div className='mt-20'>
        <p className='text-2xl sm:text-3xl mb-6'>Still have questions?</p>
        <Link
          href='mailto:temisan@settley.co'
          className='border border-navy bg-white rounded-[4px] px-6 py-3 text-navy'
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}
