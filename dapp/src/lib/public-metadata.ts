import 'server-only';

import type { Metadata } from 'next';
import { headers } from 'next/headers';

import { siteConfig } from '@/constants/config';

export async function publicOrigin() {
  const host = (await headers()).get('host')?.toLowerCase();
  return host === 'settley.co' || host === 'beta.settley.co'
    ? `https://${host}`
    : siteConfig.url;
}

export async function withPublicMetadata(
  metadata: Metadata,
  route: string,
  image = '/images/og.png'
): Promise<Metadata> {
  const url = `${await publicOrigin()}${route}`;
  const pageTitle =
    typeof metadata.title === 'string' ? metadata.title : siteConfig.title;
  const title = pageTitle.startsWith('Settley')
    ? pageTitle
    : `Settley | ${pageTitle}`;
  const description = metadata.description || siteConfig.description;
  return {
    ...metadata,
    description,
    alternates: { ...metadata.alternates, canonical: url },
    openGraph: {
      ...metadata.openGraph,
      title: metadata.openGraph?.title || title,
      description: metadata.openGraph?.description || description,
      siteName: 'Settley',
      type: 'website',
      url,
      images: metadata.openGraph?.images || [image],
    },
    twitter: {
      ...metadata.twitter,
      card: 'summary_large_image',
      title: metadata.twitter?.title || title,
      description: metadata.twitter?.description || description,
      images: metadata.twitter?.images || [image],
    },
  };
}
