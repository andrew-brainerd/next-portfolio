interface DiceEmptyIconProps {
  className?: string;
}

export const DiceEmptyIcon = ({ className }: DiceEmptyIconProps) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <rect x="14" y="14" width="72" height="72" rx="14" className="fill-surface-raised stroke-line" strokeWidth="3" />
    <circle cx="34" cy="34" r="6" className="fill-subtle" />
    <circle cx="66" cy="34" r="6" className="fill-subtle" />
    <circle cx="50" cy="50" r="6" className="fill-subtle" />
    <circle cx="34" cy="66" r="6" className="fill-subtle" />
    <circle cx="66" cy="66" r="6" className="fill-subtle" />
  </svg>
);
