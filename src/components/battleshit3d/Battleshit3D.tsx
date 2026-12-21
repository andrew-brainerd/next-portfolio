'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { BattleshitFleet } from '@/components/battleshit/BattleshitFleet';
import { BattleshitVolume } from '@/components/battleshit/BattleshitVolume';
import { Battleshit3DCells } from '@/components/battleshit3d/Battleshit3DCells';
import { Button } from '@/components/Button';
import { LOW_PLUNGERS, START_PLUNGERS } from '@/constants/battleshit';
import { BATTLESHIT_3D_STATS_KEY } from '@/constants/battleshit3d';
import { BATTLESHIT_ROUTE, GAMES_ROUTE } from '@/constants/routes';
import { useBattleshitGame } from '@/hooks/useBattleshitGame';
import { useWebgl2 } from '@/hooks/useWebgl2';
import { statusText } from '@/utils/battleshit';

// three.js loads only on this page, and only in the browser (spec R-1).
const BattleshitScene = dynamic(
  () => import('@/components/battleshit3d/BattleshitScene').then(module => module.BattleshitScene),
  { ssr: false, loading: () => <p className="p-4 text-sm text-muted">Filling the bowl…</p> }
);

export const Battleshit3D = () => {
  const { game, stats, muted, volumes, start, fireAt, toggleMuted, setVolume } = useBattleshitGame(BATTLESHIT_3D_STATS_KEY);
  const webgl = useWebgl2();
  const [hoverCell, setHoverCell] = useState<number | null>(null);
  const [focusCell, setFocusCell] = useState<number | null>(null);
  const highlight = game.phase === 'playing' ? (focusCell ?? hoverCell) : null;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'm' && !event.metaKey && !event.ctrlKey && !event.altKey) toggleMuted();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleMuted]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <Link href={GAMES_ROUTE} className="text-sm text-muted hover:text-fg">
            ← Games
          </Link>
          <h1 className="text-3xl font-bold text-fg">Battleshit 3D</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={toggleMuted} aria-pressed={muted}>
          {muted ? 'Sound off' : 'Sound on'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,40rem)_1fr]">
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

          <div className="relative aspect-square w-full touch-manipulation select-none overflow-hidden border-4 border-line has-focus-visible:ring-2 has-focus-visible:ring-focus">
            {webgl ? (
              <>
                <div className={`absolute inset-0 ${game.phase === 'playing' ? 'cursor-crosshair' : ''}`}>
                  <BattleshitScene game={game} highlight={highlight} onHover={setHoverCell} onFire={fireAt} />
                </div>
                <Battleshit3DCells game={game} onFire={fireAt} onFocusCell={setFocusCell} />
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-fg">This browser can&apos;t draw the 3D bowl.</p>
                <Link href={BATTLESHIT_ROUTE} className="text-link underline">
                  Play the 2D Battleshit instead
                </Link>
              </div>
            )}
            {webgl && game.phase === 'title' && (
              <div className="absolute inset-0 flex items-end justify-center bg-black/30 p-2 sm:p-4">
                <div className="max-w-sm border border-line bg-surface px-4 py-3 text-center shadow-xl sm:p-5">
                  <p className="mb-3 text-sm text-fg">
                    Find and flush all five ships. A miss costs a plunger, a hit is free, and you only have{' '}
                    {START_PLUNGERS}.
                  </p>
                  <Button onClick={start}>Start plunging</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {game.phase !== 'title' && (
            <div>
              <Button variant={game.phase === 'playing' ? 'secondary' : 'primary'} onClick={start}>
                {game.phase === 'playing' ? 'Restart' : 'Play again'}
              </Button>
            </div>
          )}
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
          <BattleshitVolume volumes={volumes} onChange={setVolume} />
        </div>
      </div>
    </main>
  );
};
