import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { getFrisbeeGolfRound } from '@/api/scorebook';
import { LOGIN_ROUTE, SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';
import { RoundActive } from '@/components/scorebook/RoundActive';
import { RoundPlayerActive } from '@/components/scorebook/RoundPlayerActive';
import { RoundCompleted } from '@/components/scorebook/RoundCompleted';
import { RoundSetup } from '@/components/scorebook/RoundSetup';
import { RoundWaiting } from '@/components/scorebook/RoundWaiting';
import type { FrisbeeGolfRoundStatus } from '@/types/scorebook';

export const metadata = {
  title: 'Frisbee Golf round'
};

const STATUS_LABEL: Record<FrisbeeGolfRoundStatus, string> = {
  setup: 'Setting up',
  active: 'In progress',
  completed: 'Finished'
};

interface RoundDetailPageProps {
  params: Promise<{ roundId: string }>;
}

export default async function FrisbeeGolfRoundPage({ params }: RoundDetailPageProps) {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const userId = cookieJar.get(USER_COOKIE)?.value;
  const { roundId } = await params;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${roundId}`)}`);
  }

  const round = await getFrisbeeGolfRound(roundId);

  if (!round) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <p className="text-fg">Round not found.</p>
        <Link href={SCOREBOOK_FRISBEE_GOLF_ROUTE} className="text-link underline hover:opacity-80">
          Back to rounds
        </Link>
      </div>
    );
  }

  const isOwner = userId === round.ownerUserId;
  const gamemasterUserId = round.gamemasterUserId ?? round.ownerUserId;
  const canControl = isOwner || userId === gamemasterUserId;
  const isSetup = round.status === 'setup';

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-4">
        <Link href={SCOREBOOK_FRISBEE_GOLF_ROUTE} className="text-sm text-muted hover:text-fg">
          ← Back to rounds
        </Link>
      </div>
      <h1 className="mb-1 font-oswald text-3xl text-fg sm:text-4xl">{round.name}</h1>
      <p className="text-muted mb-6">
        {STATUS_LABEL[round.status]} · {round.holes.length} holes · {round.players.length}{' '}
        {round.players.length === 1 ? 'player' : 'players'}
      </p>

      {isSetup && isOwner ? (
        <RoundSetup initialRound={round} />
      ) : round.status === 'active' ? (
        canControl ? (
          <RoundActive initialRound={round} isOwner={isOwner} currentUserId={userId ?? ''} />
        ) : (
          <RoundPlayerActive initialRound={round} currentUserId={userId ?? ''} />
        )
      ) : round.status === 'completed' ? (
        <RoundCompleted round={round} canControl={canControl} />
      ) : (
        <RoundWaiting initialRound={round} />
      )}
    </div>
  );
}
