import Link from 'next/link';

import { PlayerAvatar } from '@/components/scorebook/PlayerAvatar';
import { roundSummary } from '@/utils/frisbeeGolfLeaderboard';
import type { FrisbeeGolfRound } from '@/types/scorebook';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';

const MAX_AVATARS = 5;

interface RoundCardProps {
  round: FrisbeeGolfRound;
}

const StatusPill = ({ round }: RoundCardProps) => {
  if (round.status === 'active') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
        <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
        Live
      </span>
    );
  }
  if (round.status === 'setup') {
    return (
      <span className="shrink-0 rounded-full bg-surface-raised px-2 py-0.5 font-mono text-xs font-semibold tracking-widest text-fg">
        {round.joinCode || 'Setup'}
      </span>
    );
  }
  return (
    <span className="shrink-0 text-xs text-subtle">
      {new Date(round.completedAt ?? round.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })}
    </span>
  );
};

export const RoundCard = ({ round }: RoundCardProps) => {
  const extra = round.players.length - MAX_AVATARS;
  const holeIndex = round.holes.findIndex(hole => hole.number === round.currentHole);
  const currentIndex = holeIndex < 0 ? 0 : holeIndex;
  const summary =
    roundSummary(round) ?? (round.status === 'setup' ? 'Waiting to start' : 'No scores yet');

  return (
    <Link
      href={`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${round.id}`}
      className="group flex h-full flex-col rounded-xl border border-line bg-surface p-4 transition-colors hover:border-fg/30"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="min-w-0 truncate font-oswald text-lg text-fg group-hover:text-link">{round.name}</h3>
        <StatusPill round={round} />
      </div>
      <p className="mt-1 truncate text-sm text-muted">{summary}</p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <span className="flex items-center gap-1.5">
          {round.players.slice(0, MAX_AVATARS).map(player => (
            <PlayerAvatar
              key={player.id}
              userId={player.userId}
              displayName={player.displayName}
              photoURL={player.photoURL}
              color={player.color}
              size={28}
            />
          ))}
          {extra > 0 && <span className="text-xs text-subtle">+{extra}</span>}
          {round.players.length === 0 && <span className="text-xs text-subtle">No players yet</span>}
        </span>
        <span className="shrink-0 text-xs text-subtle">
          {round.status === 'active'
            ? `Hole ${currentIndex + 1} of ${round.holes.length}`
            : `${round.holes.length} holes`}
        </span>
      </div>
      {round.status === 'active' && (
        <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-surface-raised">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${((currentIndex + 1) / Math.max(1, round.holes.length)) * 100}%` }}
          />
        </div>
      )}
    </Link>
  );
};
