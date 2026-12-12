'use client';

import { useRouter } from 'next/navigation';

import { CompareTable } from '@/components/zillow/CompareTable';
import { zillowCompareRoute } from '@/constants/routes';
import { ZILLOW_COMPARE_MAX } from '@/constants/zillow';
import type { CompareRow, ZillowProperty } from '@/types/zillow';
import { shortAddress } from '@/utils/zillow';

interface CompareViewProps {
  compared: ZillowProperty[];
  others: ZillowProperty[];
  rows: CompareRow[];
}

export const CompareView = ({ compared, others, rows }: CompareViewProps) => {
  const router = useRouter();
  const ids = compared.map(property => property.id);
  const show = (next: string[]) => router.replace(zillowCompareRoute(next), { scroll: false });

  return (
    <>
      {compared.length < ZILLOW_COMPARE_MAX && (
        <label className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
          Add a home
          <select
            value=""
            onChange={event => show([...ids, event.target.value])}
            className="max-w-full cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 font-semibold text-fg focus:outline-none focus:ring-2 focus:ring-focus"
          >
            <option value="" disabled>
              Pick a home
            </option>
            {others.map(property => (
              <option key={property.id} value={property.id}>
                {shortAddress(property.address)}
              </option>
            ))}
          </select>
        </label>
      )}

      {compared.length === 0 ? (
        <p className="text-muted">Pick two or more homes to compare.</p>
      ) : (
        <CompareTable compared={compared} rows={rows} onRemove={id => show(ids.filter(other => other !== id))} />
      )}
    </>
  );
};
