import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { getTourBookings, getZillowProperties } from '@/api/zillow';
import { TourPlanner } from '@/components/zillow/TourPlanner';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { ZILLOW_ROUTE } from '@/constants/routes';

export const metadata: Metadata = { title: 'Tour planner' };

export default async function ZillowTourPage() {
  const isLoggedIn = !!(await cookies()).get(TOKEN_COOKIE)?.value;
  const [all, isMember] = await Promise.all([
    getZillowProperties(),
    isLoggedIn ? isWeddingAdmin().catch(() => false) : false
  ]);
  const properties = (all ?? []).filter(property => property.monthlyRent && !property.hidden);
  const bookings = isMember ? await getTourBookings() : {};

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <Link href={ZILLOW_ROUTE} className="text-sm text-link hover:underline">
        ← All homes
      </Link>
      <h1 className="mt-3 font-oswald text-4xl text-fg">Tour planner</h1>
      <p className="mt-1 mb-6 text-muted">
        Our top 10 homes over the two days of the Madison trip, the top 5 on Friday, and when to see each one.
      </p>
      {isMember ? (
        <TourPlanner properties={properties} bookings={bookings} />
      ) : (
        <p className="text-muted">Sign in as one of us to plan the tour.</p>
      )}
    </div>
  );
}
