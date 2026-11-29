'use client';

import Link from 'next/link';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, PrimaryButton } from '@/components/auth/AuthButtons';
import { FORGOT_PASSWORD_ROUTE } from 'constants/routes';
import { useSignInForm } from 'hooks/useAuthForms';

interface SignInProps {
  redirectRoute: string;
  // Focus email on load; off when another sign-in method comes first
  autoFocus?: boolean;
}

export const SignIn = ({ redirectRoute, autoFocus = true }: SignInProps) => {
  const { email, setEmail, password, setPassword, isLoading, authResponse, handleSignIn } =
    useSignInForm(redirectRoute);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={e => {
        e.preventDefault();
        handleSignIn();
      }}
    >
      <AuthField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        disabled={isLoading}
        autoFocus={autoFocus}
        required
        testId="emailInput"
      />
      <AuthField
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        disabled={isLoading}
        required
        testId="passwordInput"
        labelAside={
          <Link href={FORGOT_PASSWORD_ROUTE} className="text-xs text-link hover:underline">
            Forgot password?
          </Link>
        }
      />
      <PrimaryButton disabled={isLoading} testId="signInButton" className="mt-1">
        {isLoading ? 'Signing in…' : 'Sign in'}
      </PrimaryButton>
      <AuthMessage {...authResponse} />
    </form>
  );
};
