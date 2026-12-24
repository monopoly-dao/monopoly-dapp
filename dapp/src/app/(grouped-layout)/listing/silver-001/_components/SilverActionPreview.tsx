'use client';

import { useState } from 'react';
import { silverAsset } from '@/constants/assetRecords';
import useSilverSpot from '@/hooks/useSilverSpot';
import {
  chf,
  silverListingPrice,
  formatQuoteTime,
  isSilverQuoteStale,
  SILVER_SPOT_SOURCE,
  usd,
  usdQuote,
} from '@/lib/silver-spot';

type Tab = 'buy' | 'borrow' | 'lend';

const tabs: { id: Tab; label: string }[] = [
  { id: 'buy', label: 'Buy Tokens' },
  { id: 'borrow', label: 'Borrow' },
  { id: 'lend', label: 'Lend' },
];

// Hypothetical token split and loan terms; not actual issuance or availability.
const sample = { tokens: 100, maxLtv: 60 } as const;
const lendingExample = { rate: 8, term: 6 } as const;
const defaults = { buy: 10, pledge: 50, loan: 20, rate: 8, term: 6, lend: 10 };

function clamp(value: string, min: number, max: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed)
    ? Math.min(max, Math.max(min, Math.round(parsed)))
    : min;
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className='block'>
      <span className='mb-2 block text-sm font-medium text-[#1C1917]'>
        {label}
      </span>
      <input
        type='number'
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(clamp(event.target.value, min, max))}
        className='w-full rounded-[6px] border border-[#D6D3D1] bg-white px-3 py-3 text-sm text-navy'
      />
    </label>
  );
}

