import { Metadata } from 'next';
import Link from 'next/link';

import VaultPlayground from './_components/VaultPlayground';

export const metadata: Metadata = {
  title: 'How Settley Vaults Work',
  description:
    'Explore the proposed asset-specific ownership and conditional liquidity framework, including an illustrative property vault.',
};

const overviewCards = [
  {
    title: 'Owners document the asset',
    copy: 'An owner would provide asset-specific evidence, legal records and valuation before an eligible token or financing structure could be considered.',
  },
  {
    title: 'Ownership interests are defined',
    copy: 'A token would represent defined rights in a specific asset or pool, subject to eligibility and legal arrangements.',
  },
  {
    title: 'Facilities are funded',
    copy: 'A credit facility would require settled capital, acceptable collateral, terms, documented rights and a defined recovery process.',
  },
];

const vaultSteps = [
  {
    title: 'An eligible asset is identified',
    copy: 'The owner or deployer provides acquisition, ownership, custody, valuation and legal records appropriate to the asset.',
  },
  {
    title: 'Tokenized interests are defined',
    copy: 'The rights represented by any future tokens and their eligibility controls would be defined first.',
  },
  {
    title: 'A vault sits beside it',
    copy: 'The proposed vault records terms, funding constraints and eligibility checks for a purchase or credit facility.',
  },
  {
    title: 'Capital chooses a path',
    copy: 'Subject to funding and enforceable terms, the design supports a purchase facility or secured credit path.',
  },
  {
    title: 'Repayment or recovery is tracked',
    copy: 'The proposed facility defines repayment and recovery rules before any transaction.',
  },
];

const lenderChecks = [
  'What asset backs the proposed facility',
  'How many tokens are pledged as collateral',
  'The requested loan amount',
  'The rate and repayment date',
  'The documents and recovery process',
];

export default function VaultsPage() {
  return (
    <div className='bg-white'>
      <section className='px-[5%] lg:px-[7%] py-20 sm:py-28 lg:py-36 border-b border-[#D6D3D1]'>
        <div className='max-w-5xl'>
          <p className='text-sm uppercase tracking-[0.18em] text-[#57534E] mb-6'>
            How Settley works
          </p>
          <h1 className='font-medium text-[46px] sm:text-[72px] lg:text-[92px] leading-[1.02] text-[#1C1917]'>
            Conditional liquidity starts with the asset.
          </h1>
          <p className='mt-8 text-lg sm:text-2xl max-w-4xl text-[#44403C]'>
            Our proposed framework connects documented asset ownership to funded
            purchase and credit facilities. Each eligible asset requires its own
            evidence, valuation, underwriting and legal arrangements.
          </p>
          <div className='mt-10 flex flex-col sm:flex-row gap-4'>
            <Link
              href='#playground'
              className='bg-navy text-white rounded-[6px] py-4 px-6 w-fit font-medium'
            >
              Explore the property simulation
            </Link>
            <Link
              href='/assets'
              className='border border-navy text-navy rounded-[6px] py-4 px-6 w-fit font-medium'
            >
              View the asset register
            </Link>
          </div>
        </div>
      </section>

      <VaultPlayground />

      <section className='px-[5%] lg:px-[7%] py-16 sm:py-24 bg-cream'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
          {overviewCards.map((card) => (
            <div
              key={card.title}
              className='border border-[#D6D3D1] rounded-[8px] p-6 bg-white min-h-[220px]'
            >
              <h2 className='text-2xl font-medium text-[#1C1917]'>
                {card.title}
              </h2>
              <p className='mt-5 text-[#44403C]'>{card.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        id='how-vaults-work'
        className='px-[5%] lg:px-[7%] py-16 sm:py-24'
      >
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20'>
          <div>
            <p className='text-sm uppercase tracking-[0.18em] text-[#57534E] mb-4'>
              The vault
            </p>
            <h2 className='text-3xl sm:text-5xl font-medium text-[#1C1917]'>
              A vault is a financing facility attached to a specific asset or
              pool.
            </h2>
            <p className='mt-6 text-lg text-[#44403C]'>
              It would sit beside the ownership structure. Its terms, available
              capital, collateral, valuation and recovery rights determine what
              liquidity it could offer. This is proposed architecture, not a
              live financing service.
            </p>
          </div>

          <div className='grid grid-cols-1 gap-4'>
            {vaultSteps.map((step, index) => (
              <div
                key={step.title}
                className='border border-[#D6D3D1] rounded-[8px] p-5 bg-white flex gap-4'
              >
                <span className='h-8 w-8 shrink-0 rounded-full bg-navy text-white flex items-center justify-center text-sm font-medium'>
                  {index + 1}
                </span>
                <div>
                  <h3 className='font-medium text-[#1C1917]'>{step.title}</h3>
                  <p className='mt-2 text-[#44403C]'>{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id='owners'
        className='px-[5%] lg:px-[7%] py-16 sm:py-24 bg-cream'
      >
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start'>
          <div>
            <p className='text-sm uppercase tracking-[0.18em] text-[#57534E] mb-4'>
              For owners
            </p>
            <h2 className='text-3xl sm:text-5xl font-medium text-[#1C1917]'>
              Explore financing without a full asset sale.
            </h2>
          </div>
          <div className='text-lg text-[#44403C] leading-relaxed'>
            <p>
              The framework would let eligible owners explore tokenized
              interests and financing routes, subject to asset-specific legal
              rights, valuation, funding and applicable permissions.
            </p>
            <p className='mt-5'>
              It is designed to evaluate financing under defined conditions
              rather than assume that token issuance creates liquidity.
            </p>
          </div>
        </div>
      </section>

      <section id='lenders' className='px-[5%] lg:px-[7%] py-16 sm:py-24'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start'>
          <div>
            <p className='text-sm uppercase tracking-[0.18em] text-[#57534E] mb-4'>
              For lenders
            </p>
            <h2 className='text-3xl sm:text-5xl font-medium text-[#1C1917]'>
              Evaluate collateral, funding and enforceable rights.
            </h2>
            <p className='mt-6 text-lg text-[#44403C]'>
              Any future lender would need to assess the asset and legal rights,
              the dated valuation, capital limits and recovery process.
            </p>
          </div>
          <div className='grid grid-cols-1 gap-3'>
            {lenderChecks.map((check) => (
              <div
                key={check}
                className='border border-[#D6D3D1] rounded-[8px] bg-white p-5 text-[#1C1917] font-medium'
              >
                {check}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='px-[5%] lg:px-[7%] py-16 sm:py-24 bg-cream'>
        <div className='max-w-4xl'>
          <p className='text-sm uppercase tracking-[0.18em] text-[#57534E] mb-4'>
            How this connects to opportunities
          </p>
          <h2 className='text-3xl sm:text-5xl font-medium text-[#1C1917]'>
            The property prototype illustrates one possible use case.
          </h2>
          <p className='mt-6 text-lg text-[#44403C]'>
            The existing property listings and simulator illustrate the proposed
            workflow. They are proofs of concept, not current investment or
            lending offerings. Follow the register for acquisition progress.
          </p>
          <Link
            href='/listings'
            className='mt-10 inline-flex bg-navy text-white rounded-[6px] py-4 px-6 w-fit font-medium'
          >
            View property demos
          </Link>
        </div>
      </section>
    </div>
  );
}
