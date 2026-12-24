'use client';

import axios from 'axios';
import { useFormik } from 'formik';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { object, string } from 'yup';

import Button from '@/components/buttons/Button';
import SettleyLogo from '@/components/SettleyLogo';

export default function SubscriptionForm() {
  const [isLoading, setIsLoading] = useState(false);

  const {
    handleSubmit,
    getFieldProps,
    getFieldMeta,
    isValid,
    // dirty,
    resetForm,
    errors,
  } = useFormik({
    initialValues: {
      email: '',
    },
    onSubmit: async (values) => {
      if (!isValid) {
        toast.error(errors['email'] || '');
        return;
      }

      setIsLoading(true);

      try {
        await axios.post('/api/newsletter', { email: values.email.trim() });

        toast.success('Newsletter subscription activated');
        resetForm();
      } catch (e) {
        toast.error('Failed to submit email');
      } finally {
        setIsLoading(false);
      }
    },
    validationSchema: object({
      email: string()
        .email('Email is invalid')
        .required('Please provide email'),
    }),
    validateOnBlur: true,
    validateOnChange: true,
  });

  return (
    <form onSubmit={handleSubmit} className='w-full flex flex-col gap-5'>
      <SettleyLogo colour='no-beta' />
      <p>
        Join our newsletter for new ownership opportunities, vault openings, and
        asset updates.
      </p>

      <div className='relative flex items-center'>
        <input
          id='newsletter-email'
          type='email'
          aria-label='Newsletter email address'
          aria-invalid={Boolean(getFieldMeta('email').touched && errors.email)}
          aria-describedby={
            getFieldMeta('email').touched && errors.email
              ? 'newsletter-email-error'
              : undefined
          }
          required
          placeholder='Join our newsletter'
          className='w-full h-[48px] pl-6 pr-32 rounded-full border border-navy focus:outline-none /focus:border-2 transition-colors text-sm font-inter'
          {...getFieldProps('email')}
          autoComplete='email'
        />

        <Button
          className='absolute right-1 top-1 bottom-1 px-6 rounded-full bg-navy text-white hover:bg-white transition-colors text-sm font-medium h-auto'
          type='submit'
          isLoading={isLoading}
        >
          Subscribe
        </Button>
      </div>
      {getFieldMeta('email').touched && errors.email && (
        <p
          id='newsletter-email-error'
          role='alert'
          className='text-red-700 text-xs'
        >
          {errors.email}
        </p>
      )}
    </form>
  );
}
