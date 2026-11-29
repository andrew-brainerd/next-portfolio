'use client';

import { useState } from 'react';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import { LOGIN_ROUTE } from 'constants/routes';

import type { AuthResponse } from 'types/firebase';
import { sendForgotPasswordEmail } from 'utils/firebase';
import { useAppLoading } from 'hooks/useAppLoading';
import { useWin95Mode } from 'hooks/useWin95Mode';
import { Win95Dialog } from 'components/win95/Win95Dialog';

export const ForgotPassword = () => {
  const { isLoading } = useAppLoading();
  const [email, setEmail] = useState('');
  const [authResponse, setAuthResponse] = useState<AuthResponse>({ isError: false, message: '' });
  const win95 = useWin95Mode(s => s.enabled);

  const handleForgotPassword = async (): Promise<void> => {
    try {
      await sendForgotPasswordEmail(email);
      setAuthResponse({ isError: false, message: 'Password reset email sent' });
    } catch (error) {
      setAuthResponse({
        isError: true,
        message: error instanceof Error ? error.message : 'Failed to send reset email'
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      handleForgotPassword();
    }
  };

  if (win95) {
    return (
      <Win95Dialog title="Forgot Password">
        <div className="flex flex-col gap-3">
          <p>Enter your email and we&apos;ll send a reset link.</p>
          <label className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-right">Email:</span>
            <input
              className="win95-field flex-1"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={handleKeyPress}
              autoFocus
              autoCapitalize="off"
              disabled={isLoading}
            />
          </label>
          {authResponse.message && (
            <div className={authResponse.isError ? 'text-danger' : 'text-success'}>
              {authResponse.isError ? '⚠ ' : '✓ '}
              {authResponse.message}
            </div>
          )}
          <div className="flex justify-end">
            <button type="button" className="win95-btn" onClick={handleForgotPassword} disabled={isLoading}>
              Send Reset Email
            </button>
          </div>
        </div>
      </Win95Dialog>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="We’ll email you a link to choose a new one."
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
          handleForgotPassword();
        }}
      >
        <AuthField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          disabled={isLoading}
          autoFocus
          required
          testId="emailInput"
        />
        <PrimaryButton disabled={isLoading} testId="sendResetEmailButton">
          Send reset link
        </PrimaryButton>
        <AuthMessage {...authResponse} />
      </form>
    </AuthCard>
  );
};
