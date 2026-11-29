import { COMPLETED_GAMES, MINIMUM_PLAYTIME } from 'constants/steam';
import { getOwnedGames, getPlayerSummary, getRecentGames, getStoreArt } from 'api/steam';
import { HowLongToBeatService } from 'howlongtobeat';
import type { ProcessedSteamGame, SteamGamesData } from 'types/steam';
import { summarizeLibrary } from 'utils/steamLibrary';

interface LoadSteamGamesOptions {
  steamId?: string;
  count?: number;
  shouldFetchTTB: boolean;
}

const HIDDEN_GAMES = [1454400];
const MAX_TTB_REQUESTS = 20;

/**
 * Shared data loader for the Steam library: fetches, filters, sorts, and (optionally) enriches
 * games with time-to-beat. Used by both the classic and Win95 presentations so they stay in sync.
 */
export const loadSteamGames = async ({
  steamId,
  count,
  shouldFetchTTB
}: LoadSteamGamesOptions): Promise<SteamGamesData> => {
  const [{ personaname }, steamGames, recentGames] = await Promise.all([
    getPlayerSummary(steamId),
    getOwnedGames(steamId),
    getRecentGames(steamId)
  ]);

  const userHeading = `${!steamId ? 'My ' : ''} Games${!steamId ? '' : ` for ${personaname}`}`;
  const pageHeading = personaname === 'Invalid User' ? personaname : userHeading;

  const visibleGames = steamGames.filter(game => !HIDDEN_GAMES.includes(game.appid));
  const sortedGames = visibleGames
    .filter(game => (game?.playtime_forever || 0) / 60 > MINIMUM_PLAYTIME)
    .sort((a, b) => (b?.playtime_forever || 0) - (a?.playtime_forever || 0));

  const limitedGames = sortedGames.slice(0, count || sortedGames.length);

  const hltbService = shouldFetchTTB ? new HowLongToBeatService() : null;
  const gamesToFetchTTB = shouldFetchTTB ? limitedGames.slice(0, MAX_TTB_REQUESTS) : [];

  const storeArtPromise = getStoreArt(limitedGames.map(game => game.appid));

  const gamesWithTTB =
    shouldFetchTTB && hltbService
      ? await Promise.all(
          gamesToFetchTTB.map(async game => {
            try {
              const [timeToBeat] = await hltbService.search(game.name);
              return { ...game, hoursToBeat: timeToBeat?.gameplayMain };
            } catch (e) {
              return game;
            }
          })
        )
      : [];

  const ttbMap = new Map(gamesWithTTB.map(g => [g.appid, g.hoursToBeat]));
  const storeArt = await storeArtPromise;

  const games: ProcessedSteamGame[] = limitedGames.map(game => {
    const recentGame = recentGames.find(rg => game.appid === rg.appid);
    const isRecent = (recentGame?.playtime_2weeks || 0) / 60 > MINIMUM_PLAYTIME;
    const isCompleted = !!COMPLETED_GAMES.find(completedGame => game.appid === Number(completedGame));
    const hoursToBeat = ttbMap.get(game.appid);

    const recentMinutes = recentGame?.playtime_2weeks || 0;

    const art = storeArt.get(game.appid);

    return {
      ...game,
      isRecent,
      isCompleted,
      recentMinutes,
      ...(hoursToBeat && { hoursToBeat }),
      ...(art?.cover && { coverUrl: art.cover }),
      ...(art?.header && { headerUrl: art.header })
    };
  });

  const summary = summarizeLibrary(visibleGames, recentGames, COMPLETED_GAMES.map(Number));

  return { pageHeading, games, summary, fetchedAt: Date.now() };
};
