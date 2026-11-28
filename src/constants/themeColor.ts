import type { Viewport } from 'next';

// Browser chrome color for each OS color scheme; must match --color-canvas in styles/index.css
export const VIEWPORT_THEME_COLOR: Viewport['themeColor'] = [
  { media: '(prefers-color-scheme: light)', color: '#f6f6f7' },
  { media: '(prefers-color-scheme: dark)', color: '#191919' }
];
