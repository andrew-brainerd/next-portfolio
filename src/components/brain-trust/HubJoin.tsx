'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/Button';
import { brainTrustPlayRoute } from '@/constants/routes';
import { normalizeJoinCode } from '@/utils/brainTrust';

export const HubJoin = () => {
  const router = useRouter();
  const [code, setCode] = useState('');

  return (
    <form
      className="flex gap-2"
      onSubmit={event => {
        event.preventDefault();
        if (code) router.push(brainTrustPlayRoute(code));
      }}
    >
      <input
        aria-label="Join code"
        value={code}
        onChange={event => setCode(normalizeJoinCode(event.target.value))}
        placeholder="Join code"
        autoCapitalize="characters"
        className="w-40 rounded-lg border border-line bg-surface-raised px-3 py-2 font-mono text-lg tracking-widest text-fg uppercase placeholder:normal-case placeholder:tracking-normal"
      />
      <Button type="submit" disabled={!code}>
        Join
      </Button>
    </form>
  );
};
