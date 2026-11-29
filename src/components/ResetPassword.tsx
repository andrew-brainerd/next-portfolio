'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import type { AuthResponse } from 'types/firebase';
import { resetPassword } from 'utils/firebase';
import { LOGIN_ROUTE } from 'constants/routes';
import { useAppLoading } from 'hooks/useAppLoading';
import { useWin95Mode } from 'hooks/useWin95Mode';
import { Win95Dialog } from 'components/win95/Win95Dialog';


export const ResetPassword = () => {
  const { isLoading } = useAppLoading();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [resetError, setResetError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const win95 = useWin95Mode(s => s.enabled);

  // Derive validation state from password values - useMemo avoids setState in effect
  const authResponse = useMemo<AuthResponse>(() => {
    if (!confirmPassword) {
      return { isError: false, message: '' };
    }

    if (password !== confirmPassword) {
      return { isError: true, message: 'Passwords do not match' };
    }

    return { isError: false, message: 'Looks good' };
  }, [password, confirmPassword]);

  const handleResetPassword = async (): Promise<void> => {
    const code = searchParams.get('code');

    if (!code) {
      setResetError('This reset link is missing its code. Request a new one.');
      return;
    }

    setResetError('');
    try {
      await resetPassword(code, password);
      router.replace(LOGIN_ROUTE);
    } catch (error) {
      setResetError(error instanceof Error ? error.message : 'Couldn’t reset your password. Request a new link.');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      handleResetPassword();
    }
  };

  if (win95) {
    return (
      <Win95Dialog title="Reset Password">
        <div className="flex flex-col gap-3">
          <p>Choose a new password.</p>
          <label className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-right">Password:</span>
            <input
              className="win95-field flex-1"
              type={showPasswords ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoCapitalize="off"
              autoComplete="off"
              disabled={isLoading}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-right">Confirm:</span>
            <input
              className="win95-field flex-1"
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              onKeyDown={handleKeyPress}
              autoCapitalize="off"
              autoComplete="off"
              disabled={isLoading}
            />
          </label>
          <label className="flex items-center gap-2 pl-[6.5rem]">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={() => setShowPasswords(show => !show)}
            />
            Show passwords
          </label>
          {authResponse.message && (
            <div className={authResponse.isError ? 'text-danger' : 'text-success'}>
              {authResponse.isError ? '⚠ ' : '✓ '}
              {authResponse.message}
            </div>
          )}
          <div className="flex justify-end">
            <button type="button" className="win95-btn" onClick={handleResetPassword} disabled={isLoading}>
              Confirm
            </button>
          </div>
        </div>
      </Win95Dialog>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      footer={
        <Link href={LOGIN_ROUTE} className="font-medium text-link hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={e => {
          e.preventDefault();
          handleResetPassword();
        }}
      >
        <AuthField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          disabled={isLoading}
          autoFocus
          required
          testId="passwordInput"
        />
        <AuthField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          disabled={isLoading}
          required
          testId="confirmPasswordInput"
        />
        <PrimaryButton disabled={isLoading || password !== confirmPassword} testId="resetPasswordButton">
          Update password
        </PrimaryButton>
        <AuthMessage message={resetError || authResponse.message} isError={!!resetError || authResponse.isError} />
      </form>
    </AuthCard>
  );
};
