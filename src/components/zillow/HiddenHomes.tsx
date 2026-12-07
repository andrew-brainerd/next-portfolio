'use client';

import Image from 'next/image';
import Link from 'next/link';

import { HideButton } from '@/components/zillow/HideButton';
import { zillowPropertyRoute } from '@/constants/routes';
import type { ZillowProperty } from '@/types/zillow';
import { formatRent, shortAddress } from '@/utils/zillow';

interface HiddenHomesProps {
  properties: ZillowProperty[];
}

export const HiddenHomes = ({ properties }: HiddenHomesProps) => {
  if (properties.length === 0) return null;

  return (
    <details className="group mt-10 rounded-xl border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-fg [&::-webkit-details-marker]:hidden">
        <span className="font-oswald text-xl">
          Hidden homes <span className="text-muted">({properties.length})</span>
        </span>
        <svg
          className="h-5 w-5 text-muted transition-transform group-open:rotate-180"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {properties.map(property => (
          <li key={property.id} className="flex items-center gap-3 px-4 py-2.5">
            {property.image ? (
              <Image
                src={property.image}
                alt=""
                width={72}
                height={48}
                className="aspect-[3/2] w-[72px] shrink-0 rounded-md object-cover opacity-70"
              />
            ) : (
              <div className="h-12 w-[72px] shrink-0 rounded-md bg-surface-raised" />
            )}
            <div className="min-w-0 flex-1">
              <Link href={zillowPropertyRoute(property.id)} className="block truncate text-link hover:underline">
                {shortAddress(property.address)}
              </Link>
              <p className="text-sm text-muted">{formatRent(property.monthlyRent || property.price)}</p>
            </div>
            <HideButton property={property} />
          </li>
        ))}
      </ul>
    </details>
  );
};
