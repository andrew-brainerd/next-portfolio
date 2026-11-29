import { loadSteamGames } from 'api/steamGames';
import { OnRotation } from 'components/steam/OnRotation';
import { SteamLibrary } from 'components/steam/SteamLibrary';
import { SteamStats } from 'components/steam/SteamStats';
import { TopGames } from 'components/steam/TopGames';
import { displayGameName } from 'utils/steamLibrary';

interface SteamGamesListProps {
  steamId?: string;
  count?: number;
  shouldFetchTTB: boolean;
}

const TOP_COUNT = 5;

export const SteamGamesList = async ({ steamId, count, shouldFetchTTB }: SteamGamesListProps) => {
  const { pageHeading, games, summary, fetchedAt: now } = await loadSteamGames({ steamId, count, shouldFetchTTB });
  const rotation = games
    .filter(game => game.recentMinutes > 0)
    .sort((a, b) => b.recentMinutes - a.recentMinutes)
    .slice(0, 6);

  return (
    <>
      <header className="mb-6">
        <h1 className="font-pacifico text-4xl sm:text-5xl">{pageHeading}</h1>
      </header>
      {games.length > 0 ? (
        <>
          <SteamStats summary={summary} topGameName={games[0] && displayGameName(games[0].name)} />
          <TopGames games={games.slice(0, TOP_COUNT)} />
          {rotation.length > 0 && <OnRotation games={rotation} now={now} />}
          <SteamLibrary games={games} now={now} />
        </>
      ) : (
        <p role="alert">Invalid Steam ID Provided</p>
      )}
    </>
  );
};
