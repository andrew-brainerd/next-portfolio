import { cookies } from 'next/headers';
import { isWeddingAdmin } from '@/api/weddingAccount';
import { getZillowFavorites, getZillowProperties } from '@/api/zillow';
import { MadisonBackLink } from '@/components/madison/MadisonBackLink';
import { ZillowHomes } from '@/components/zillow/ZillowHomes';
import type { Metadata } from 'next';
import Link from 'next/link';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { ZILLOW_TOP_ROUTE, ZILLOW_TOUR_ROUTE } from '@/constants/routes';
import { formatCommuteRange, getCommuteRange } from '@/utils/zillow';

// Questions about the homes wait on Claude or Gemini
export const maxDuration = 30;

export const metadata: Metadata = {
  title: 'Madison rentals',
  description: 'Rental homes saved from Zillow, with the drive to work',
  openGraph: {
    title: 'Madison rentals',
    description: 'Rental homes saved from Zillow, with the drive to work'
  },
  twitter: {
    title: 'Madison rentals',
    description: 'Rental homes saved from Zillow, with the drive to work'
  }
};

export default async function ZillowPage() {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const isLoggedIn = !!token;

  const [allProperties, canAskGoogle] = await Promise.all([
    getZillowProperties(),
    isLoggedIn ? isWeddingAdmin().catch(() => false) : false
  ]);
  const favorites = canAskGoogle ? await getZillowFavorites() : {};
  const properties = allProperties
    ?.filter(property => property.monthlyRent)
    .map(property => ({ ...property, favorites: favorites[property.address] ?? [] }));

  if (!properties || properties.length === 0) {
    return (
      <div className="page-shell py-6 sm:py-8">
        <h1 className="mb-6 font-oswald text-4xl text-fg sm:text-5xl">Madison rentals</h1>
        <p className="text-muted">No homes saved yet.</p>
      </div>
    );
  }

  const shown = properties.filter(property => !property.hidden);
  const commuteRange = getCommuteRange(shown);

  return (
    <div className="page-shell py-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <MadisonBackLink />
          <h1 className="mt-2 font-oswald text-4xl text-fg sm:text-5xl">Madison rentals</h1>
          <p className="mt-1 text-muted">
            {shown.length} {shown.length === 1 ? 'home' : 'homes'} saved on Zillow
            {commuteRange && <> · {formatCommuteRange(commuteRange)} drive to work</>}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <Link href={ZILLOW_TOP_ROUTE} className="text-sm font-medium text-link hover:underline">
            Our top 2 →
          </Link>
          {canAskGoogle && (
            <Link href={ZILLOW_TOUR_ROUTE} className="text-sm font-medium text-link hover:underline">
              Plan the tour →
            </Link>
          )}
        </div>
      </header>

      <ZillowHomes properties={properties} isLoggedIn={isLoggedIn} canAskGoogle={canAskGoogle} />
    </div>
  );
}
