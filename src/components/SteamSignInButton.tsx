'use client';

import { useState } from 'react';

import { AuthMessage, ProviderButton } from '@/components/auth/AuthButtons';
import { SteamIcon } from '@/components/icons/SteamIcon';
import { beginSteamSignIn } from 'utils/steamSignInFlow';

interface SteamSignInButtonProps {
  redirectRoute: string;
  width?: number;
  link?: boolean;
}

export const SteamSignInButton = ({ redirectRoute, width, link = false }: SteamSignInButtonProps) => {
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');

  const handleClick = async (): Promise<void> => {
    setIsStarting(true);
    setError('');
    const problem = await beginSteamSignIn(redirectRoute, link ? 'link' : 'signIn');
    if (problem) {
      setError(problem);
      setIsStarting(false);
    }
  };

  return (
    <div className="flex flex-col gap-y-2" style={{ width }}>
      <ProviderButton
        icon={<SteamIcon className="h-5 w-5 fill-current" />}
        onClick={handleClick}
        disabled={isStarting}
        testId="steamSignInButton"
      >
        {link ? 'Link Steam' : 'Continue with Steam'}
      </ProviderButton>
      <AuthMessage message={error} isError />
    </div>
  );
};
