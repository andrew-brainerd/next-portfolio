import type { SxProps, Theme } from '@mui/material/styles';

// MUI field + button styles in the site's color tokens, shared by the scorebook, oishii and watch forms so they
// follow light/dark mode and the accent.
export const fieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': { backgroundColor: 'var(--color-surface)' },
  '& .MuiOutlinedInput-input': { color: 'var(--color-fg)' },
  '& .MuiOutlinedInput-input::placeholder': { color: 'var(--color-subtle)', opacity: 1 },
  '& .MuiOutlinedInput-input.Mui-disabled': { WebkitTextFillColor: 'var(--color-subtle)' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-line)' },
  '& .MuiInputLabel-root': { color: 'var(--color-muted)' },
  '& .MuiInputLabel-root.Mui-focused': { color: 'var(--color-link)' },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'var(--color-muted)'
  },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: 'var(--color-focus)'
  }
};

// Outlined/text secondary buttons
export const outlinedButtonSx: SxProps<Theme> = {
  'color': 'var(--color-link)',
  'borderColor': 'var(--color-line)',
  '&:hover': {
    borderColor: 'var(--color-muted)',
    backgroundColor: 'var(--color-accent-soft)'
  }
};

// Filled primary action button (Create / Start)
export const containedButtonSx: SxProps<Theme> = {
  'backgroundColor': 'var(--color-accent)',
  'color': 'var(--color-on-accent)',
  '&:hover': { backgroundColor: 'var(--color-accent-hover)' }
};
