export const MOVE_CHANNEL = 'us-move';
export const MOVE_UPDATED_EVENT = 'moveUpdated';

// Keys match brainerd-api MOVE_COLORS; hex is used for dots and tints via inline styles
export const MOVE_COLORS: Record<string, string> = {
  ocean: '#3b82f6',
  amber: '#f59e0b',
  rose: '#f43f5e',
  violet: '#8b5cf6',
  emerald: '#10b981',
  orange: '#f97316',
  teal: '#14b8a6',
  slate: '#64748b'
};

export const moveColor = (key: string) => MOVE_COLORS[key] ?? MOVE_COLORS.slate;

export const MOVE_PRIORITY_LABELS = { high: 'High', normal: 'Normal', low: 'Low' } as const;
