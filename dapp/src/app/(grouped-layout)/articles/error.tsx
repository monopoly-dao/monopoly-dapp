'use client';

export default function ArticlesError({ reset }: { reset: () => void }) {
  return (
    <section className='px-[5%] sm:px-[7%] my-20'>
      <h1 className='text-3xl font-medium mb-5'>
        Articles temporarily unavailable
      </h1>
      <button
        type='button'
        className='text-navy underline underline-offset-4'
        onClick={reset}
      >
        Try again
      </button>
    </section>
  );
}
