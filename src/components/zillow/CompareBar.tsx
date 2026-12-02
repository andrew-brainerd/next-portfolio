'use client';

import Link from 'next/link';

import { Button, buttonClass } from '@/components/Button';
import { zillowCompareRoute } from '@/constants/routes';
import { ZILLOW_COMPARE_MAX } from '@/constants/zillow';
import { useZillowCompare } from '@/hooks/useZillowCompare';

export const CompareBar = () => {
  const { ids, clear } = useZillowCompare();
  if (ids.length === 0) return null;

  return (
    <>
      {/* Keeps the bar from covering the end of the page */}
      <div aria-hidden className="h-16" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 py-3 shadow-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <p role="status" className="text-sm text-muted">
            {ids.length} of {ZILLOW_COMPARE_MAX} picked
            {ids.length === 1 && ' · pick another to compare'}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={clear}>
              Clear
            </Button>
            {ids.length > 1 && (
              <Link href={zillowCompareRoute(ids)} className={buttonClass('primary', 'sm')}>
                Compare {ids.length}
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
