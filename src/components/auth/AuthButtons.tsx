interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  testId?: string;
}

export const PrimaryButton = ({ testId, className = '', type = 'submit', ...props }: PrimaryButtonProps) => (
  <button
    type={type}
    data-testid={testId}
    className={`w-full cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-wait disabled:opacity-60 ${className}`}
    {...props}
  />
);

interface ProviderButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  testId?: string;
}

// "Continue with …" button for an identity provider
export const ProviderButton = ({ icon, testId, children, className = '', ...props }: ProviderButtonProps) => (
  <button
    type="button"
    data-testid={testId}
    className={`flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-line bg-surface-raised px-4 py-2.5 text-sm font-medium text-fg transition-colors hover:border-fg/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-wait disabled:opacity-60 ${className}`}
    {...props}
  >
    <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center">
      {icon}
    </span>
    {children}
  </button>
);

export const OrDivider = ({ className = 'my-5' }: { className?: string }) => (
  <div className={`${className} flex items-center gap-3 text-xs uppercase tracking-wide text-subtle`} role="separator">
    <span className="h-px flex-1 bg-line" />
    or
    <span className="h-px flex-1 bg-line" />
  </div>
);

interface AuthMessageProps {
  message: string;
  isError: boolean;
}

export const AuthMessage = ({ message, isError }: AuthMessageProps) =>
  message ? (
    <p
      role={isError ? 'alert' : 'status'}
      className={`rounded-lg border px-3 py-2 text-sm ${
        isError ? 'border-danger/40 bg-danger/10 text-danger' : 'border-success/40 bg-success/10 text-success'
      }`}
    >
      {message}
    </p>
  ) : null;
