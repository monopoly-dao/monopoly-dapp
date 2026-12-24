'use client';
import Link from 'next/link';
import { UserDetailsResponse } from '@/api/profile/profileApiTypes';
import { Pencil } from 'lucide-react';

type Props = {
  setProfileToEdit: () => void;
  details: UserDetailsResponse;
  email?: string;
};
export default function ProfileDetails({
  setProfileToEdit,
  details,
  email,
}: Props) {
  const profile = details.userDetails;
  const fields = [
    {
      label: 'Name',
      value: [details.firstName, details.lastName].filter(Boolean).join(' '),
    },
    { label: 'Username', value: profile?.username },
    { label: 'Email', value: email },
    { label: 'Phone', value: profile?.phone },
    { label: 'X', value: profile?.twitter },
  ];
  return (
    <div className='space-y-5'>
      <section className='rounded-[8px] border border-medium-grey bg-white p-5 sm:p-7'>
        <div className='flex items-center justify-between gap-4 pb-5'>
          <h2 className='text-xl font-medium'>Profile</h2>
          <button
            type='button'
            onClick={setProfileToEdit}
            className='inline-flex items-center gap-2 rounded-[6px] border border-navy px-3 py-2 text-sm font-medium'
          >
            <Pencil size={15} aria-hidden='true' />
            Edit profile
          </button>
        </div>
        <dl className='divide-y divide-medium-grey/70'>
          {fields.map(({ label, value }) => (
            <div
              key={label}
              className='grid grid-cols-[90px_minmax(0,1fr)] sm:grid-cols-[140px_minmax(0,1fr)] gap-4 py-4 text-sm'
            >
              <dt className='text-dark-grey'>{label}</dt>
              <dd className='font-medium text-navy break-words'>
                {value || '—'}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className='rounded-[8px] border border-medium-grey bg-white p-5 sm:p-7'>
        <h2 className='text-xl font-medium'>Security</h2>
        <div className='mt-5 flex flex-wrap items-center justify-between gap-3 text-sm'>
          <span>Password</span>
          <Link
            href='/reset-password'
            className='font-medium underline underline-offset-4'
          >
            Reset password
          </Link>
        </div>
      </section>
    </div>
  );
}
