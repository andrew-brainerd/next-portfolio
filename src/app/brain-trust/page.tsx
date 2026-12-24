import Link from 'next/link';
import { cookies } from 'next/headers';

import { listBrainTrustGames } from '@/api/brainTrust';
import { buttonClass } from '@/components/Button';
import { HubGames } from '@/components/brain-trust/HubGames';
import { HubJoin } from '@/components/brain-trust/HubJoin';
import { Wordmark } from '@/components/brain-trust/Wordmark';
import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { BRAIN_TRUST_NEW_ROUTE, BRAIN_TRUST_PROFILE_ROUTE, BRAIN_TRUST_ROUTE, LOGIN_ROUTE } from '@/constants/routes';

export const metadata = {
  title: 'Brain Trust'
};

export default async function BrainTrustPage() {
  const cookieJar = await cookies();
  const signedIn = Boolean(cookieJar.get(TOKEN_COOKIE)?.value);
  const userId = cookieJar.get(USER_COOKIE)?.value;
  const games = signedIn ? await listBrainTrustGames() : undefined;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1>
          <Wordmark />
        </h1>
        <p className="text-muted">
          Party trivia written for the people in the room. Put the TV screen up, everyone joins on their phone, and the host
          does the rest.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-fg">Join a game</h2>
        <HubJoin />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-fg">Host</h2>
        {signedIn ? (
          <div className="flex flex-wrap gap-3">
            <Link href={BRAIN_TRUST_NEW_ROUTE} className={buttonClass('primary', 'lg')}>
              Host a game
            </Link>
            <Link href={BRAIN_TRUST_PROFILE_ROUTE} className={buttonClass('secondary', 'lg')}>
              Your interests
            </Link>
          </div>
        ) : (
          <p className="text-muted">
            <Link href={`${LOGIN_ROUTE}?from=${encodeURIComponent(BRAIN_TRUST_ROUTE)}`} className="text-link underline">
              Sign in
            </Link>{' '}
            to host games and save your interests. Anyone can join as a guest.
          </p>
        )}
      </section>

      {games && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-fg">Your games</h2>
          {games.ok ? <HubGames games={games.data.games} userId={userId} /> : <p className="text-danger">{games.message}</p>}
        </section>
      )}
    </div>
  );
}
