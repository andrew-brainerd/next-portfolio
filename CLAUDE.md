# next-portfolio

Next.js React web app. Personal portfolio and suite of tools including Steam gaming stats, Peapod (collaborative Spotify listening), Manga library, Kalshi trading, Keiken experience tracker, and Zillow property viewer.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State**: Zustand (client state), React hooks
- **API Client**: Axios with shared interceptor (`src/api/spotify-api.ts`)
- **Auth**: Firebase Auth (site-wide), Spotify OAuth (Peapod)
- **Testing**: Vitest
- **Linting**: ESLint + Stylelint
- **Package Manager**: pnpm

## Commands

- `pnpm dev` — local dev server with HTTPS on `local.brainerd.dev:3001`
- `pnpm build` — production build
- `pnpm verify` — type check + lint + tests (run before committing)
- `pnpm test` — run unit tests
- `pnpm lint:fix` — auto-fix lint issues

## Project Structure

```
src/
├── api/            # API client functions (peapod.ts, spotify-client.ts, spotify-api.ts)
├── app/            # Next.js App Router pages and layouts
├── components/     # React components grouped by feature (peapod/, kalshi/, manga/, etc.)
├── constants/      # App constants
├── hooks/          # Custom React hooks and Zustand stores
├── providers/      # Context providers (ThemeProvider)
├── styles/         # Global CSS and Tailwind theme
├── types/          # TypeScript interfaces and type definitions
└── utils/          # Utility functions with unit tests
```

## Conventions

### API

- API file names should be in camelCase

### Types

- All shared TypeScript interfaces belong in `src/types/` organized by domain (peapod.ts, kalshi.ts, manga.ts, etc.)
- Component props interfaces stay in their component file
- Do not declare non-props interfaces inline in components — extract them to the appropriate types file

### Utility Functions

- Complex logic (data transformations, scoring algorithms, deduplication, formatting) belongs in `src/utils/` not inline in components
- Utility functions with non-trivial logic must have unit tests (Vitest) in a co-located `.test.ts` file. Thin SDK wrappers and side-effect-only modules (e.g. Firebase Auth/Storage initializers, S3 client passthroughs, Pusher subscriptions, Web Audio synthesis) are exempt.
- Prefer pure functions that are easy to test
- Util file names should be short and simple and camelCase

### Components

- Use `'use client'` directive only when needed (hooks, browser APIs, interactivity)
- Props interfaces are named `{ComponentName}Props`
- SVG icons are inline — no icon library
- Modals use the shared `Modal` component (`components/peapod/Modal.tsx`) which handles Escape to close and backdrop click
- Component names should be in PascalCase

### Theming

- Light/dark mode + an accent color (spec: `docs/specs/theming.md`). `<html data-color-mode="light|dark" data-accent="<name>">`, set before paint by the inline script from `buildThemeInitScript` (`utils/theme.ts`) and kept in sync by `ThemeProvider`. `data-mode="win95"` is Win95 mode, not light/dark.
- Preferences (`hooks/useTheme.ts`): `mode` = `system` (default) | `light` | `dark`, `accent` (default `ocean`), stored in `localStorage.themePrefs`.
- Accents live in `constants/accents.ts` (scale + per-mode solid/hover/on/text shades). `buildAccentCss` turns them into a server-rendered `<style>`. `utils/contrast.test.ts` holds every accent × mode to WCAG AA, so a new accent must pass it.
- Use the semantic token utilities: `bg-canvas` (page), `bg-surface` (cards), `bg-surface-raised` (hover rows, inputs, popovers), `border-line`, `text-fg`, `text-muted`, `text-subtle`, `bg-accent` / `hover:bg-accent-hover` with `text-on-accent`, `text-link`, `bg-accent-soft`, `ring-focus`. Don't use raw `white`/`black`/`neutral-*`/`gray-*`/hex colors; `utils/rawColors.test.ts` fails on them outside its documented exemptions (black scrims are allowed).
- Exempt routes (`THEME_EXEMPT_ROUTES` in `constants/themeRoutes.ts`: `/wedding`, `/rsvp`, `/plowed`) are forced dark and keep their own fixed colors (DEC-09). Every other route follows light/dark.

## Related Projects

- **brainerd-api** (`../brainerd-api`) — Express backend
- **Brainerd** (`../Brainerd`) — Native SwiftUI companion app
