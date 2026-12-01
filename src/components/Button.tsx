export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-60';

const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-3 text-base'
};

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line bg-surface-raised text-fg hover:border-fg/30',
  ghost: 'text-muted hover:bg-surface-raised hover:text-fg',
  danger: 'border border-danger/50 text-danger hover:bg-danger/10',
  success: 'border border-success/50 bg-success/15 text-success hover:bg-success/25'
};

// For elements that can't be a Button, such as a next/link Link
export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className = '') =>
  `${BUTTON_BASE} ${BUTTON_SIZE[size]} ${BUTTON_VARIANT[variant]} ${className}`;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = ({ variant, size, type = 'button', className, ...props }: ButtonProps) => (
  <button type={type} className={buttonClass(variant, size, className)} {...props} />
);

interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

// Full-page navigation styled as a button (e.g. an OAuth entry point)
export const ButtonLink = ({ variant, size, className, ...props }: ButtonLinkProps) => (
  <a className={buttonClass(variant, size, className)} {...props} />
);
