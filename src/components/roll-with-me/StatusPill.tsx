import type { ReactNode } from 'react';

export type StatusVariant = 'your-turn' | 'their-turn' | 'waiting' | 'game-over';

interface StatusPillProps {
  variant: StatusVariant;
  children: ReactNode;
}

const VARIANT_CLASS: Record<StatusVariant, string> = {
  'your-turn': 'bg-accent-soft text-link border-accent/40',
  'their-turn': 'bg-surface-raised text-muted border-line',
  'waiting': 'bg-warning/15 text-warning border-warning/40',
  'game-over': 'bg-line/60 text-fg border-line'
};

export const StatusPill = ({ variant, children }: StatusPillProps) => (
  <span
    className={[
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium whitespace-nowrap',
      VARIANT_CLASS[variant]
    ].join(' ')}
  >
    {children}
  </span>
);