function Summary({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <section
      aria-label={title}
      className='rounded-[8px] border border-[#D6D3D1] bg-cream/50 p-4'
    >
      <h3 className='mb-3 text-sm font-medium text-[#1C1917]'>{title}</h3>
      <dl className='flex flex-col gap-2 text-sm' aria-live='polite'>
        {rows.map((row) => (
          <div key={row.label} className='flex justify-between gap-3'>
            <dt className='text-dark-grey'>{row.label}</dt>
            <dd className='font-medium text-right text-navy'>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function SilverActionPreview() {
  const [tab, setTab] = useState<Tab>('buy');
  const [values, setValues] = useState(defaults);
  const update = (field: keyof typeof defaults, value: number) =>
    setValues((previous) => ({ ...previous, [field]: value }));
  const { quote, loading, checkedAt } = useSilverSpot();
  const pricing = quote
    ? silverListingPrice(quote, silverAsset.troyOunces)
    : null;
  const listingTokenPrice = pricing ? pricing.listingChf / sample.tokens : 0;
  const assetValue = pricing?.spotUsd ?? 0;
  const tokenPrice = assetValue / sample.tokens;
  const lendingCollateral = assetValue * 0.5;
  const lendingAmount = Math.floor((lendingCollateral * sample.maxLtv) / 100);
  const lend = Math.min(values.lend, lendingAmount);
  const loan = Math.min(values.loan, Math.floor(assetValue));
  const collateral = values.pledge * tokenPrice;
  const ltv = collateral > 0 ? (loan / collateral) * 100 : 0;
  const interest = loan * (values.rate / 100) * (values.term / 12);
  const lenderInterest =
    lend * (lendingExample.rate / 100) * (lendingExample.term / 12);
  const excessiveLtv = loan > 0 && (collateral === 0 || ltv > sample.maxLtv);

  return (
    <section
      aria-labelledby='asset-preview-heading'
      className='flex flex-col gap-4'
    >
      <div className='rounded-[8px] border border-[#D6D3D1] bg-cream/30 p-4'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <p className='text-sm text-dark-grey'>Listing price</p>
          {quote && isSilverQuoteStale(quote, checkedAt) && (
            <span className='rounded-[4px] bg-cream px-2 py-1 text-xs font-medium text-navy'>
              Last quote
            </span>
          )}
        </div>
        <p className='mt-2 text-3xl font-medium text-navy' aria-live='polite'>
          {pricing
            ? chf(pricing.listingChf)
            : loading
            ? 'Loading…'
            : 'Unavailable'}
        </p>
        {quote && pricing && (
          <>
            <p className='mt-1 text-sm text-dark-grey'>
              ≈ {usd(pricing.listingUsd)}
            </p>
            <dl className='mt-3 space-y-2 border-t border-medium-grey/60 pt-3 text-sm'>
              <div className='flex justify-between gap-3'>
                <dt className='text-dark-grey'>Spot value</dt>
                <dd className='font-medium text-navy'>
                  {chf(pricing.spotChf)}
                </dd>
              </div>
              <div className='flex justify-between gap-3'>
                <dt className='text-dark-grey'>Premium</dt>
                <dd className='font-medium text-navy'>
                  {pricing.premiumPercent.toFixed(1)}%
                </dd>
              </div>
            </dl>
            <p className='mt-1 text-sm text-dark-grey'>
              {silverAsset.quantity} × {usdQuote(quote.price)}/troy oz
            </p>
            <p className='mt-2 text-xs text-dark-grey'>
              <a
                href={SILVER_SPOT_SOURCE}
                target='_blank'
                rel='noopener noreferrer'
                className='underline underline-offset-2'
              >
                Gold API
              </a>{' '}
              · {formatQuoteTime(quote)}
            </p>
          </>
        )}
      </div>
      <div className='rounded-[8px] border border-[#D6D3D1] bg-white overflow-hidden'>
        <div className='p-4 sm:p-5 border-b border-[#D6D3D1]'>
          <div className='flex items-center justify-between gap-2'>
            <h2
              id='asset-preview-heading'
              className='text-lg font-medium text-navy'
            >
              Asset actions
            </h2>
            <span className='rounded-[4px] bg-cream px-2 py-1 text-xs font-medium text-navy'>
              Preview
            </span>
          </div>
        </div>
        {!quote ? (
          <p className='p-5 text-sm text-dark-grey'>
            {loading
              ? 'Loading silver spot price…'
              : 'Spot price unavailable. Check back shortly.'}
          </p>
        ) : (
          <>
            <div
              className='flex border-b border-[#D6D3D1]'
              role='group'
              aria-label='Asset preview actions'
            >
              {tabs.map(({ id, label }) => (
                <button
                  key={id}
                  type='button'
                  aria-pressed={tab === id}
                  onClick={() => setTab(id)}
                  className={`flex-1 px-1 py-3 text-sm font-medium transition-colors ${
                    tab === id
                      ? 'border-b-2 border-navy bg-cream/30 text-navy'
                      : 'text-[#57534E] hover:bg-cream'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className='flex flex-col gap-4 p-4 sm:p-5'>
              {tab === 'buy' && (
                <>
                  <div>
                    <p className='text-2xl font-medium text-navy'>
                      {chf(listingTokenPrice, 4)}/preview token
                    </p>
                    <p className='mt-1 text-sm text-dark-grey'>
                      100 hypothetical tokens representing the full asset.
                    </p>
                  </div>
                  <NumberField
                    label='Preview tokens to buy'
                    value={values.buy}
                    min={0}
                    max={sample.tokens}
                    onChange={(value) => update('buy', value)}
                  />
                  <Summary
                    title='Purchase preview'
                    rows={[
                      {
                        label: 'Preview token price',
                        value: chf(listingTokenPrice, 4),
                      },
                      {
                        label: 'Example ownership share',
                        value: `${values.buy}%`,
                      },
                      {
                        label: 'Illustrative total',
                        value: chf(values.buy * listingTokenPrice),
                      },
                    ]}
                  />
                </>
              )}
              {tab === 'borrow' && (
                <>
                  <div>
                    <p className='text-sm text-dark-grey'>
                      Collateral: {usdQuote(tokenPrice)} per preview token.
                    </p>
                    <p className='mt-1 text-sm text-dark-grey'>
                      Example maximum LTV: {sample.maxLtv}%
                    </p>
                  </div>
                  <label className='block'>
                    <span className='mb-2 flex items-center justify-between gap-2 text-sm font-medium text-[#1C1917]'>
                      Preview tokens to pledge{' '}
                      <span className='rounded-[6px] border border-medium-grey px-3 py-1 text-sm text-navy'>
                        {values.pledge}
                      </span>
                    </span>
                    <input
                      type='range'
                      min={0}
                      max={sample.tokens}
                      value={values.pledge}
                      onChange={(event) =>
                        update('pledge', Number(event.target.value))
                      }
                      aria-label='Preview tokens to pledge'
                      className='h-2 w-full accent-navy'
                    />
                  </label>
                  <NumberField
                    label='Example loan amount ($)'
                    value={loan}
                    min={0}
                    max={Math.floor(assetValue)}
                    onChange={(value) => update('loan', value)}
                  />
                  <NumberField
                    label='Example annual rate (%)'
                    value={values.rate}
                    min={0}
                    max={24}
                    onChange={(value) => update('rate', value)}
                  />
                  <label className='block'>
                    <span className='mb-2 block text-sm font-medium text-[#1C1917]'>
                      Example term (months)
                    </span>
                    <select
                      value={values.term}
                      onChange={(event) =>
                        update('term', Number(event.target.value))
                      }
                      className='w-full rounded-[6px] border border-[#D6D3D1] bg-white px-3 py-3 text-sm font-medium text-navy'
                    >
                      {[1, 3, 6, 12, 18].map((months) => (
                        <option key={months} value={months}>
                          {months} {months === 1 ? 'month' : 'months'}
                        </option>
                      ))}
                    </select>
                  </label>
                  {excessiveLtv && (
                    <p
                      role='status'
                      className='rounded-[6px] bg-light-red p-3 text-sm text-[#991B1B]'
                    >
                      This example exceeds the {sample.maxLtv}% LTV limit.
                      Adjust the collateral or loan amount.
                    </p>
                  )}
                  <Summary
                    title='Loan preview'
                    rows={[
                      {
                        label: 'Estimated collateral value',
                        value: usd(collateral),
                      },
                      {
                        label: 'LTV',
                        value:
                          collateral === 0 && loan > 0
                            ? '—'
                            : `${ltv.toFixed(1)}%`,
                      },
                      { label: 'Example interest', value: usd(interest) },
                      {
                        label: 'Illustrative total repayable',
                        value: usd(loan + interest),
                      },
                    ]}
                  />
                </>
              )}
              {tab === 'lend' && (
                <>
                  <div className='rounded-[8px] border border-[#D6D3D1] bg-white p-4'>
                    <span className='rounded-[4px] bg-cream px-2 py-1 text-xs font-medium text-navy'>
                      Example borrow request
                    </span>
                    <p className='mt-3 text-lg font-medium text-navy'>
                      {usd(lendingAmount)} requested
                    </p>
                    <p className='mt-2 text-sm text-dark-grey'>
                      Estimated collateral {usd(lendingCollateral)} ·{' '}
                      {lendingExample.rate}% example annual rate ·{' '}
                      {lendingExample.term} months
                    </p>
                  </div>
                  <NumberField
                    label='Example amount to lend ($)'
                    value={lend}
                    min={0}
                    max={lendingAmount}
                    onChange={(value) => update('lend', value)}
                  />
                  <Summary
                    title='Lending preview'
                    rows={[
                      { label: 'Example principal', value: usd(lend) },
                      { label: 'Example interest', value: usd(lenderInterest) },
                      {
                        label: 'Illustrative total repayable',
                        value: usd(lend + lenderInterest),
                      },
                    ]}
                  />
                  <p className='text-xs text-dark-grey'>
                    Illustrates full repayment, not a guaranteed return.
                  </p>
                </>
              )}
              <button
                type='button'
                onClick={() => setValues(defaults)}
                className='rounded-[6px] border border-navy text-navy py-3 w-full text-sm font-medium hover:bg-cream'
              >
                Reset preview
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
