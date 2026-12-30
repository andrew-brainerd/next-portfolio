'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { ZILLOW_ROUTE } from '@/constants/routes';
import { ZILLOW_VIEW_KEY } from '@/constants/zillow';
import type { Breadcrumb } from '@/types/navigation';

const lastHomesView = (): string | null => {
  try {
    return sessionStorage.getItem(ZILLOW_VIEW_KEY);
  } catch {
    return null;
  }
};

interface BreadcrumbsProps {
  crumbs: Breadcrumb[];
  className?: string;
  linkClassName: string;
}

/** The pages above this one. Phones show only the nearest, as a way back. */
export const Breadcrumbs = ({ crumbs, className = '', linkClassName }: BreadcrumbsProps) => {
  const router = useRouter();
  if (crumbs.length === 0) return null;

  // Homes reopens in the view (grid, table or map) this tab last showed
  const openHomes = (event: React.MouseEvent) => {
    const view = lastHomesView();
    if (!view || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    router.push(`${ZILLOW_ROUTE}?view=${encodeURIComponent(view)}`);
  };

  return (
    <nav aria-label="Breadcrumb" className={`min-w-0 ${className}`}>
      <ol className="flex min-w-0 items-center">
        {crumbs.map(({ href, label }, index) => (
          <li key={href} className={`min-w-0 items-center ${index === crumbs.length - 1 ? 'flex' : 'hidden sm:flex'}`}>
            <span aria-hidden className="hidden px-2.5 opacity-40 sm:inline">
              /
            </span>
            <Link href={href} onClick={href === ZILLOW_ROUTE ? openHomes : undefined} className={linkClassName}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="h-4 w-4 shrink-0 sm:hidden"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              <span className="truncate">{label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
};
