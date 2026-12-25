import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getBuzzedGame } from '@/api/buzzed';
import { BuzzedTv } from '@/components/buzzed/BuzzedTv';
import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { BUZZED_ROUTE, LOGIN_ROUTE, buzzedGameRoute, buzzedResultsRoute, buzzedTvRoute } from '@/constants/routes';

export const metadata = {
  title: 'Buzzed on TV'
};

interface BuzzedTvPageProps {
  params: Promise<{ gameId: string }>;
}

export default async function BuzzedTvPage({ params }: BuzzedTvPageProps) {
  const { gameId } = await params;
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(buzzedTvRoute(gameId))}`);
  }

  const game = await getBuzzedGame(gameId);
  if (!game) redirect(BUZZED_ROUTE);
  if (game.status === 'completed') redirect(buzzedResultsRoute(gameId));
  if (game.ownerUserId !== cookieJar.get(USER_COOKIE)?.value || game.target !== 'host') {
    redirect(buzzedGameRoute(gameId));
  }

  return <BuzzedTv initialGame={game} />;
}
