'use client';

import { Box } from '@mui/material';
import { useFormik } from 'formik';
import { useSession } from 'next-auth/react';
import posthog from 'posthog-js';
import toast from 'react-hot-toast';

import Button from '@/components/buttons/Button';
import { Input } from '@/components/input';
import Phone from '@/components/input/input-phone';

import { useUpdateUserDetailsMutation } from '@/api/profile';
import { handleErrors } from '@/utils/error';

import {
  UpdateProfileIds,
  UpdateProfileInitialValues,
} from '../_utils/updateProfileConstants';
import { updateProfileSchema } from '../_utils/updateProfileValidations';

type Props = {
  setProfileToView: () => void;
  create?: boolean;
  detailsFromDb?: {
    firstName: string;
    lastName: string;
    // email: string;
    username: string;
    phone: string;
    twitter: string;
  };
};

export default function UpdateProfileForm({
  setProfileToView,
  detailsFromDb,
  create = false,
}: Props) {
  const session = useSession();
  const email = session.data?.email ?? '';
  const [updateUser, { isLoading }] = useUpdateUserDetailsMutation();

  const {
    getFieldProps,
    getFieldMeta,
    values,
    // resetForm,
    isValid,
    dirty,
    handleSubmit,
    setFieldTouched,
    setFieldValue,
  } = useFormik({
    initialValues: detailsFromDb ?? UpdateProfileInitialValues(email),
    onSubmit: async (values) => {
      const formData = new FormData();
      formData.set('firstName', values.firstName);
      formData.set('lastName', values.lastName);
      formData.set('phone', values.phone);
      formData.set('twitter', values.twitter);
      formData.set('username', values.username);

      if (!session.data?.userFirebaseId) return;
      try {
        await updateUser({
          data: formData,
          create,
          userFirebaseId: session.data?.userFirebaseId ?? '',
        }).unwrap();

        posthog.capture('profile_saved', { is_new: create });
        toast.success(create ? 'Profile created' : 'Profile updated');
        setProfileToView();
      } catch (e) {
        handleErrors(e);
      }
    },
    validationSchema: updateProfileSchema,
    validateOnBlur: true,
    validateOnChange: true,
    validateOnMount: true,
  });

  const getFormikInputProps = (id: keyof typeof values) => {
    return {
      ...getFieldProps(id),
      ...getFieldMeta(id),
    };
  };

  return (
    <Box
      component='form'
      sx={{
        '& .MuiTextField-root': { width: 'inherit' },
      }}
      onSubmit={handleSubmit}
      className='w-full max-w-lg flex flex-col gap-4'
    >
      <Input
        id={UpdateProfileIds.FirstName}
        required
        label='First Name'
        {...getFormikInputProps(UpdateProfileIds.FirstName)}
      />
      <Input
        id={UpdateProfileIds.LastName}
        required
        label='Last Name'
        {...getFormikInputProps(UpdateProfileIds.LastName)}
      />
      <Input
        id={UpdateProfileIds.Username}
        required
        label='Username'
        {...getFormikInputProps(UpdateProfileIds.Username)}
      />
      <Phone
        id={UpdateProfileIds.Phone}
        required
        type='tel'
        label='Phone number'
        {...getFormikInputProps(UpdateProfileIds.Phone)}
        handleChange={(value) => {
          setFieldTouched(UpdateProfileIds.Phone);
          setFieldValue(UpdateProfileIds.Phone, value);
        }}
      />
      <Input
        required={false}
        id={UpdateProfileIds.Twitter}
        label='X username'
        {...getFormikInputProps(UpdateProfileIds.Twitter)}
      />

      <div className='flex items-center gap-4'>
        {!create && (
          <Button
            className='w-fit py-2 px-8'
            variant='outline'
            onClick={setProfileToView}
          >
            Cancel
          </Button>
        )}
        <Button
          type='submit'
          isLoading={isLoading}
          disabled={!isValid || !dirty}
          className='w-fit py-2 px-8'
        >
          {create ? 'Create profile' : 'Save changes'}
        </Button>
      </div>
    </Box>
  );
}
