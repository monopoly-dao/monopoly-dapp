'use client';

import { cn } from '@/lib/utils';

const filters = [
  { value: 'all', label: 'All categories' },
  { value: 'precious-metals', label: 'Precious metals' },
  { value: 'property', label: 'Property' },
] as const;

export type AssetClassFilter = (typeof filters)[number]['value'];

type Props = {
  active: AssetClassFilter;
  onChange: (category: AssetClassFilter) => void;
};

export default function PropertiesFilter({ active, onChange }: Props) {
  return (
    <div
      className='flex flex-wrap gap-2'
      role='group'
      aria-label='Filter by asset class'
    >
      {filters.map((filter) => (
        <button
          key={filter.value}
          type='button'
          aria-pressed={active === filter.value}
          onClick={() => onChange(filter.value)}
          className={cn(
            'py-2 px-4 text-sm text-navy border border-medium-grey rounded-[6px] hover:border-navy transition-colors',
            active === filter.value &&
              'border-navy bg-navy text-white font-medium'
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
