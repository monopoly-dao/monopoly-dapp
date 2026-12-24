'use client';

import { PropsWithChildren } from 'react';
import { usePathname } from 'next/navigation';

import Footer from './_components/Footer';
import Navbar from '../../components/Navbar';

export default function GroupedLayout({ children }: PropsWithChildren) {
  const path = usePathname();
  const account =
    path === '/dashboard' ||
    path.startsWith('/dashboard/') ||
    path === '/portfolio' ||
    path.startsWith('/portfolio/');
  if (account) return <main>{children}</main>;
  return (
    <div>
      <Navbar />

      <main>{children}</main>

      <Footer />
    </div>
  );
}
