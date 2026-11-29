import { APPS_ROUTE, GAME_NIGHTS_ROUTE, LINK_ROUTE, LOGIN_ROUTE, SETTINGS_ROUTE } from '@/constants/routes';

// Signed in with Steam and not linked to an email or Google account (condensate spec FR-48): Condensate only.
export const isSteamOnlyUid = (uid: string | null | undefined): boolean => !!uid?.startsWith('steam:');

// Pages that send signed-out visitors to the Condensate sign-in, the only place Sign in with Steam is offered (AC-24.1)
const CONDENSATE_SIGN_IN_ROUTES = [GAME_NIGHTS_ROUTE, LINK_ROUTE];

const underRoute = (pathname: string, route: string) => pathname === route || pathname.startsWith(`${route}/`);

/** Whether a login's return path (which may carry a query string) is a Condensate page. */
export const isCondensateReturnPath = (returnPath: string): boolean => {
  const pathname = returnPath.split(/[?#]/)[0];
  return CONDENSATE_SIGN_IN_ROUTES.some(route => underRoute(pathname, route));
};

const STEAM_ONLY_ROUTES = [GAME_NIGHTS_ROUTE, APPS_ROUTE, LINK_ROUTE, LOGIN_ROUTE, SETTINGS_ROUTE];

export const steamOnlyAllows = (pathname: string): boolean =>
  STEAM_ONLY_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));

// The brainerd-id cookie may arrive URL-encoded (steam%3A…).
export const cookieUid = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};
