import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const personaCards = [
  {
    eyebrow: 'For asset owners',
    title: 'Document your asset.',
    body: 'Explore what records, valuation and ownership terms a future financing structure may require.',
    cta: 'Discuss an asset',
    href: 'mailto:hello@settley.co?subject=Asset%20ownership%20research',
  },
  {
    eyebrow: 'For researchers and partners',
    title: 'Understand the framework.',
    body: 'Examine how asset-specific purchase and credit facilities could work when eligibility, funding and recovery conditions are satisfied.',
    cta: 'Read the protocol',
    href: '/protocol',
  },
  {
    eyebrow: 'For the curious',
    title: 'Follow our progress.',
    body: 'See the evidence behind our first acquisition and the earlier property ownership prototype.',
    cta: 'View the register',
    href: '/assets',
  },
];

export default function PersonaSelector() {
  return (
    <section className='px-[5%] py-14 sm:px-[7%] sm:py-20'>
      <h2 className='mb-8 max-w-[680px] text-3xl font-medium sm:text-5xl'>
        Explore Settley
      </h2>
      <div className='grid grid-cols-1 gap-5 lg:grid-cols-3'>
        {personaCards.map((card) => (
          <article
            key={card.eyebrow}
            className='flex min-h-[250px] flex-col justify-between rounded-lg border border-medium-grey bg-white p-6'
          >
            <div>
              <p className='mb-5 font-inter text-xs font-medium uppercase tracking-[0.13em] text-dark-grey'>
                {card.eyebrow}
              </p>
              <h3 className='text-2xl font-medium leading-tight'>
                {card.title}
              </h3>
              <p className='mt-4 font-inter text-sm leading-relaxed text-dark-grey'>
                {card.body}
              </p>
            </div>
            <Link
              href={card.href}
              className='mt-8 inline-flex items-center gap-3 text-sm font-medium text-navy underline underline-offset-4'
            >
              {card.cta} <ArrowUpRight size={15} aria-hidden='true' />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
