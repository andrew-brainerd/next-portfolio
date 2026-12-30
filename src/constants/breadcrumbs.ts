import {
  GAMES_ROUTE,
  KALSHME_ROUTE,
  PLOWED_ROUTE,
  SCOREBOOK_FRISBEE_GOLF_ROUTE,
  ZILLOW_ROUTE
} from '@/constants/routes';
import { SECTIONS } from '@/constants/sections';
import type { Breadcrumb } from '@/types/navigation';

// Pages that others sit under, by path. Kalshme is left out: its portfolio pages share one header and tabs.
export const BREADCRUMB_LABELS: Record<string, string> = {
  ...Object.fromEntries(SECTIONS.filter(({ href }) => href !== KALSHME_ROUTE).map(({ href, label }) => [href, label])),
  [SCOREBOOK_FRISBEE_GOLF_ROUTE]: 'Frisbee Golf',
  [ZILLOW_ROUTE]: 'Homes'
};

// Pages whose address alone gives the wrong path
export const BREADCRUMB_OVERRIDES: Record<string, Breadcrumb[]> = {
  [PLOWED_ROUTE]: [{ href: GAMES_ROUTE, label: 'Games' }],
  '/kalshme/lol': [{ href: KALSHME_ROUTE, label: 'Kalshme' }]
};
