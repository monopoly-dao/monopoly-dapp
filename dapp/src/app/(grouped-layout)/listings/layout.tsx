import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Asset Listings',
  description:
    'Explore Settley’s acquired assets and property ownership and vault demos.',
};

export default function ListingsLayout({ children }: { children: ReactNode }) {
  return children;
}
