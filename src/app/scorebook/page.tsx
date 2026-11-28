import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from '@/constants/authentication';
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
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2 text-fg">Scorebook</h1>
      <p className="text-muted mb-6">Keep score for the games you play together.</p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SCOREBOOK_GAMES.map(game => {
          const card = (
            <div className="rounded-lg border border-line bg-surface p-5 h-full transition hover:border-accent hover:bg-surface-raised">
              <div className="flex items-baseline justify-between mb-2">
                <h2 className="text-xl font-semibold text-fg">{game.name}</h2>
                {!game.available && (
                  <span className="text-xs uppercase tracking-wider text-muted">Soon</span>
                )}
              </div>
              <p className="text-sm text-muted">{game.description}</p>
            </div>
          );

          return (
            <li key={game.id}>
              {game.available ? <Link href={game.route}>{card}</Link> : card}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
