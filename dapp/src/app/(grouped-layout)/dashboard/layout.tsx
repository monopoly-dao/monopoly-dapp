import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { PropsWithChildren } from 'react';
import { authOptions } from '../../_lib/auth';
import AccountShell from './_components/AccountShell';

export const metadata: Metadata = {
  title: 'Account',
  robots: { index: false, follow: false },
};

export default async function ProfileLayout({ children }: PropsWithChildren) {
  const session = await getServerSession(authOptions);
  if (!session?.userFirebaseId || !session.token) redirect('/login');
  return <AccountShell>{children}</AccountShell>;
}
