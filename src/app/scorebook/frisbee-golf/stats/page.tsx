import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from '@/constants/authentication';
import {
  LOGIN_ROUTE,
  SCOREBOOK_FRISBEE_GOLF_ROUTE,
  SCOREBOOK_FRISBEE_GOLF_STATS_ROUTE
} from 'constants/routes';
import { Loading } from '@/components/Loading';
import { StatsView } from '@/components/scorebook/StatsView';

export const metadata = {
  title: 'Frisbee Golf stats'
};

function StatsLoading() {
  return (
    <div className="flex flex-col items-center justify-center py-10">
      <Loading />
      <p className="mt-4 text-muted">Crunching numbers…</p>
    </div>
  );
}

export default async function FrisbeeGolfStatsPage() {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(SCOREBOOK_FRISBEE_GOLF_STATS_ROUTE)}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-4">
        <Link href={SCOREBOOK_FRISBEE_GOLF_ROUTE} className="text-sm text-muted hover:text-fg">
          ← Back to rounds
        </Link>
      </div>
      <h1 className="mb-6 font-oswald text-4xl text-fg sm:text-5xl">Your stats</h1>
      <Suspense fallback={<StatsLoading />}>
        <StatsView />
      </Suspense>
    </div>
  );
}
