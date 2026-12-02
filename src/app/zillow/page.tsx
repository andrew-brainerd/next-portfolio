import { cookies } from 'next/headers';
import { getZillowProperties } from '@/api/zillow';
import { PropertyGrid } from '@/components/zillow/PropertyGrid';
import { PropertyViewsWrapper } from '@/components/zillow/PropertyViewsWrapper';
import type { Metadata } from 'next';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { formatCommuteRange, getCommuteRange } from '@/utils/zillow';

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

  const properties = (await getZillowProperties())?.filter(property => property.monthlyRent);

  if (!properties || properties.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="mb-6 font-oswald text-4xl text-fg sm:text-5xl">Madison rentals</h1>
        <p className="text-muted">No homes saved yet.</p>
      </div>
    );
  }

  const commuteRange = getCommuteRange(properties);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6">
        <h1 className="font-oswald text-4xl text-fg sm:text-5xl">Madison rentals</h1>
        <p className="mt-1 text-muted">
          {properties.length} {properties.length === 1 ? 'home' : 'homes'} saved on Zillow
          {commuteRange && <> · {formatCommuteRange(commuteRange)} drive to work</>}
        </p>
      </header>

      <div className="hidden md:block">
        <PropertyViewsWrapper properties={properties} isLoggedIn={isLoggedIn} />
      </div>

      <div className="md:hidden">
        <PropertyGrid properties={properties} />
      </div>
    </div>
  );
}
