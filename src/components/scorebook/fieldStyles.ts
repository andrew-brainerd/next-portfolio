import type { SxProps, Theme } from '@mui/material/styles';

// Filled primary MUI button in the site's color tokens, for the /watch YouTube card
export const containedButtonSx: SxProps<Theme> = {
  'backgroundColor': 'var(--color-accent)',
  'color': 'var(--color-on-accent)',
  '&:hover': { backgroundColor: 'var(--color-accent-hover)' }
};
