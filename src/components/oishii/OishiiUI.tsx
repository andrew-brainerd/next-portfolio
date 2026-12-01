type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-60';

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line bg-surface-raised text-fg hover:border-fg/30',
  ghost: 'text-muted hover:bg-surface-raised hover:text-fg',
  danger: 'border border-danger/50 text-danger hover:bg-danger/10'
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = ({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) => (
  <button type={type} className={`${BUTTON_BASE} ${BUTTON_VARIANT[variant]} ${className}`} {...props} />
);

interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
}

// Full-page navigation styled as a button (e.g. the Gmail OAuth entry point)
export const ButtonLink = ({ variant = 'primary', className = '', ...props }: ButtonLinkProps) => (
  <a className={`${BUTTON_BASE} ${BUTTON_VARIANT[variant]} ${className}`} {...props} />
);

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export const IconButton = ({ label, className = '', type = 'button', ...props }: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-raised hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    {...props}
  />
);

interface ToggleChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
}

export const ToggleChip = ({ selected, className = '', type = 'button', ...props }: ToggleChipProps) => (
  <button
    type={type}
    aria-pressed={selected}
    className={`cursor-pointer rounded-full border px-3 py-1 text-sm capitalize transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
      selected
        ? 'border-accent bg-accent text-on-accent hover:bg-accent-hover'
        : 'border-line text-fg hover:bg-surface-raised'
    } ${className}`}
    {...props}
  />
);

interface PanelSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

// A titled block inside a SidePanel
export const PanelSection = ({ title, description, children }: PanelSectionProps) => (
  <section className="border-b border-line py-6 first:pt-0 last:border-b-0 last:pb-0">
    <h3 className="font-oswald text-lg text-fg">{title}</h3>
    {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

const SVG = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const;

export const PlusIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg {...SVG} className={className} strokeLinecap="round">
    <path d="M5 12h14" />
  </svg>
);

export const TrashIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg {...SVG} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);

export const ReceiptIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg {...SVG} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6M9 16h3" />
  </svg>
);

export const UsersIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg {...SVG} className={className} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.8 2.6 3 5.2" />
  </svg>
);

// Pantry jar, used for pantry tiles and the first-run state
export const JarIcon = ({ className = 'h-6 w-6' }: { className?: string }) => (
  <svg {...SVG} className={className} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3h8v3H8zM7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9l1-3ZM6 12h12" />
  </svg>
);
