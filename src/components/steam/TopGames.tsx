import { GameCover } from '@/components/steam/GameCover';
import type { ProcessedSteamGame } from '@/types/steam';
import { displayGameName, formatPlaytime } from '@/utils/steamLibrary';

interface TopGamesProps {
  games: ProcessedSteamGame[];
}

export const TopGames = ({ games }: TopGamesProps) => (
  <section aria-labelledby="top-games" className="mb-12">
    <h2 id="top-games" className="mb-4 font-oswald text-2xl text-fg">
      Top {games.length}
    </h2>
    <ol className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
      {games.map((game, index) => (
        <li key={game.appid} className={index === 4 ? 'hidden lg:block' : index === 3 ? 'hidden sm:block' : ''}>
          <a href={`https://store.steampowered.com/app/${game.appid}`} target="_blank" rel="noreferrer" className="block">
            <GameCover
              appId={game.appid}
              name={displayGameName(game.name)}
              storeCover={game.coverUrl}
              storeHeader={game.headerUrl}
              rank={index + 1}
              caption={{ title: displayGameName(game.name), meta: formatPlaytime(game.playtime_forever) }}
              completed={game.isCompleted}
              tilt
            />
          </a>
        </li>
      ))}
    </ol>
  </section>
);
