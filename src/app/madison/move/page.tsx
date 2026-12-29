import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getMoveBoard } from '@/api/move';
import { MadisonBackLink } from '@/components/madison/MadisonBackLink';
import { MoveBoard } from '@/components/us/move/MoveBoard';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { LOGIN_ROUTE, MOVE_ROUTE } from '@/constants/routes';

export const metadata: Metadata = {
  title: 'The Move',
  robots: { index: false, follow: false }
};

export const dynamic = 'force-dynamic';

export default async function MovePage() {
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(MOVE_ROUTE)}`);
  }

  const result = await getMoveBoard();

  if (!result.ok) {
    if (result.status === 401) redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(MOVE_ROUTE)}`);
    const forbidden = result.status === 403;
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-oswald text-4xl text-fg">
          {forbidden ? 'This page is private' : 'Couldn’t load the move'}
        </h1>
        <p className="mt-3 text-muted">
          {forbidden ? 'It’s just for the two of us.' : 'Something went wrong. Try again in a moment.'}
        </p>
        <Link href="/" className="mt-6 inline-block text-link hover:underline">
          Back home
        </Link>
      </div>
    );
  }

  return (
    <div className="page-shell py-6 sm:py-8">
      <div className="mb-4">
        <MadisonBackLink />
      </div>
      <MoveBoard initialBoard={result.data} serverToday={new Date().toISOString().slice(0, 10)} />
    </div>
  );
}
