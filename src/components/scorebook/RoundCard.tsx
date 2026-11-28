import Link from 'next/link';

import type { FrisbeeGolfRound } from '@/types/scorebook';
import { SCOREBOOK_FRISBEE_GOLF_ROUTE } from 'constants/routes';

interface RoundCardProps {
  round: FrisbeeGolfRound;
}

const STATUS_LABEL: Record<FrisbeeGolfRound['status'], string> = {
  setup: 'Setup',
  active: 'In progress',
  completed: 'Completed'
};

const STATUS_CLASS: Record<FrisbeeGolfRound['status'], string> = {
  setup: 'bg-warning/15 text-warning',
  active: 'bg-success/15 text-success',
  completed: 'bg-surface-raised text-muted'
};

export const RoundCard = ({ round }: RoundCardProps) => {
  return (
    <Link
      href={`${SCOREBOOK_FRISBEE_GOLF_ROUTE}/${round.id}`}
      className="block rounded-lg border border-line bg-surface p-5 transition hover:border-accent hover:bg-surface-raised"
    >
      <div className="flex items-baseline justify-between mb-2">
        <h2 className="text-xl font-semibold text-fg">{round.name}</h2>
        <span className={`text-xs uppercase tracking-wider px-2 py-1 rounded ${STATUS_CLASS[round.status]}`}>
          {STATUS_LABEL[round.status]}
        </span>
      </div>
      <p className="text-sm text-muted">
        {round.holes.length} holes · {round.players.length} player{round.players.length === 1 ? '' : 's'}
      </p>
      <p className="text-xs text-subtle mt-2">{new Date(round.createdAt).toLocaleDateString()}</p>
    </Link>
  );
};
