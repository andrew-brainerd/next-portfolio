import { BattleshitIcon } from '@/components/icons/BattleshitIcon';
import { PlowedIcon } from '@/components/icons/PlowedIcon';
import { RollWithMeIcon } from '@/components/icons/RollWithMeIcon';
import { BATTLESHIT_ROUTE, PLOWED_ROUTE, ROLL_WITH_ME_ROUTE } from '@/constants/routes';
import type { BrowserGame } from '@/types/games';

/** Every game on /games, in display order. */
export const BROWSER_GAMES: BrowserGame[] = [
  {
    id: 'battleshit',
    name: 'Battleshit',
    tagline: 'Flush the fleet',
    summary: 'Five ships are hiding in the bowl. Find and sink them all before you run out of plungers.',
    route: BATTLESHIT_ROUTE,
    players: 'Solo',
    Icon: BattleshitIcon,
    requiresLogin: false
  },
  {
    id: 'plowed',
    name: 'Plowed',
    tagline: 'Shovel or be eaten',
    summary: 'Clear every snow pile in a Wisconsin neighborhood while a Yeti chases you. Beer and cheese curds help.',
    route: PLOWED_ROUTE,
    players: 'Solo, with a leaderboard',
    Icon: PlowedIcon,
    requiresLogin: false
  },
  {
    id: 'roll-with-me',
    name: 'Roll With Me',
    tagline: 'Async dice for two',
    summary: 'Roll, lock your dice and pass the turn. Play live or take a turn whenever you have a minute.',
    route: ROLL_WITH_ME_ROUTE,
    players: 'Two players',
    Icon: RollWithMeIcon,
    requiresLogin: true
  }
];
