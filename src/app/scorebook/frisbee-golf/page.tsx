import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from '@/constants/authentication';
import {
  LOGIN_ROUTE,
  SCOREBOOK_FRISBEE_GOLF_NEW_ROUTE,
  SCOREBOOK_FRISBEE_GOLF_ROUTE,
  SCOREBOOK_FRISBEE_GOLF_STATS_ROUTE,
  SCOREBOOK_ROUTE
} from 'constants/routes';
import { buttonClass } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { RoundsList } from '@/components/scorebook/RoundsList';
import { JoinByCode } from '@/components/scorebook/JoinByCode';
import { StatsIcon } from '@/components/icons/StatsIcon';

export const metadata = {
  title: 'Frisbee Golf'
};

function RoundsLoading() {
  return (
    <div className="flex flex-col items-center justify-center py-10">
      <Loading />
      <p className="mt-4 text-muted">Loading rounds…</p>
    </div>
  );
}

export default async function FrisbeeGolfPage() {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(SCOREBOOK_FRISBEE_GOLF_ROUTE)}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-4">
        <Link href={SCOREBOOK_ROUTE} className="text-sm text-muted hover:text-fg">
          ← Back to Scorebook
        </Link>
      </div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-oswald text-4xl text-fg sm:text-5xl">Frisbee Golf</h1>
          <p className="mt-1 text-muted">Fewest throws wins.</p>
        </div>
        <div className="flex gap-2">
          <Link href={SCOREBOOK_FRISBEE_GOLF_STATS_ROUTE} className={buttonClass('secondary')}>
            <StatsIcon className="h-4 w-4" />
            Stats
          </Link>
          <Link href={SCOREBOOK_FRISBEE_GOLF_NEW_ROUTE} className={buttonClass('primary')}>
            New round
          </Link>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-start">
        <div className="min-w-0">
          <Suspense fallback={<RoundsLoading />}>
            <RoundsList />
          </Suspense>
        </div>
        <JoinByCode />
      </div>
    </div>
  );
}
