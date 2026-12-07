'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { setHomeHidden } from '@/api/zillow';
import { Button } from '@/components/Button';
import { useZillowHidden } from '@/hooks/useZillowHidden';
import type { ZillowProperty } from '@/types/zillow';
import { isHiddenHome } from '@/utils/zillow';

interface HideButtonProps {
  property: ZillowProperty;
}

export const HideButton = ({ property }: HideButtonProps) => {
  const router = useRouter();
  const { overrides, setHidden } = useZillowHidden();
  const hidden = isHiddenHome(property, overrides);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggle = async () => {
    setPending(true);
    setFailed(false);
    // Moves out of (or back into) view right away; undone if the save fails
    setHidden(property.address, !hidden);
    const result = await setHomeHidden(property.address, !hidden).catch(() => null);
    setPending(false);
    if (!result?.ok) {
      setHidden(property.address, hidden);
      setFailed(true);
      return;
    }
    router.refresh();
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={pending}
      onClick={toggle}
      aria-label={`${hidden ? 'Unhide' : 'Hide'} ${property.address}`}
      title={failed ? 'Couldn’t save. Try again.' : undefined}
      className={failed ? 'ring-2 ring-danger' : undefined}
    >
      {hidden ? 'Unhide' : 'Hide'}
    </Button>
  );
};
