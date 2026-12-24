import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { lookupBuzzedGameByCode } from '@/api/buzzed';
import { BUZZED_ROUTE } from '@/constants/routes';
import { GuestStart } from '@/components/buzzed/GuestStart';
import { JoinGame } from '@/components/buzzed/JoinGame';

export const metadata = {
  title: 'Join a Buzzed game'
};

interface JoinBuzzedGamePageProps {
  params: Promise<{ code: string }>;
}

export default async function JoinBuzzedGamePage({ params }: JoinBuzzedGamePageProps) {
  const { code } = await params;
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const userId = cookieJar.get(USER_COOKIE)?.value;

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6 sm:py-6">
        <GuestStart code={code.toUpperCase()} />
      </div>
    );
  }

  const game = await lookupBuzzedGameByCode(code);

  if (!game) {
    return (
      <div className="mx-auto w-full max-w-5xl p-6 text-center">
        <p className="mb-2 text-fg">That game code doesn’t exist.</p>
        <Link href={BUZZED_ROUTE} className="text-link underline hover:opacity-80">
          Back to games
        </Link>
      </div>
    );
  }

  if (game.status === 'completed') {
    redirect(`${BUZZED_ROUTE}/${game.id}`);
  }

  if (userId && game.participantUserIds.includes(userId)) {
    redirect(`${BUZZED_ROUTE}/${game.id}`);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6 sm:py-6">
      <JoinGame game={game} />
    </div>
  );
}
