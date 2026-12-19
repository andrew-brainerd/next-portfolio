import type { Metadata } from 'next';

import { GameCard } from '@/components/games/GameCard';
import { BROWSER_GAMES } from '@/constants/games';
import { GAMES_ROUTE } from '@/constants/routes';

const DESCRIPTION = 'Small games by Andrew Brainerd that run right in the browser.';

export const metadata: Metadata = {
  title: 'Games',
  description: DESCRIPTION,
  alternates: { canonical: GAMES_ROUTE },
  openGraph: {
    title: 'Games | Andrew Brainerd',
    description: DESCRIPTION,
    url: `https://brainerd.dev${GAMES_ROUTE}`
  }
};

export default function GamesPage() {
  return (
    <main className="container mx-auto max-w-5xl px-6 py-10 sm:py-14">
      <h1 className="font-roboto text-3xl font-bold tracking-tight text-fg sm:text-4xl">Games</h1>
      <p className="mt-3 mb-8 text-muted">Small games that run right in your browser. Nothing to install.</p>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {BROWSER_GAMES.map(game => (
          <li key={game.id}>
            <GameCard game={game} />
          </li>
        ))}
      </ul>
    </main>
  );
}
