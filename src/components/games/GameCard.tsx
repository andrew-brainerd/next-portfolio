import Link from 'next/link';

import type { BrowserGame } from '@/types/games';

interface GameCardProps {
  game: BrowserGame;
}

export const GameCard = ({ game: { name, tagline, summary, route, players, Icon, requiresLogin } }: GameCardProps) => (
  <Link
    href={route}
    className="group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface/80 p-6 shadow-sm transition-colors hover:border-accent/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
  >
    <span className="flex items-center gap-4">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface-raised transition-colors group-hover:bg-accent-soft">
        <Icon className="h-9 w-9 fill-fg" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-xl font-bold text-fg">{name}</span>
        <span className="block text-sm text-link">{tagline}</span>
      </span>
    </span>
    <span className="text-muted">{summary}</span>
    <span className="mt-auto text-sm text-subtle">
      {players}
      {requiresLogin && ' · sign-in needed'}
    </span>
  </Link>
);
