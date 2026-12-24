import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const steps = [
  {
    number: '01',
    title: 'Identify the asset',
    copy: 'Record the acquisition, legal owner, custody arrangement and dated valuation. Evidence depends on the type of asset.',
  },
  {
    number: '02',
    title: 'Establish the rights',
    copy: 'Define what a token would represent, who can hold it and how offchain rights can be enforced.',
  },
  {
    number: '03',
    title: 'Evaluate liquidity',
    copy: 'Assess a funded purchase or credit facility against valuation quality, eligibility, available capital and enforceable terms.',
  },
];

export default function HowItWorks() {
  return (
    <section
      id='vault-flow'
      className='bg-cream px-[5%] py-14 sm:px-[7%] sm:py-20'
    >
      <span id='how-it-works' className='sr-only' />
      <div className='mb-10 grid gap-5 lg:grid-cols-[1fr_0.8fr] lg:items-end'>
        <h2 className='max-w-xl text-3xl font-medium leading-tight sm:text-5xl'>
          Ownership comes before liquidity.
        </h2>
        <p className='max-w-lg font-inter leading-relaxed text-dark-grey'>
          Our proposed framework starts with the real asset, not the token. Each
          stage must stand on its own evidence.
        </p>
      </div>
      <div className='grid gap-8 md:grid-cols-3'>
        {steps.map((step) => (
          <article key={step.number} className='border-t border-navy/25 pt-5'>
            <p className='mb-8 font-inter text-xs font-medium text-dark-grey'>
              {step.number}
            </p>
            <h3 className='text-2xl font-medium'>{step.title}</h3>
            <p className='mt-4 max-w-md font-inter text-sm leading-relaxed text-dark-grey'>
              {step.copy}
            </p>
          </article>
        ))}
      </div>
      <Link
        href='/vaults'
        className='mt-10 inline-flex items-center gap-3 rounded-md bg-navy px-5 py-3 text-sm font-medium text-white'
      >
        How vaults are designed to work{' '}
        <ArrowRight size={17} aria-hidden='true' />
      </Link>
    </section>
  );
}
