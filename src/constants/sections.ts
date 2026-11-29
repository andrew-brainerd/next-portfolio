import { AddonsIcon } from '@/components/icons/AddonsIcon';
import { AppsIcon } from '@/components/icons/AppsIcon';
import { CondensateIcon } from '@/components/icons/CondensateIcon';
import { KeikenIcon } from '@/components/icons/KeikenIcon';
import { MemoOpenBook as MangaIcon } from '@/components/icons/MangaIcon';
import { PeapodIcon } from '@/components/icons/PeapodIcon';
import { RollWithMeIcon } from '@/components/icons/RollWithMeIcon';
import { ScorebookIcon } from '@/components/icons/ScorebookIcon';
import { SteamIcon } from '@/components/icons/SteamIcon';
import {
  ADDONS_ROUTE,
  APPS_ROUTE,
  BOARD_ROUTE,
  BUZZED_ROUTE,
  GAME_NIGHTS_ROUTE,
  KALSHME_ROUTE,
  KEIKEN_ROUTE,
  MANGA_ROUTE,
  OISHII_ROUTE,
  PEAPOD_ROUTE,
  ROLL_WITH_ME_ROUTE,
  RSVP_ROUTE,
  SCOREBOOK_ROUTE,
  STEAM_ROUTE,
  US_ROUTE,
  WATCH_ROUTE,
  WEDDING_ROUTE,
  ZILLOW_ROUTE
} from '@/constants/routes';
import type { NavLink, SectionGroup, SectionLink } from '@/types/navigation';

// Sections menu in the top bar (spec docs/specs/navigation.md DEC-01). Logged-out visitors only see sections with
// requiresLogin: false.
export const SECTION_GROUPS: SectionGroup[] = [
  { id: 'play', label: 'Play' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'downloads', label: 'Downloads' },
  { id: 'personal', label: 'Personal' }
];

export const SECTIONS: SectionLink[] = [
  { href: STEAM_ROUTE, label: 'Steam', group: 'play', Icon: SteamIcon, requiresLogin: false },
  { href: PEAPOD_ROUTE, label: 'Peapod', group: 'play', Icon: PeapodIcon, requiresLogin: false },
  { href: ROLL_WITH_ME_ROUTE, label: 'Roll With Me', group: 'play', Icon: RollWithMeIcon, requiresLogin: false },
  { href: SCOREBOOK_ROUTE, label: 'Scorebook', group: 'play', Icon: ScorebookIcon, requiresLogin: true },
  { href: BUZZED_ROUTE, label: 'Buzzed', group: 'play', requiresLogin: true },
  { href: GAME_NIGHTS_ROUTE, label: 'Game nights', group: 'play', Icon: CondensateIcon, requiresLogin: true },
  { href: BOARD_ROUTE, label: 'Board', group: 'everyday', requiresLogin: true },
  { href: OISHII_ROUTE, label: 'Oishii', group: 'everyday', requiresLogin: true },
  { href: WATCH_ROUTE, label: 'Watch', group: 'everyday', requiresLogin: true },
  { href: KEIKEN_ROUTE, label: 'Keiken', group: 'everyday', Icon: KeikenIcon, requiresLogin: true },
  { href: MANGA_ROUTE, label: 'Manga', group: 'everyday', Icon: MangaIcon, requiresLogin: true },
  { href: ZILLOW_ROUTE, label: 'Zillow', group: 'everyday', requiresLogin: true },
  { href: KALSHME_ROUTE, label: 'Kalshme', group: 'everyday', requiresLogin: true },
  { href: APPS_ROUTE, label: 'Apps', group: 'downloads', Icon: AppsIcon, requiresLogin: false },
  { href: ADDONS_ROUTE, label: 'Add-ons', group: 'downloads', Icon: AddonsIcon, requiresLogin: false },
  { href: US_ROUTE, label: 'Us', group: 'personal', requiresLogin: true },
  { href: WEDDING_ROUTE, label: 'Wedding', group: 'personal', requiresLogin: true },
  { href: RSVP_ROUTE, label: 'RSVP', group: 'personal', requiresLogin: true }
];

// Steam-only accounts are Condensate-only (condensate spec FR-48)
export const STEAM_ONLY_NAV_LINKS: NavLink[] = [
  { href: GAME_NIGHTS_ROUTE, label: 'Game nights', Icon: CondensateIcon }
];
