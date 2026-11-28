'use client';

import Link from 'next/link';
import { useState } from 'react';

import { approveDevice } from '@/api/device';
import { LOGIN_ROUTE } from 'constants/routes';
import { linkErrorMessage, linkPath, linkSuccessMessage, needsSignIn } from 'utils/linkDevice';

type Status = 'idle' | 'submitting' | 'success' | 'error';

export const LinkDeviceForm = ({ initialCode = '' }: { initialCode?: string }) => {
  const [code, setCode] = useState(initialCode);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [signIn, setSignIn] = useState(false);

  const submit = async () => {
    if (!code.trim() || status === 'submitting') return;
    setStatus('submitting');
    setMessage('');
    setSignIn(false);
    const result = await approveDevice(code).catch(() => ({ ok: false as const, status: 0 }));
    if (result.ok) {
      setStatus('success');
      setMessage(linkSuccessMessage(result.kind));
      setCode('');
      return;
    }
    setStatus('error');
    setMessage(linkErrorMessage(result));
    setSignIn(needsSignIn(result));
  };

  return (
    <div className="flex flex-col gap-4">
      <label htmlFor="device-code" className="text-sm text-muted">
        Enter the code shown on your device or app
      </label>
      <input
        id="device-code"
        type="text"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        onKeyDown={e => e.key === 'Enter' && submit()}
        placeholder="ABCD-EFGH"
        autoComplete="off"
        autoCapitalize="characters"
        className="rounded-lg border border-line bg-surface px-4 py-3 text-center text-2xl tracking-[0.3em] text-fg placeholder:text-subtle focus:border-focus focus:outline-none"
      />
      <button
        type="button"
        onClick={submit}
        disabled={status === 'submitting' || !code.trim()}
        className="rounded-lg bg-accent px-4 py-3 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-40"
      >
        {status === 'submitting' ? 'Linking…' : 'Link device'}
      </button>
      {message && (
        <p className={`text-sm ${status === 'success' ? 'text-success' : 'text-danger'}`} role="status">
          {message}
          {signIn && (
            <>
              {' '}
              <Link href={`${LOGIN_ROUTE}?from=${encodeURIComponent(linkPath(code))}`} className="underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
};
