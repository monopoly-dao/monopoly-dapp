'use client';

import { createContext, PropsWithChildren, useContext, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Activity,
  Bookmark,
  FileText,
  LayoutGrid,
  LogOut,
  UserRound,
  ArrowUpRight,
} from 'lucide-react';
import SettleyLogo from '@/components/SettleyLogo';

export type AccountNetwork = 'demo' | 'live';
const NetworkContext = createContext<AccountNetwork>('demo');
export const useAccountNetwork = () => useContext(NetworkContext);

const links = [
  { label: 'Overview', href: '/dashboard', icon: LayoutGrid },
  { label: 'Activity', href: '/dashboard/transactions', icon: Activity },
  { label: 'Submissions', href: '/dashboard/submissions', icon: FileText },
  { label: 'Saved', href: '/dashboard/bookmarks', icon: Bookmark },
  { label: 'Account', href: '/dashboard/settings', icon: UserRound },
];

export default function AccountShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const [network, setNetwork] = useState<AccountNetwork>('demo');
  return (
    <NetworkContext.Provider value={network}>
      <div className='min-h-screen bg-[#F8F7F4] text-navy'>
        <header className='border-b border-medium-grey bg-white'>
          <div className='mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-12'>
            <SettleyLogo colour='no-beta' />
            <div className='ml-auto flex items-center gap-3 sm:gap-5'>
              <div
                role='group'
                aria-label='Wallet network'
                className='flex items-center rounded-[6px] border border-medium-grey bg-[#F8F7F4] p-1 text-sm'
              >
                {(['demo', 'live'] as const).map((mode) => (
                  <button
                    key={mode}
                    type='button'
                    aria-pressed={network === mode}
                    onClick={() => setNetwork(mode)}
                    className={`rounded-[4px] px-3 py-2 font-medium ${
                      network === mode ? 'bg-navy text-white' : 'text-dark-grey'
                    }`}
                  >
                    {mode === 'demo' ? 'Demo' : 'Live'}
                  </button>
                ))}
              </div>
              <button
                type='button'
                onClick={() => signOut({ callbackUrl: '/login' })}
                aria-label='Sign out'
                className='flex items-center gap-2 text-sm px-2 py-2 text-navy'
              >
                <LogOut size={19} aria-hidden='true' />
                <span className='hidden sm:inline'>Sign out</span>
              </button>
            </div>
          </div>
        </header>
        <div className='mx-auto max-w-[1440px] lg:grid lg:grid-cols-[206px_minmax(0,1fr)] lg:gap-10 lg:px-12 lg:py-10'>
          <aside className='border-b border-medium-grey bg-white lg:bg-transparent lg:border-0'>
            <nav
              aria-label='Account navigation'
              className='grid grid-cols-5 gap-1 px-2 py-2 lg:flex lg:flex-col lg:gap-2 lg:p-0'
            >
              {links.map(({ label, href, icon: Icon }) => {
                const active =
                  href === '/dashboard'
                    ? pathname === href ||
                      pathname.startsWith('/dashboard/loans/')
                    : pathname === href || pathname.startsWith(href + '/');
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-[6px] px-1 py-3 text-[10px] sm:text-xs lg:flex-row lg:px-4 lg:py-3 lg:gap-3 lg:text-sm font-medium ${
                      active
                        ? 'bg-navy text-white'
                        : 'text-dark-grey hover:bg-white'
                    }`}
                  >
                    <Icon size={19} aria-hidden='true' />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
            {pathname !== '/dashboard' && (
              <Link
                href='/listings'
                className='hidden lg:flex items-center gap-2 mt-10 px-4 py-3 text-sm font-medium text-navy'
              >
                Explore assets <ArrowUpRight size={16} />
              </Link>
            )}
          </aside>
          <div className='min-w-0 px-5 pt-6 pb-16 sm:px-8 lg:p-0'>
            {children}
            <div className='mt-12 flex flex-wrap items-center gap-4 border-t border-medium-grey pt-5 text-xs text-dark-grey'>
              <Link href='/protocol' className='underline underline-offset-4'>
                Protocol
              </Link>
              <a
                href='mailto:hello@settley.co'
                className='underline underline-offset-4'
              >
                Support
              </a>
              <Link
                href='/listings'
                className='sm:hidden underline underline-offset-4'
              >
                Explore assets
              </Link>
            </div>
          </div>
        </div>
      </div>
    </NetworkContext.Provider>
  );
}
