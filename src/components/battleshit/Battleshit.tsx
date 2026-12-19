'use client';

/* eslint-disable @next/next/no-img-element -- pixel art must not be resampled by the image optimizer */
import Link from 'next/link';
import { useEffect } from 'react';

import { BattleshitBoard } from '@/components/battleshit/BattleshitBoard';
import { BattleshitFleet } from '@/components/battleshit/BattleshitFleet';
import { Button } from '@/components/Button';
import { BATTLESHIT_ART, LOW_PLUNGERS, START_PLUNGERS } from '@/constants/battleshit';
import { GAMES_ROUTE } from '@/constants/routes';
import { useBattleshitGame } from '@/hooks/useBattleshitGame';
import { statusText } from '@/utils/battleshit';

export const Battleshit = () => {
  const { game, stats, muted, start, fireAt, toggleMuted } = useBattleshitGame();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'm' && !event.metaKey && !event.ctrlKey && !event.altKey) toggleMuted();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleMuted]);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <Link href={GAMES_ROUTE} className="text-sm text-muted hover:text-fg">
            ← Games
          </Link>
          <h1 className="text-3xl font-bold text-fg">Battleshit</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={toggleMuted} aria-pressed={muted}>
          {muted ? 'Sound off' : 'Sound on'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,32rem)_1fr]">
        <div>
          <div className="mb-3 flex h-12 items-center justify-between gap-3">
            <p role="status" className="text-sm text-fg sm:text-base">
              {statusText(game)}
            </p>
            <p className="shrink-0 text-right text-sm text-muted">
              Plungers
              <span
                className={`block text-xl font-bold tabular-nums ${game.plungers <= LOW_PLUNGERS ? 'text-danger' : 'text-fg'}`}
              >
                {game.plungers}
              </span>
            </p>
          </div>

          <div className="relative">
            <BattleshitBoard game={game} onFire={fireAt} />
            {game.phase === 'title' && (
              <div
                className="absolute inset-0 flex items-end justify-center bg-cover bg-center p-2 sm:p-4"
                style={
                  BATTLESHIT_ART
                    ? { backgroundImage: `url(${BATTLESHIT_ART.title})`, imageRendering: 'pixelated' }
                    : undefined
                }
              >
                <div className="max-w-sm border border-line bg-surface px-4 py-3 text-center sm:p-5 shadow-xl">
                  <p className="mb-3 text-sm text-fg">
                    Find and flush all five ships. A miss costs a plunger, a hit is free, and you only have{' '}
                    {START_PLUNGERS}.
                  </p>
                  <Button onClick={start}>
                    Start plunging
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex min-h-12 items-center gap-4">
            {BATTLESHIT_ART && (
              <img
                src={BATTLESHIT_ART.captain}
                alt="The captain, a smiling poop in a navy hat"
                width={96}
                height={96}
                className="[image-rendering:pixelated]"
              />
            )}
            {game.phase !== 'title' && (
              <Button variant={game.phase === 'playing' ? 'secondary' : 'primary'} onClick={start}>
                {game.phase === 'playing' ? 'Restart' : 'Play again'}
              </Button>
            )}
          </div>
          <BattleshitFleet game={game} />
          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4 text-sm">
            {[
              ['Played', stats.played],
              ['Won', stats.won],
              ['Best', stats.best ?? '–']
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="text-xl font-bold tabular-nums text-fg">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </main>
  );
};
