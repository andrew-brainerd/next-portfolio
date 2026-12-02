'use client';

import { Button } from '@/components/Button';
import { ZILLOW_COMPARE_MAX } from '@/constants/zillow';
import { useZillowCompare } from '@/hooks/useZillowCompare';

interface CompareToggleProps {
  id: string;
  address: string;
}

export const CompareToggle = ({ id, address }: CompareToggleProps) => {
  const { ids, toggle } = useZillowCompare();
  const selected = ids.includes(id);
  return (
    <Button
      variant={selected ? 'primary' : 'secondary'}
      size="sm"
      aria-pressed={selected}
      aria-label={`Compare ${address}`}
      disabled={!selected && ids.length >= ZILLOW_COMPARE_MAX}
      onClick={() => toggle(id)}
    >
      {selected ? 'Comparing' : 'Compare'}
    </Button>
  );
};
