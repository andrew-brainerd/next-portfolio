'use client';

import Link from 'next/link';

import { useDisplayName } from 'hooks/useDisplayName';
import { LOGIN_ROUTE } from 'constants/routes';

export const DisplayNameSettings = () => {
  const { user, ready, name, setName, canSave, saving, saved, error, save } = useDisplayName();

  if (!ready) return null;

  if (!user) {
    return (
      <p className="text-sm text-muted">
        <Link
          href={`${LOGIN_ROUTE}?from=/settings`}
          className="text-link underline hover:opacity-80"
        >
          Sign in
        </Link>{' '}
        to manage your account.
      </p>
    );
  }

  return (
    <div className="max-w-md">
      <label htmlFor="displayName" className="mb-1 block text-sm text-muted">
        Display name
      </label>
      <div className="flex items-center gap-2">
        <input
          id="displayName"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="The name others see"
          disabled={saving}
          className="flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-focus focus:outline-none disabled:opacity-60"
        />
        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
      <p className="mt-2 text-sm text-subtle">
        Shown on shared pages like Scorebook and Roll With Me.
      </p>
      {saved && <p className="mt-1 text-sm text-success">Saved.</p>}
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
};
