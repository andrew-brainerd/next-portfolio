import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from '@/constants/authentication';
import { listBuzzedGames } from '@/api/buzzed';
import { BUZZED_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { GamesList } from '@/components/buzzed/GamesList';

export const metadata = {
  title: 'Buzzed'
};

export default async function BuzzedPage() {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(BUZZED_ROUTE)}`);
  }

  const games = await listBuzzedGames();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <GamesList games={games} />
    </div>
  );
}
