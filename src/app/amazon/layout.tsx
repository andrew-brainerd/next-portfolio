import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getAmazonHistory } from '@/api/amazon';
import { AmazonBrowser } from '@/components/amazon/AmazonBrowser';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { AMAZON_ROUTE, LOGIN_ROUTE } from '@/constants/routes';

export const dynamic = 'force-dynamic';

const LOGIN_REDIRECT = `${LOGIN_ROUTE}?from=${encodeURIComponent(AMAZON_ROUTE)}`;

interface AmazonLayoutProps {
  children: React.ReactNode;
}

// The browser lives here rather than in the pages so search and revealed items survive switching views
export default async function AmazonLayout({ children }: AmazonLayoutProps) {
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) redirect(LOGIN_REDIRECT);

  const result = await getAmazonHistory({ prices: false, sensitive: false });

  if (!result.ok) {
    if (result.status === 401) redirect(LOGIN_REDIRECT);
    const forbidden = result.status === 403;
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-oswald text-4xl text-fg">
          {forbidden ? 'This page is private' : 'Couldn’t load this page'}
        </h1>
        {!forbidden && <p className="mt-3 text-muted">Something went wrong. Try again in a moment.</p>}
        <Link href="/" className="mt-6 inline-block text-link hover:underline">
          Back home
        </Link>
      </div>
    );
  }

  return (
    <>
      <AmazonBrowser history={result.data} />
      {children}
    </>
  );
}
