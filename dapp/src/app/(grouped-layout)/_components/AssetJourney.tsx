import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ReactNode } from 'react';

import { withPublicMetadata } from '@/lib/public-metadata';

type JourneyLink = { label: string; href: string };
type JourneyCard = { title: string; copy: string };

export function journeyMetadata(
  path: string,
  title: string,
  description: string,
  image = '/images/og.png'
): Promise<Metadata> {
  return withPublicMetadata({ title, description }, path, image);
}

export const ownerContact =
  'mailto:hello@settley.co?subject=Raise%20from%20my%20asset';
export const lenderContact =
  'mailto:hello@settley.co?subject=Asset-backed%20lending%20interest';

export function JourneyActions({ links }: { links: JourneyLink[] }) {
  return (
    <div className='flex flex-col sm:flex-row flex-wrap gap-3'>
      {links.map((link, index) => (
        <Link
          key={link.href}
          href={link.href}
          className={`rounded-md border border-navy px-6 py-3 text-center font-medium break-words hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy ${
            index === 0 ? 'bg-navy text-white' : 'text-navy bg-white'
          }`}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

export function JourneyHero({
  breadcrumb,
  label,
  title,
  description,
  actions,
  children,
}: {
  breadcrumb: string;
  label: string;
  title: string;
  description: string;
  actions: JourneyLink[];
  children?: ReactNode;
}) {
  return (
    <section className='px-[5%] sm:px-[7%] py-16 sm:py-24 border-b border-medium-grey'>
      <nav
        aria-label='Breadcrumb'
        className='mb-10 flex flex-wrap gap-2 items-center text-sm text-dark-grey'
      >
        <Link href='/' className='underline underline-offset-4'>
          Home
        </Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>{breadcrumb}</span>
      </nav>
      <div
        className={
          children
            ? 'grid lg:grid-cols-[1fr_1fr] gap-10 lg:gap-14 items-center'
            : 'max-w-5xl'
        }
      >
        <div>
          <p className='mb-5 text-sm uppercase tracking-[0.14em] text-dark-grey'>
            {label}
          </p>
          <h1 className='font-medium text-[38px] leading-[1.08] sm:text-[56px] lg:text-[70px] text-navy'>
            {title}
          </h1>
          <p className='mt-6 max-w-3xl text-lg sm:text-xl text-dark-grey leading-relaxed'>
            {description}
          </p>
          <div className='mt-8'>
            <JourneyActions links={actions} />
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

export function JourneyPhoto({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  return (
    <figure>
      <Image
        src={src}
        alt={alt}
        width={1000}
        height={595}
        sizes='(min-width: 1024px) 44vw, 100vw'
        className='w-full h-[260px] sm:h-[360px] rounded-[8px] object-cover'
      />
      {caption && (
        <figcaption className='mt-3 text-xs text-dark-grey'>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function JourneyCards({
  title,
  cards,
}: {
  title: string;
  cards: JourneyCard[];
}) {
  return (
    <section className='bg-cream px-[5%] sm:px-[7%] py-14 sm:py-20'>
      <h2 className='mb-8 text-3xl sm:text-5xl font-medium text-navy'>
        {title}
      </h2>
      <div
        className={`grid gap-5 ${
          cards.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
        }`}
      >
        {cards.map((card) => (
          <article
            key={card.title}
            className='rounded-[8px] border border-medium-grey bg-white p-6'
          >
            <h3 className='text-2xl font-medium text-navy'>{card.title}</h3>
            <p className='mt-4 leading-relaxed text-dark-grey'>{card.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function JourneySection({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: JourneyLink[];
}) {
  return (
    <section className='px-[5%] sm:px-[7%] py-14 sm:py-20 border-b border-medium-grey'>
      <div className='max-w-4xl'>
        <h2 className='text-3xl sm:text-5xl font-medium text-navy'>{title}</h2>
        <div className='mt-6 space-y-4 text-lg leading-relaxed text-dark-grey'>
          {children}
        </div>
        {actions && (
          <div className='mt-8'>
            <JourneyActions links={actions} />
          </div>
        )}
      </div>
    </section>
  );
}

const routes: JourneyLink[] = [
  { href: '/property', label: 'Property' },
  { href: '/precious-metals', label: 'Precious metals' },
  { href: '/raise-capital', label: 'Raise capital' },
  { href: '/lending', label: 'For lenders' },
];

const guides: Record<string, JourneyLink> = {
  '/property': {
    href: '/articles/how-to-invest-in-property-without-buying-a-house',
    label: 'How to invest in property without buying a house',
  },
  '/precious-metals': {
    href: '/articles/how-to-invest-in-silver',
    label: 'How does investing in silver work?',
  },
  '/raise-capital': {
    href: '/articles/raise-money-from-property-without-selling',
    label: 'How to raise money from property without selling it',
  },
  '/lending': {
    href: '/articles/asset-backed-lending-explained',
    label: 'How asset-backed lending works',
  },
};

export function ExploreJourneys({ current }: { current: string }) {
  const guide = guides[current];
  return (
    <nav
      aria-label='Explore Settley'
      className='px-[5%] sm:px-[7%] py-10 sm:py-14'
    >
      {guide && (
        <p className='mb-7 text-sm text-dark-grey'>
          Read:{' '}
          <Link
            href={guide.href}
            className='text-navy underline underline-offset-4'
          >
            {guide.label}
          </Link>
        </p>
      )}
      <h2 className='mb-5 text-2xl font-medium text-navy'>Explore Settley</h2>
      <ul className='flex flex-wrap gap-x-8 gap-y-4'>
        {routes
          .filter((route) => route.href !== current)
          .map((route) => (
            <li key={route.href}>
              <Link
                className='text-navy font-medium underline underline-offset-4'
                href={route.href}
              >
                {route.label}
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
