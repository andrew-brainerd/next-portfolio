import { OwnedGame, PlayerSummary } from 'types/steam';
import { MY_STEAM_ID, STEAM_API_KEY } from 'constants/steam';

const steamFetchOpts = { next: { revalidate: 3600 } };

const getSteamUrl = (path: string, steamId?: string, isMultipleUsers = false, hasExtraParams = false): string => {
  const route = `${path}${hasExtraParams ? '&' : '?'}key=${STEAM_API_KEY}&steamid${isMultipleUsers ? 's' : ''}=${
    steamId ?? MY_STEAM_ID
  }`;

  return `https://api.steampowered.com/${route}`;
};

export const getPlayerSummary = async (steamId?: string): Promise<Partial<PlayerSummary>> => {
  try {
    const response = await fetch(getSteamUrl(`ISteamUser/GetPlayerSummaries/v0002`, steamId, true), steamFetchOpts);

    if (!response.ok) {
      console.error(`Steam API error: ${response.status} ${response.statusText}`);
      return { personaname: 'Invalid User' };
    }

    const data = await response.json();

    if (!data?.response?.players) {
      console.error('Invalid Steam API response structure');
      return { personaname: 'Invalid User' };
    }

    const player = data.response.players[0] ?? { personaname: 'Invalid User' };

    return player;
  } catch (error) {
    console.error('Failed to fetch player summary:', error instanceof Error ? error.message : error);
    return { personaname: 'Invalid User' };
  }
};

// Free-to-play games only count as owned once played, and only with includePlayedFreeGames
export const getOwnedGames = async (
  steamId?: string,
  { includePlayedFreeGames = false }: { includePlayedFreeGames?: boolean } = {}
): Promise<OwnedGame[]> => {
  const freeGames = includePlayedFreeGames ? '&include_played_free_games=true' : '';
  try {
    const response = await fetch(
      getSteamUrl(`IPlayerService/GetOwnedGames/v0001?include_appinfo=true${freeGames}`, steamId, false, true),
      steamFetchOpts
    );

    if (!response.ok) {
      console.error(`Steam API error: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = await response.json();

    if (!data?.response?.games) {
      console.error('Invalid Steam API response structure');
      return [];
    }

    return data.response.games;
  } catch (error) {
    console.error('Failed to fetch owned games:', error instanceof Error ? error.message : error);
    return [];
  }
};

export const getRecentGames = async (steamId?: string): Promise<OwnedGame[]> => {
  try {
    const response = await fetch(
      getSteamUrl('IPlayerService/GetRecentlyPlayedGames/v0001', steamId, false, false),
      steamFetchOpts
    );

    if (!response.ok) {
      console.error(`Steam API error: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = await response.json();

    if (!data?.response?.games) {
      console.error('Invalid Steam API response structure');
      return [];
    }

    return data.response.games;
  } catch (error) {
    console.error('Failed to fetch recent games:', error instanceof Error ? error.message : error);
    return [];
  }
};

const STORE_ITEMS_CHUNK = 100;
const STORE_ASSET_BASE = 'https://shared.akamai.steamstatic.com/store_item_assets/';

interface StoreItemAssets {
  asset_url_format?: string;
  library_capsule?: string;
  library_capsule_2x?: string;
  header?: string;
}

interface StoreItem {
  appid?: number;
  assets?: StoreItemAssets;
}

export interface StoreArt {
  cover?: string;
  header?: string;
}

const storeAssetUrl = (assets: StoreItemAssets, file?: string) =>
  assets.asset_url_format && file ? STORE_ASSET_BASE + assets.asset_url_format.replace('${FILENAME}', file) : undefined;

/**
 * Store art URLs by appid. Newer games only serve art at hashed paths, so the fixed CDN URLs 404 for them.
 * Keyless; failures just leave games on the fixed URLs.
 */
export const getStoreArt = async (appIds: number[]): Promise<Map<number, StoreArt>> => {
  const art = new Map<number, StoreArt>();
  const chunks = Array.from({ length: Math.ceil(appIds.length / STORE_ITEMS_CHUNK) }, (_, i) =>
    appIds.slice(i * STORE_ITEMS_CHUNK, (i + 1) * STORE_ITEMS_CHUNK)
  );

  await Promise.all(
    chunks.map(async chunk => {
      const input = {
        ids: chunk.map(appid => ({ appid })),
        context: { language: 'english', country_code: 'US' },
        data_request: { include_assets: true }
      };
      try {
        const response = await fetch(
          `https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(input))}`,
          { next: { revalidate: 86400 } }
        );
        if (!response.ok) return;
        const data = (await response.json()) as { response?: { store_items?: StoreItem[] } };
        for (const item of data.response?.store_items ?? []) {
          if (!item.appid || !item.assets) continue;
          art.set(item.appid, {
            cover: storeAssetUrl(item.assets, item.assets.library_capsule_2x ?? item.assets.library_capsule),
            header: storeAssetUrl(item.assets, item.assets.header)
          });
        }
      } catch (error) {
        console.error('Steam store art lookup failed', error);
      }
    })
  );

  return art;
};
