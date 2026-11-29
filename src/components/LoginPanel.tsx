'use client';

import { useState } from 'react';

import { AuthCard } from '@/components/auth/AuthCard';
import { SignIn } from 'components/SignIn';
import { SignUp } from 'components/SignUp';
import { useWin95Mode } from 'hooks/useWin95Mode';
import { Win95LoginDialog } from 'components/win95/apps/Win95LoginDialog';

interface LoginPanelProps {
  redirectRoute: string;
}

type Mode = 'signIn' | 'signUp';

const SwitchLink = ({ onClick, children, testId }: { onClick: () => void; children: string; testId: string }) => (
  <button type="button" onClick={onClick} data-testid={testId} className="cursor-pointer font-medium text-link hover:underline">
    {children}
  </button>
);

// Sign in, with sign up one link away (invite-only)
export const LoginPanel = ({ redirectRoute }: LoginPanelProps) => {
  const [mode, setMode] = useState<Mode>('signIn');
  const win95 = useWin95Mode(s => s.enabled);

  if (win95) {
    return <Win95LoginDialog redirectRoute={redirectRoute} />;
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
      <SignIn redirectRoute={redirectRoute} />
    </AuthCard>
  ) : (
    <AuthCard
      title="Create an account"
      subtitle="Accounts are invite-only for now."
      footer={
        <>
          Already have an account?{' '}
          <SwitchLink onClick={() => setMode('signIn')} testId="signInTab">
            Sign in
          </SwitchLink>
        </>
      }
    >
      <SignUp redirectRoute={redirectRoute} />
    </AuthCard>
  );
};
