import Link from 'next/link';

import { listFrisbeeGolfRounds } from '@/api/scorebook';
import { buttonClass } from '@/components/Button';
import { RoundCard } from 'components/scorebook/RoundCard';
import { BasketIcon, SECTION_TITLE_CLASS } from '@/components/scorebook/ScorebookUI';
import { SCOREBOOK_FRISBEE_GOLF_NEW_ROUTE } from 'constants/routes';
import type { FrisbeeGolfRound } from '@/types/scorebook';

const RoundGrid = ({ title, rounds }: { title: string; rounds: FrisbeeGolfRound[] }) => (
  <section>
    <h2 className={SECTION_TITLE_CLASS}>{title}</h2>
    <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
      {rounds.map(round => (
        <li key={round.id}>
          <RoundCard round={round} />
        </li>
      ))}
    </ul>
  </section>
);

export const RoundsList = async () => {
  const rounds = await listFrisbeeGolfRounds();

  const active = rounds.filter(r => r.status !== 'completed');
  const completed = rounds.filter(r => r.status === 'completed');

  if (rounds.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-accent-soft text-link">
          <BasketIcon />
        </span>
        <h2 className="mt-4 font-oswald text-2xl text-fg">No rounds yet</h2>
        <p className="mx-auto mt-2 mb-6 max-w-sm text-muted">
          Start one and share the code, or join someone else’s with theirs.
        </p>
        <Link href={SCOREBOOK_FRISBEE_GOLF_NEW_ROUTE} className={buttonClass('primary')}>
          Start a round
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {active.length > 0 && <RoundGrid title="Now playing" rounds={active} />}
      {completed.length > 0 && <RoundGrid title="Finished" rounds={completed} />}
    </div>
  );
};
