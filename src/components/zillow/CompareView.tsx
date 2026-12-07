'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { zillowCompareRoute, zillowPropertyRoute } from '@/constants/routes';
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
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line align-top">
                <td className="p-3" />
                {compared.map(property => (
                  <th key={property.id} scope="col" className="min-w-48 p-3 font-normal">
                    {property.image && (
                      <Image
                        src={property.image}
                        alt=""
                        width={240}
                        height={160}
                        className="mb-2 aspect-[3/2] w-full rounded-lg object-cover"
                      />
                    )}
                    <Link href={zillowPropertyRoute(property.id)} className="font-semibold text-link hover:underline">
                      {shortAddress(property.address)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => show(ids.filter(id => id !== property.id))}
                      aria-label={`Remove ${property.address}`}
                      className="mt-1 block cursor-pointer text-muted hover:text-fg"
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(row => (
                <tr key={row.label} className="align-top">
                  <th scope="row" className="p-3 font-medium whitespace-nowrap text-muted">
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={compared[index].id}
                      className={`p-3 ${row.best.includes(index) ? 'bg-accent-soft font-semibold text-link' : 'text-fg'}`}
                    >
                      {value ?? <span className="text-subtle">—</span>}
                      {row.best.includes(index) && <span className="sr-only"> (best)</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
