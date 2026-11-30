import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { KALSHME_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { PortfolioNav } from '@/components/kalshi/PortfolioNav';

export default async function KalshmeLayout({ children }: { children: React.ReactNode }) {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const userId = cookieJar.get(USER_COOKIE)?.value;

  if (!token || !userId) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(KALSHME_ROUTE)}`);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Kalshme</h1>
          <p className="mt-1 text-muted">Your Kalshi positions, results and orders.</p>
        </div>
        <Link href="/kalshme/lol" className="text-sm text-link hover:underline">
          LoL esports markets →
        </Link>
      </header>

      <PortfolioNav />

      {children}
    </div>
  );
}
