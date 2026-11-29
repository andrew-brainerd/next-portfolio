'use client';

import { AuthField } from '@/components/auth/AuthField';
import { AuthMessage, OrDivider, PrimaryButton, ProviderButton } from '@/components/auth/AuthButtons';
import { useSignUpForm } from 'hooks/useAuthForms';

interface SignUpProps {
  redirectRoute: string;
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      fill="#4285F4"
    />
    <path
      d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.83.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.97v2.33A9 9 0 0 0 9 18z"
      fill="#34A853"
    />
    <path
      d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.97A9 9 0 0 0 0 9c0 1.45.35 2.83.97 4.05l3-2.33z"
      fill="#FBBC05"
    />
    <path
      d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .97 4.95l3 2.33C4.68 5.16 6.66 3.58 9 3.58z"
      fill="#EA4335"
    />
  </svg>
);

export const SignUp = ({ redirectRoute }: SignUpProps) => {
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
  } = useSignUpForm(redirectRoute);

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
