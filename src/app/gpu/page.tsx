import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getGpuPage } from '@/api/gpu';
import { GpuFinder } from '@/components/gpu/GpuFinder';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { GPU_ROUTE, LOGIN_ROUTE } from '@/constants/routes';

export const metadata: Metadata = {
  title: 'GPU finder',
  robots: { index: false, follow: false }
};

export const dynamic = 'force-dynamic';

const LOGIN_REDIRECT = `${LOGIN_ROUTE}?from=${encodeURIComponent(GPU_ROUTE)}`;

export default async function GpuPage() {
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) redirect(LOGIN_REDIRECT);

  const result = await getGpuPage();
  if (result.ok) return <GpuFinder {...result.data} />;
  if (result.status === 401) redirect(LOGIN_REDIRECT);

  const forbidden = result.status === 403;
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="font-oswald text-4xl text-fg">{forbidden ? 'This page is private' : 'Couldn’t load this page'}</h1>
      {!forbidden && <p className="mt-3 text-muted">Something went wrong. Try again in a moment.</p>}
      <Link href="/" className="mt-6 inline-block text-link hover:underline">
        Back home
      </Link>
    </div>
  );
}
