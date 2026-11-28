// MUI Chip colors in the site's tokens (the MUI bridge doesn't cover Chip), for selectable filter chips
export const toggleChipSx = (selected: boolean) =>
  selected
    ? {
        'backgroundColor': 'var(--color-accent)',
        'color': 'var(--color-on-accent)',
        '&:hover': { backgroundColor: 'var(--color-accent-hover)' }
      }
    : {
        'color': 'var(--color-fg)',
        'borderColor': 'var(--color-line)',
        '&:hover': { backgroundColor: 'var(--color-surface-raised)' }
      };

// Read-only warning chip (e.g. an applied dietary restriction)
export const warningChipSx = {
  color: 'var(--color-warning)',
  borderColor: 'var(--color-warning)'
};
