'use client';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, OrDivider, PrimaryButton, ProviderButton } from '@/components/auth/AuthButtons';
import { GoogleIcon } from '@/components/auth/GoogleIcon';
import type { AuthResponse } from 'types/firebase';
import { useSignUpForm } from 'hooks/useAuthForms';

interface SignUpProps {
  redirectRoute: string;
  // Shown on arrival, e.g. after Google sign-in found no account
  initialMessage?: AuthResponse;
}

export const SignUp = ({ redirectRoute, initialMessage }: SignUpProps) => {
  const {
    inviteCode,
    setInviteCode,
    email,
    setEmail,
    password,
    setPassword,
    isLoading,
    authResponse,
    handleEmailSignUp,
    handleGoogleSignUp
  } = useSignUpForm(redirectRoute, initialMessage);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={e => {
        e.preventDefault();
        handleEmailSignUp();
      }}
    >
      <AuthField
        label="Invite code"
        value={inviteCode}
        onChange={e => setInviteCode(e.target.value)}
        disabled={isLoading}
        autoComplete="off"
        autoFocus
        testId="inviteCodeInput"
      />
      <ProviderButton icon={<GoogleIcon />} onClick={handleGoogleSignUp} disabled={isLoading} testId="googleSignUpButton">
        Continue with Google
      </ProviderButton>
      <OrDivider className="my-1" />
      <AuthField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        disabled={isLoading}
        testId="signUpEmailInput"
      />
      <AuthField
        label="Password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        disabled={isLoading}
        testId="signUpPasswordInput"
      />
      <PrimaryButton disabled={isLoading} testId="signUpButton" className="mt-1">
        {isLoading ? 'Creating account…' : 'Create account'}
      </PrimaryButton>
      <AuthMessage {...authResponse} />
    </form>
  );
};
