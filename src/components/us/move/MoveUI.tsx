import { moveColor } from '@/constants/move';
import type { MovePriority } from '@/types/move';

const SVG = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const;

interface IconProps {
  className?: string;
}

export const CheckIcon = ({ className = 'h-3.5 w-3.5' }: IconProps) => (
  <svg {...SVG} strokeWidth={3} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 12 5 5 9-10" />
  </svg>
);

export const PlusIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ChevronIcon = ({ className = 'h-4 w-4', direction }: IconProps & { direction: 'left' | 'right' }) => (
  <svg {...SVG} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d={direction === 'left' ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'} />
  </svg>
);

export const FlagIcon = ({ className = 'h-3.5 w-3.5' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinejoin="round">
    <path d="M5 21V4m0 0h11l-2 4 2 4H5" />
  </svg>
);

export const LinkIcon = ({ className = 'h-3.5 w-3.5' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);

export const NoteIcon = ({ className = 'h-3.5 w-3.5' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M6 4h12v16H6zM9 9h6M9 13h6M9 17h3" />
  </svg>
);

export const CalendarIcon = ({ className = 'h-3.5 w-3.5' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </svg>
);

export const TruckIcon = ({ className = 'h-5 w-5' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinejoin="round">
    <path d="M2 6h11v10H2zM13 10h4l3 3v3h-7" />
    <circle cx="6" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);

export const DotsIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
  </svg>
);

export const CategoryDot = ({ color, className = 'h-2.5 w-2.5' }: { color: string; className?: string }) => (
  <span aria-hidden className={`inline-block shrink-0 rounded-full ${className}`} style={{ backgroundColor: moveColor(color) }} />
);

// A soft wash of the category colour that reads in light and dark
export const categoryTint = (color: string, percent = 16) => ({
  backgroundColor: `color-mix(in srgb, ${moveColor(color)} ${percent}%, transparent)`
});

export const PriorityFlag = ({ priority }: { priority: MovePriority }) =>
  priority === 'normal' ? null : (
    <span
      title={priority === 'high' ? 'High priority' : 'Low priority'}
      className={`inline-flex items-center ${priority === 'high' ? 'text-danger' : 'text-subtle'}`}
    >
      <FlagIcon />
      <span className="sr-only">{priority} priority</span>
    </span>
  );

interface CheckboxProps {
  checked: boolean;
  label: string;
  onChange: () => void;
  disabled?: boolean;
}

export const RoundCheckbox = ({ checked, label, onChange, disabled }: CheckboxProps) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={event => {
      event.stopPropagation();
      onChange();
    }}
    className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-wait ${
      checked ? 'border-accent bg-accent text-on-accent' : 'border-line hover:border-accent'
    }`}
  >
    {checked && <CheckIcon className="h-3 w-3" />}
  </button>
);

export const ProgressRing = ({ percent, size = 112 }: { percent: number; size?: number }) => {
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-line" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - percent / 100)}
        className="stroke-accent transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  );
};

export const FIELD_CLASS =
  'w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none';

export const LABEL_CLASS = 'mb-1.5 block text-sm font-medium text-muted';
