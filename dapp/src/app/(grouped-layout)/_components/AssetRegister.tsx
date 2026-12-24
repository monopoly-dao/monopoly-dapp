import { ArrowRight, Check, CircleDashed } from 'lucide-react';
import Link from 'next/link';

export const assetLifecycle = [
  { label: 'Acquisition', detail: 'Purchase confirmed', complete: true },
  { label: 'Legal title', detail: 'Evidence pending', complete: false },
  { label: 'Custody', detail: 'Confirmation pending', complete: false },
  { label: 'Valuation', detail: 'Dated record pending', complete: false },
  { label: 'Tokenization', detail: 'Not yet validated', complete: false },
  {
    label: 'Conditional liquidity',
    detail: 'Not yet validated',
    complete: false,
  },
];

export default function AssetRegister({
  showLink = true,
}: {
  showLink?: boolean;
}) {
  return (
    <section
      id='asset-register'
      className='bg-navy px-[5%] py-12 text-white sm:px-[7%] sm:py-16 lg:py-20'
    >
      <div className='mb-9 flex flex-wrap items-end justify-between gap-5'>
        <div>
          <p className='mb-4 font-inter text-xs uppercase tracking-[0.15em] text-white/65'>
            Asset ownership register
          </p>
          <h2 className='text-3xl font-medium sm:text-5xl'>
            From real asset to recorded evidence.
          </h2>
        </div>
        {showLink && (
          <Link
            href='/assets'
            className='inline-flex items-center gap-3 border-b border-white/50 pb-2 text-sm font-medium hover:border-white'
          >
            Explore the register <ArrowRight size={17} aria-hidden='true' />
          </Link>
        )}
      </div>
      <div className='grid overflow-hidden rounded-lg border border-white/25 lg:grid-cols-[0.9fr_1.1fr]'>
        <div className='flex min-h-[260px] flex-col justify-between bg-white/5 p-6 sm:p-8'>
          <div className='flex flex-wrap items-center justify-between gap-3 font-inter text-xs'>
            <span className='uppercase tracking-[0.16em] text-white/70'>
              Asset #001
            </span>
            <span className='rounded-full bg-light-green px-3 py-1 font-medium text-navy'>
              Acquired
            </span>
          </div>
          <div className='py-8'>
            <h3 className='text-4xl font-medium leading-none sm:text-6xl'>
              Silver bullion
            </h3>
            <p className='mt-4 max-w-sm font-inter text-sm leading-relaxed text-white/75'>
              Our first physical asset acquisition. Follow the evidence, step by
              step, as the ownership lifecycle is documented.
            </p>
          </div>
          <div className='border-t border-white/20 pt-4 font-inter text-xs text-white/70'>
            Acquisition recorded · December 2026
          </div>
        </div>
        <div className='bg-white p-6 text-navy sm:p-8'>
          <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
            <h3 className='text-xl font-medium'>Lifecycle evidence</h3>
            <span className='font-inter text-xs text-dark-grey'>
              1 of 6 stages confirmed
            </span>
          </div>
          <ol className='divide-y divide-medium-grey/60'>
            {assetLifecycle.map((stage) => (
              <li
                key={stage.label}
                className='grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[auto_1fr_auto]'
              >
                <span className='flex h-7 w-7 items-center justify-center rounded-full bg-light-grey'>
                  {stage.complete ? (
                    <Check size={15} aria-hidden='true' />
                  ) : (
                    <CircleDashed
                      size={15}
                      className='text-dark-grey'
                      aria-hidden='true'
                    />
                  )}
                </span>
                <span className='font-medium'>{stage.label}</span>
                <span className='col-start-2 font-inter text-xs text-dark-grey sm:col-start-3'>
                  {stage.detail}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className='mt-5 max-w-3xl font-inter text-xs leading-relaxed text-white/70'>
        The register records development progress. It is not an investment
        offering or evidence that title, custody, tokenized ownership or
        liquidity has been verified.
      </p>
    </section>
  );
}
