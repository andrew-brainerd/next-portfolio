import { loadSteamGames } from 'api/steamGames';
import { OnRotation } from 'components/steam/OnRotation';
import { SteamLibrary } from 'components/steam/SteamLibrary';
import { TopGames } from 'components/steam/TopGames';

interface SteamGamesListProps {
  steamId?: string;
  count?: number;
  shouldFetchTTB: boolean;
}

const TOP_COUNT = 5;

export const SteamGamesList = async ({ steamId, count, shouldFetchTTB }: SteamGamesListProps) => {
  const { pageHeading, games, fetchedAt: now } = await loadSteamGames({ steamId, count, shouldFetchTTB });
  const rotation = games
    .filter(game => game.recentMinutes > 0)
    .sort((a, b) => b.recentMinutes - a.recentMinutes)
    .slice(0, 6);

  return (
    <>
      <header className="mb-10">
        <h1 className="font-pacifico text-4xl sm:text-5xl">{pageHeading}</h1>
      </header>
      {games.length > 0 ? (
        <>
          <div className={rotation.length > 0 ? '2xl:grid 2xl:grid-cols-[3fr_2fr] 2xl:gap-x-10' : 'max-w-7xl'}>
            <TopGames games={games.slice(0, TOP_COUNT)} />
            {rotation.length > 0 && <OnRotation games={rotation} now={now} />}
          </div>
          <SteamLibrary games={games} now={now} />
        </>
      ) : (
        <p role="alert">Invalid Steam ID Provided</p>
      )}
    </>
  );
};
