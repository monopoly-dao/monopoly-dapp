'use client';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { useGetUserDetailsQuery } from '@/api/profile';
import ProfileDetails from '../_components/ProfileDetails';
import UpdateProfileForm from '../_components/UpdateProfileForm';
import { LoadState } from '../_components/AccountState';
import { profileRecordMissing } from '@/lib/account-display';

export default function Page() {
  const [editing, setEditing] = useState(false);
  const [created, setCreated] = useState(false);
  const { data: session } = useSession();
  const id = session?.userFirebaseId ?? '';
  const { currentData, isLoading, isFetching, isError, error, refetch } =
    useGetUserDetailsQuery(id, { skip: !id });
  const details = currentData?.data;
  const missing = profileRecordMissing(currentData, error);
  const waiting = !id || isLoading || (!details && isFetching);
  const complete = !!(
    details?.userDetails?.username &&
    details.firstName &&
    details.lastName
  );

  return (
    <div className='space-y-6'>
      <h1 className='text-3xl sm:text-4xl font-medium'>Account</h1>
      {waiting ? (
        <LoadState label='Loading profile…' />
      ) : missing && !created ? (
        <section className='rounded-[8px] border border-medium-grey bg-white p-5 sm:p-7'>
          <h2 className='text-xl font-medium mb-6'>Create your profile</h2>
          <UpdateProfileForm
            create
            setProfileToView={() => {
              setCreated(true);
              setEditing(false);
            }}
          />
        </section>
      ) : isError || !details ? (
        <LoadState label='Profile unavailable' retry={refetch} />
      ) : editing || !complete ? (
        <section className='rounded-[8px] border border-medium-grey bg-white p-5 sm:p-7'>
          <h2 className='text-xl font-medium mb-6'>
            {complete ? 'Edit profile' : 'Complete your profile'}
          </h2>
          <UpdateProfileForm
            detailsFromDb={{
              firstName: details.firstName || '',
              lastName: details.lastName || '',
              phone: details.userDetails?.phone || '',
              username: details.userDetails?.username || '',
              twitter: details.userDetails?.twitter || '',
            }}
            setProfileToView={() => setEditing(false)}
          />
        </section>
      ) : (
        <ProfileDetails
          details={details}
          email={session?.email || undefined}
          setProfileToEdit={() => setEditing(true)}
        />
      )}
    </div>
  );
}
