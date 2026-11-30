'use client';

import Link from 'next/link';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, OrDivider, PrimaryButton, ProviderButton } from '@/components/auth/AuthButtons';
import { GoogleIcon } from '@/components/auth/GoogleIcon';
import { FORGOT_PASSWORD_ROUTE } from 'constants/routes';
import { useSignInForm } from 'hooks/useAuthForms';

interface SignInProps {
  redirectRoute: string;
  // Focus email on load; off when another sign-in method comes first
  autoFocus?: boolean;
  // Show "Continue with Google" above the email form
  showGoogle?: boolean;
  onNoAccount?: (message: string) => void;
}

export const SignIn = ({ redirectRoute, autoFocus = true, showGoogle = false, onNoAccount }: SignInProps) => {
  const { email, setEmail, password, setPassword, isLoading, authResponse, handleSignIn, handleGoogleSignIn } =
    useSignInForm(redirectRoute, onNoAccount);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={e => {
        e.preventDefault();
        handleSignIn();
      }}
    >
      {showGoogle && (
        <>
          <ProviderButton
            icon={<GoogleIcon />}
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            testId="googleSignInButton"
          >
            Continue with Google
          </ProviderButton>
          <OrDivider className="my-1" />
        </>
      )}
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
