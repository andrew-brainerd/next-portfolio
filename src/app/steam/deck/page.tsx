import Link from 'next/link';
import type { Metadata } from 'next';
import { getOwnedGames, getStoreArt } from 'api/steam';
import { getDeck60List } from 'api/steamDeck';
import { DeckGrid, type DeckGridGame } from 'components/steam/DeckGrid';
import { STEAM_ROUTE } from 'constants/routes';
import { sortGamesByName } from 'utils/steam';

const title = 'Steam Deck 60fps Games';
const description = 'Games that hold a stable 60fps on the Steam Deck LCD';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
  twitter: { title, description }
};

const SteamDeck = async () => {
  const { criteria, games } = await getDeck60List();
  const [owned, storeArt] = await Promise.all([
    getOwnedGames(undefined, { includePlayedFreeGames: true }),
    getStoreArt(games.map(game => game.appId))
  ]);
  const ownedIds = new Set(owned.map(game => game.appid));

  const gridGames: DeckGridGame[] = sortGamesByName(games).map(({ appId, name }) => {
    const art = storeArt.get(appId);
    return { appId, name, owned: ownedIds.has(appId), coverUrl: art?.cover, headerUrl: art?.header };
  });

  return (
    <main className="font-roboto mx-auto max-w-[1400px] p-4 sm:p-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-pacifico text-4xl sm:text-5xl">Steam Deck 60fps</h1>
          <p className="mt-3 text-muted">{criteria || description}</p>
        </div>
        <Link href={STEAM_ROUTE} className="font-oswald text-lg text-muted hover:text-fg">
          My Steam games →
        </Link>
      </header>
      {gridGames.length > 0 ? (
        <DeckGrid games={gridGames} />
      ) : (
        <p role="alert" className="text-muted">
          Couldn&apos;t load the Steam Deck list right now.
        </p>
      )}
    </main>
  );
};

export default SteamDeck;
