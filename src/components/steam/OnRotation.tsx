import { GameCover } from '@/components/steam/GameCover';
import type { ProcessedSteamGame } from '@/types/steam';
import { displayGameName, formatLastPlayed, formatPlaytime } from '@/utils/steamLibrary';

interface OnRotationProps {
  games: ProcessedSteamGame[];
  now: number;
}

// Played in the last two weeks, most time first
export const OnRotation = ({ games, now }: OnRotationProps) => (
  <section aria-labelledby="on-rotation" className="mb-12">
    <h2 id="on-rotation" className="mb-4 font-oswald text-2xl text-fg">
      On rotation
    </h2>
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {games.map(game => {
        const lastPlayed = formatLastPlayed(game.rtime_last_played, now);
        return (
          <li key={game.appid}>
            <a
              href={`https://store.steampowered.com/app/${game.appid}`}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-2 transition-colors hover:border-link"
            >
              <GameCover appId={game.appid} name={displayGameName(game.name)} variant="header"
                storeHeader={game.headerUrl}
                className="w-32 shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate font-oswald text-lg text-fg group-hover:text-link">{displayGameName(game.name)}</p>
                <p className="text-sm text-muted">{formatPlaytime(game.recentMinutes)} this fortnight</p>
                {lastPlayed && <p className="text-xs text-subtle">Last played {/^(Today|Yesterday)$/.test(lastPlayed) ? lastPlayed.toLowerCase() : lastPlayed}</p>}
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  </section>
);
