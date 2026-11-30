'use client';

import { useState } from 'react';

import { OrDivider } from '@/components/auth/AuthButtons';
import { AuthCard } from '@/components/auth/AuthCard';
import { SignIn } from 'components/SignIn';
import { SignUp } from 'components/SignUp';
import { SteamSignInButton } from 'components/SteamSignInButton';
import { isCondensateReturnPath } from 'utils/steamOnly';
import { useWin95Mode } from 'hooks/useWin95Mode';
import { Win95LoginDialog } from 'components/win95/apps/Win95LoginDialog';
import type { AuthResponse } from 'types/firebase';

interface LoginPanelProps {
  redirectRoute: string;
}

type Mode = 'signIn' | 'signUp';

const SwitchLink = ({ onClick, children, testId }: { onClick: () => void; children: string; testId: string }) => (
  <button
    type="button"
    onClick={onClick}
    data-testid={testId}
    className="cursor-pointer font-medium text-link hover:underline"
  >
    {children}
  </button>
);

// Sign in, with sign up one link away (invite-only). Returning to a Condensate page gets the Steam-first sign-in instead
// (condensate spec AC-24.1).
export const LoginPanel = ({ redirectRoute }: LoginPanelProps) => {
  const [mode, setMode] = useState<Mode>('signIn');
  const [signUpMessage, setSignUpMessage] = useState<AuthResponse>();

  const sendToSignUp = (message: string) => {
    setSignUpMessage({ isError: false, message });
    setMode('signUp');
  };
  const win95 = useWin95Mode(s => s.enabled);

  if (win95) {
    return <Win95LoginDialog redirectRoute={redirectRoute} />;
  }

  if (isCondensateReturnPath(redirectRoute)) {
    return (
      <AuthCard title="Sign in to Condensate" subtitle="Use your Steam account for game nights and linking devices.">
        <SteamSignInButton redirectRoute={redirectRoute} />
        <OrDivider />
        <p className="mb-4 text-sm text-muted">
          Linked Steam to a brainerd.dev account? You can sign in with email too.
        </p>
        <SignIn redirectRoute={redirectRoute} autoFocus={false} />
      </AuthCard>
    );
  }

  return mode === 'signIn' ? (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to brainerd.dev"
      footer={
        <>
          Have an invite code?{' '}
          <SwitchLink onClick={() => setMode('signUp')} testId="signUpTab">
            Create an account
          </SwitchLink>
        </>
      }
    >
      <SignIn redirectRoute={redirectRoute} showGoogle onNoAccount={sendToSignUp} />
    </AuthCard>
  ) : (
    <AuthCard
      title="Create an account"
      subtitle="Accounts are invite-only for now."
      footer={
        <>
          Already have an account?{' '}
          <SwitchLink
            onClick={() => {
              setSignUpMessage(undefined);
              setMode('signIn');
            }}
            testId="signInTab"
          >
            Sign in
          </SwitchLink>
        </>
      }
    >
      <SignUp redirectRoute={redirectRoute} initialMessage={signUpMessage} />
    </AuthCard>
  );
};
