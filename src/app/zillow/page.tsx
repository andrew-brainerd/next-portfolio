import { cookies } from 'next/headers';
import { getZillowProperties } from '@/api/zillow';
import { PropertyGrid } from '@/components/zillow/PropertyGrid';
import { PropertyViewsWrapper } from '@/components/zillow/PropertyViewsWrapper';
import type { Metadata } from 'next';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { formatCommuteRange, getCommuteRange } from '@/utils/zillow';

export const metadata: Metadata = {
  title: 'Zillow Properties',
  description: 'Browse available rental properties from Zillow',
  openGraph: {
    title: 'Zillow Properties',
    description: 'Browse available rental properties from Zillow'
  },
  twitter: {
    title: 'Zillow Properties',
    description: 'Browse available rental properties from Zillow'
  }
};

export default async function ZillowPage() {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const isLoggedIn = !!token;

  const properties = (await getZillowProperties())?.filter(property => property.monthlyRent);

  if (!properties || properties.length === 0) {
    return (
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Zillow Properties</h1>
        <p className="text-neutral-400">No properties found.</p>
      </div>
    );
  }

  const commuteRange = getCommuteRange(properties);

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Zillow Properties</h1>
        <p className="text-neutral-300">
          Showing {properties.length} available rental {properties.length === 1 ? 'property' : 'properties'}
          {commuteRange && <> · {formatCommuteRange(commuteRange)} drive to work</>}
        </p>
      </div>

      <div className="hidden md:block">
        <PropertyViewsWrapper properties={properties} isLoggedIn={isLoggedIn} />
      </div>

      <div className="md:hidden">
        <PropertyGrid properties={properties} />
      </div>
    </div>
  );
}
