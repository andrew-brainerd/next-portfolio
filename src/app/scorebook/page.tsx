import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from '@/constants/authentication';
import { BasketIcon } from '@/components/scorebook/ScorebookUI';
import { LOGIN_ROUTE, SCOREBOOK_ROUTE } from 'constants/routes';
import { SCOREBOOK_GAMES } from 'constants/scorebookGames';

export const metadata = {
  title: 'Scorebook'
};

export default async function ScorebookPage() {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(SCOREBOOK_ROUTE)}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-8">
        <h1 className="font-oswald text-4xl text-fg sm:text-5xl">Scorebook</h1>
        <p className="mt-1 text-muted">Keep score for the games you play together.</p>
      </header>

      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {SCOREBOOK_GAMES.map(game => {
          const body = (
            <>
              <span className="flex aspect-video items-center justify-center bg-accent-soft text-link">
                <BasketIcon className="h-16 w-16" />
              </span>
              <span className="block p-4">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-oswald text-2xl text-fg group-hover:text-link">{game.name}</span>
                  {!game.available && <span className="text-xs text-subtle">Coming soon</span>}
                </span>
                <span className="mt-1 block text-sm text-muted">{game.description}</span>
              </span>
            </>
          );

          return (
            <li key={game.id}>
              {game.available ? (
                <Link
                  href={game.route}
                  className="group block overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-fg/30"
                >
                  {body}
                </Link>
              ) : (
                <div className="overflow-hidden rounded-xl border border-dashed border-line opacity-60">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
