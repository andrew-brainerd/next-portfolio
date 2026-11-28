// Fixed per-person series colors, chosen as a pair for colorblind separation, so they don't follow the accent.
// Small text in these colors is blended toward --color-fg to stay readable in both light and dark mode.
export const VIZ_ME = '#3987e5';
export const VIZ_HER = '#d95926';
export const HEATMAP_STEPS = 7;

export const ME_LABEL = 'Andrew';
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Latency is capped at 12 hours upstream; anything longer counts as a new
// conversation rather than a reply.
export const CONVERSATION_GAP_HOURS = 6;
