import Link from 'next/link';

export function LoadState({
  label,
  retry,
}: {
  label: string;
  retry?: () => unknown;
}) {
  return (
    <div
      role='status'
      className='rounded-[8px] border border-medium-grey bg-white p-6 text-sm text-dark-grey'
    >
      <p>{label}</p>
      {retry && (
        <button
          type='button'
          onClick={() => retry()}
          className='mt-3 text-navy font-medium underline underline-offset-4'
        >
          Try again
        </button>
      )}
    </div>
  );
}
export function LiveState({ subject = 'Live funding' }: { subject?: string }) {
  return (
    <div className='rounded-[8px] border border-medium-grey bg-white p-6 sm:p-8'>
      <h2 className='text-xl font-medium'>{subject}</h2>
      <p className='mt-2 text-sm text-dark-grey'>
        Live funding is not open yet.
      </p>
      <Link
        href='/listings'
        className='mt-5 inline-block text-sm font-medium underline underline-offset-4'
      >
        Explore assets
      </Link>
    </div>
  );
}
