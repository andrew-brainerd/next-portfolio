// Routes moved onto the semantic color tokens (spec docs/specs/theming.md). Every other route renders in dark mode
// until it is migrated. '/' matches only the home page; other entries include their sub-routes.
export const THEME_MIGRATED_ROUTES: readonly string[] = [
  '/',
  '/login',
  '/link',
  '/settings',
  '/appearance',
  '/steam',
  '/apps',
  '/condensate',
  '/addons',
  '/zillow',
  '/manga',
  '/kalshme',
  '/board',
  '/us',
  '/scorebook',
  '/buzzed',
  '/keiken',
  '/peapod',
  '/watch',
  '/oishii',
  '/roll-with-me',
  '/j'
];
