import { Metadata } from 'next';
import { ReactNode } from 'react';

import { withPublicMetadata } from '@/lib/public-metadata';

const metadata: Metadata = {
  title: 'Asset Listings',
  description:
    'Explore Settley’s acquired assets and property ownership and vault demos.',
};
export async function generateMetadata(): Promise<Metadata> {
  return withPublicMetadata(
    metadata,
    '/listings',
    '/images/asset-editorial.webp'
  );
}

export default function ListingsLayout({ children }: { children: ReactNode }) {
  return children;
}
