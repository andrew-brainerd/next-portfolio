import Image from 'next/image';
import Link from 'next/link';

import { zillowPropertyRoute } from '@/constants/routes';
import type { CompareRow, ZillowProperty } from '@/types/zillow';
import { shortAddress } from '@/utils/zillow';

interface CompareTableProps {
  compared: ZillowProperty[];
  rows: CompareRow[];
  // Shows a Remove button under each home
  onRemove?: (id: string) => void;
  // Leaves out the photos when the page already shows them
  showPhotos?: boolean;
}

/** Homes side by side, one row per fact, with the best value in each row marked. */
export const CompareTable = ({ compared, rows, onRemove, showPhotos = true }: CompareTableProps) => (
  <div className="overflow-x-auto rounded-xl border border-line bg-surface">
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b border-line align-top">
          <td className="p-3" />
          {compared.map(property => (
            <th key={property.id} scope="col" className="min-w-48 p-3 font-normal">
              {showPhotos && property.image && (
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
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(property.id)}
                  aria-label={`Remove ${property.address}`}
                  className="mt-1 block cursor-pointer text-muted hover:text-fg"
                >
                  Remove
                </button>
              )}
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
);
