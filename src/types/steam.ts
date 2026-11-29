export interface PlayerSummary {
  steamid: string;
  communityvisibilitystate: number;
  profilestate: number;
  personaname: string;
  profileurl: string;
  avatar: string;
  avatarmedium: string;
  avatarfull: string;
  avatarhash: string;
  lastlogoff: number;
  personastate: number;
  realname: string;
  primaryclanid: string;
  timecreated: number;
  personastateflags: number;
  loccountrycode: string;
  locstatecode: string;
  loccityid: number;
}

export interface OwnedGame {
  appid: number;
  playtime_2weeks: number;
  playtime_forever: number;
  playtime_windows_forever: number;
  playtime_mac_forever: number;
  playtime_linux_forever: number;
  rtime_last_played: number;
  img_icon_url: string;
  img_logo_url: string;
  name: string;
  hoursToBeat: number;
}

export interface ProcessedSteamGame extends OwnedGame {
  isRecent: boolean;
  isCompleted: boolean;
  recentMinutes: number;
  // Hashed store art; newer games have no art at the fixed CDN paths
  coverUrl?: string;
  headerUrl?: string;
}

export interface SteamLibrarySummary {
  totalMinutes: number;
  gameCount: number;
  recentMinutes: number;
  completedCount: number;
}

export interface SteamGamesData {
  pageHeading: string;
  games: ProcessedSteamGame[];
  summary: SteamLibrarySummary;
  // ms timestamp the data was loaded, the "now" for relative last-played text
  fetchedAt: number;
}

export type SteamLibrarySort = 'playtime' | 'recent' | 'name';

export type SteamLibraryView = 'grid' | 'list';

export interface SteamLibraryPrefs {
  sort?: SteamLibrarySort;
  view?: SteamLibraryView;
}

export interface Deck60Game {
  appId: number;
  name: string;
  note?: string;
}

export interface Deck60List {
  criteria: string;
  games: Deck60Game[];
}
