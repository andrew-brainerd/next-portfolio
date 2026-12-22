import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { getZillowProperties, getZillowResearch } from '@/api/zillow';
import { CompareView } from '@/components/zillow/CompareView';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { ZILLOW_ROUTE } from '@/constants/routes';
import { ZILLOW_COMPARE_MAX } from '@/constants/zillow';
import { compareRows, pickCompared } from '@/utils/zillow';

export const metadata: Metadata = { title: 'Compare homes' };

interface ComparePageProps {
  searchParams: Promise<{ ids?: string | string[] }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const { ids } = await searchParams;
  const isLoggedIn = !!(await cookies()).get(TOKEN_COOKIE)?.value;
  const [all, isMember] = await Promise.all([
    getZillowProperties(),
    isLoggedIn ? isWeddingAdmin().catch(() => false) : false
  ]);
  const properties = (all ?? []).filter(property => property.monthlyRent);
  const research = isMember ? await getZillowResearch().catch(() => undefined) : undefined;
  const compared = pickCompared(ids, properties, ZILLOW_COMPARE_MAX);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <Link href={ZILLOW_ROUTE} className="text-sm text-link hover:underline">
        ← All homes
      </Link>
      <h1 className="mt-3 mb-6 font-oswald text-4xl text-fg">Compare homes</h1>
      <CompareView
        compared={compared}
        others={properties.filter(property => !compared.includes(property))}
        rows={compareRows(compared, research)}
      />
    </div>
  );
}
