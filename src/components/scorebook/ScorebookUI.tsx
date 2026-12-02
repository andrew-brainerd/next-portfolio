export const FIELD_CLASS =
  'block w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none disabled:opacity-60 sm:text-sm';

export const LABEL_CLASS = 'mb-1 block text-sm text-muted';

export const SECTION_TITLE_CLASS = 'mb-3 font-oswald text-xl text-fg';

interface IconProps {
  className?: string;
}

const SVG = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const;

// Disc golf basket: pole, chains and tray
export const BasketIcon = ({ className = 'h-8 w-8' }: IconProps) => (
  <svg {...SVG} strokeWidth={1.5} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2v20M9 22h6M6 5h12M6.5 5l3.5 8M17.5 5 14 13M9.5 5l1.5 8M14.5 5 13 13M5 13h14l-1.5 4h-11L5 13Z" />
  </svg>
);

export const GearIcon = ({ className = 'h-4 w-4' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </svg>
);

export const ChevronIcon = ({ className = 'h-5 w-5', direction }: IconProps & { direction: 'left' | 'right' }) => (
  <svg {...SVG} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d={direction === 'left' ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'} />
  </svg>
);

export const CloseIcon = ({ className = 'h-5 w-5' }: IconProps) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const DqBadge = () => (
  <span className="shrink-0 rounded bg-danger/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-danger uppercase">
    DQ
  </span>
);

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

export const ColorField = ({ id, label, value, onChange, disabled }: ColorFieldProps) => (
  <div className="flex items-center gap-3">
    <input
      id={id}
      type="color"
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-surface-raised p-1 disabled:opacity-60"
    />
    <label htmlFor={id} className="text-sm text-muted">
      {label}
    </label>
  </div>
);
