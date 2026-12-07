'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { ZILLOW_ROUTE } from '@/constants/routes';
import { ZILLOW_VIEW_KEY } from '@/constants/zillow';

const storedView = (): string | null => {
  try {
    return sessionStorage.getItem(ZILLOW_VIEW_KEY);
  } catch {
    return null;
  }
};

/** "All homes", back to the view (grid, table or map) this tab last showed. */
export const BackToHomes = () => {
  const router = useRouter();
  return (
    <Link
      href={ZILLOW_ROUTE}
      onClick={event => {
        const view = storedView();
        if (!view || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        router.push(`${ZILLOW_ROUTE}?view=${encodeURIComponent(view)}`);
      }}
      className="text-sm text-link hover:underline"
    >
      ← All homes
    </Link>
  );
};
