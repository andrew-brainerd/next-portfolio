import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

// Guard for spec docs/specs/theming.md E-02: themed code uses the semantic tokens, never raw colors

const SRC = path.resolve(__dirname, '..');

const RAW_COLOR_CLASS =
  /\b(?:bg|text|border(?:-[trblxy])?|ring|ring-offset|fill|stroke|from|via|to|divide|outline|accent|placeholder|decoration|shadow|caret)-(?:white|black|neutral-\d+|gray-\d+|\[#[0-9a-fA-F]{3,8}\])/g;

// Scrims and drop shadows darken whatever is behind them, so black is right in both modes
const SCRIM_CLASS = /^(?:bg|shadow)-black$/;

// Art-directed areas that keep their own look (DEC-09)
const EXEMPT_DIRS = [
  'app/wedding',
  'app/rsvp',
  'app/plowed',
  'components/wedding',
  'components/rsvp',
  'components/plowed',
  'components/win95'
];

const EXEMPT_FILES: Record<string, string> = {
  'app/addons/page.tsx': 'app icon brand gradient',
  'app/apps/condensate/page.tsx': 'app icon brand gradient',
  'app/apps/download-all/page.tsx': 'app icon brand gradient',
  'components/apps/AppCard.tsx': 'app icon brand gradients',
  'components/apps/ScreenshotGallery.tsx': 'controls overlaid on screenshots',
  'components/zillow/PropertyCard.tsx': 'controls overlaid on listing photos',
  'components/Slideshow.tsx': 'full-screen photo viewer',
  'components/peapod/SpotifyConnect.tsx': 'Spotify brand button',
  'components/steam/GameCover.tsx': 'captions and badges over cover art',
  'components/keiken/PhotoViewer.tsx': 'full-screen photo viewer',
  'components/watch/WatchPoster.tsx': 'captions and badges over posters',
  'components/watch/ServiceLogo.tsx': 'brand logos need a white chip in both modes',
  'components/keiken/PhotoSection.tsx': 'controls overlaid on photos',
  'components/keiken/ExperienceCard.tsx': 'controls overlaid on photos',
  'components/peapod/FullscreenPlayer.tsx': 'always-black fullscreen player',
  'components/board/SplitFlapBoard.tsx': 'physical split-flap board',
  'components/roll-with-me/Die.tsx': 'unlocked dice have white faces like real dice',
  'components/scorebook/NumberInput.tsx': "the 'light' variant serves the exempt RSVP page",
  'components/UserAvatar.tsx': 'text on a per-user tint',
  'components/buzzed/BuzzerButton.tsx': 'text on a per-player color',
  'components/us/messages/MessagesDashboard.tsx': 'text on fixed per-person bar colors'
};

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });

const files = sourceFiles(SRC).map(full => ({
  rel: path.relative(SRC, full).split(path.sep).join('/'),
  text: readFileSync(full, 'utf8')
}));

const rawColorsIn = (text: string): string[] =>
  [...text.matchAll(RAW_COLOR_CLASS)].map(m => m[0]).filter(cls => !SCRIM_CLASS.test(cls));

const isExemptDir = (rel: string) => EXEMPT_DIRS.some(dir => rel.startsWith(`${dir}/`));

describe('raw color guard', () => {
  it('keeps raw color classes out of themed code', () => {
    const offenders = files
      .filter(file => !isExemptDir(file.rel) && !(file.rel in EXEMPT_FILES))
      .map(file => ({ file: file.rel, classes: [...new Set(rawColorsIn(file.text))] }))
      .filter(entry => entry.classes.length > 0);

    expect(offenders).toEqual([]);
  });

  it('has no stale file exemptions', () => {
    const stale = Object.keys(EXEMPT_FILES).filter(rel => {
      const file = files.find(f => f.rel === rel);
      return !file || rawColorsIn(file.text).length === 0;
    });

    expect(stale).toEqual([]);
  });

  it('uses no removed brand-* aliases', () => {
    const offenders = files.filter(file => /\bbrand-\d00\b/.test(file.text)).map(file => file.rel);

    expect(offenders).toEqual([]);
  });
});
