interface AuthCardProps {
  title: string;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

// Centered card shared by sign in, sign up, forgot and reset password
export const AuthCard = ({ title, subtitle, footer, children }: AuthCardProps) => (
  <main className="flex min-h-[calc(100dvh-5rem)] items-start justify-center px-4 py-10 sm:items-center">
    <div className="w-full max-w-sm">
      <div className="mb-6 text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent font-roboto text-sm font-bold text-on-accent shadow-lg"
        >
          AJB
        </span>
        <h1 className="text-2xl font-semibold text-fg">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xl sm:p-8">{children}</div>
      {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
    </div>
  </main>
);
