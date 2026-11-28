import type { ThemeOptions } from '@mui/material/styles';

// Styles MUI components with the site's semantic color tokens (CSS variables), so they follow light/dark mode and
// the accent without MUI tracking either. Palette colors are left alone: MUI can't manipulate var() colors.
export const TOKEN_MUI_THEME_OPTIONS: ThemeOptions = {
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          'color': 'var(--color-fg)',
          'backgroundColor': 'var(--color-surface)',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-line)' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-muted)' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-focus)' },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-danger)' }
        },
        input: { '&::placeholder': { color: 'var(--color-subtle)', opacity: 1 } }
      }
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          'color': 'var(--color-muted)',
          '&.Mui-focused': { color: 'var(--color-link)' },
          '&.Mui-error': { color: 'var(--color-danger)' }
        }
      }
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { 'color': 'var(--color-muted)', '&.Mui-error': { color: 'var(--color-danger)' } }
      }
    },
    MuiButton: {
      variants: [
        {
          props: { variant: 'contained', color: 'primary' },
          style: {
            'backgroundColor': 'var(--color-accent)',
            'color': 'var(--color-on-accent)',
            '&:hover': { backgroundColor: 'var(--color-accent-hover)' }
          }
        },
        {
          props: { variant: 'outlined', color: 'primary' },
          style: {
            'color': 'var(--color-link)',
            'borderColor': 'var(--color-line)',
            '&:hover': { borderColor: 'var(--color-muted)', backgroundColor: 'var(--color-accent-soft)' }
          }
        },
        {
          props: { variant: 'text', color: 'primary' },
          style: {
            'color': 'var(--color-link)',
            '&:hover': { backgroundColor: 'var(--color-accent-soft)' }
          }
        }
      ]
    },
    MuiTabs: {
      styleOverrides: { indicator: { backgroundColor: 'var(--color-accent)' } }
    },
    MuiTab: {
      styleOverrides: {
        root: { 'color': 'var(--color-muted)', '&.Mui-selected': { color: 'var(--color-link)' } }
      }
    },
    MuiIconButton: {
      styleOverrides: { root: { color: 'var(--color-muted)' } }
    }
  }
};
