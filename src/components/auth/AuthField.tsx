'use client';

import { useId, useState } from 'react';

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  // Shown at the right of the label row, e.g. a "Forgot password?" link; placed after the input in the DOM so Tab goes
  // from the field above straight into this input
  labelAside?: React.ReactNode;
  testId?: string;
}

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {!open && <path d="m3 3 18 18" />}
  </svg>
);

const INPUT_CLASS =
  'w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-fg placeholder:text-subtle transition-colors focus:border-link focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-60';

// Label above the input; password fields get a show/hide toggle
export const AuthField = ({ label, labelAside, testId, type = 'text', ...props }: AuthFieldProps) => {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && revealed ? 'text' : type}
          data-testid={testId}
          autoCapitalize="off"
          className={`${INPUT_CLASS} ${isPassword ? 'pr-10' : ''}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed(prev => !prev)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-subtle hover:text-fg"
          >
            <EyeIcon open={!revealed} />
          </button>
        )}
      </div>
      {labelAside && <div className="absolute right-0 top-0 text-sm leading-5">{labelAside}</div>}
    </div>
  );
};
