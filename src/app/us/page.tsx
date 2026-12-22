import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { UsSlideshow } from '@/components/us/UsSlideshow';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { LOGIN_ROUTE, US_ROUTE } from '@/constants/routes';

export default async function UsPage() {
  if (!(await cookies()).get(TOKEN_COOKIE)?.value) redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(US_ROUTE)}`);

  if (!(await isWeddingAdmin())) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-oswald text-4xl text-fg">This page is private</h1>
        <p className="mt-3 text-muted">It’s just for the two of us.</p>
        <Link href="/" className="mt-6 inline-block text-link hover:underline">
          Back home
        </Link>
      </div>
    );
  }

  return <UsSlideshow />;
}
