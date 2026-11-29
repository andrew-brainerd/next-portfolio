'use server';

import { getRequest } from 'api/client';
import { getPlayerSummary } from 'api/steam';
import type { CondensateAccount, CondensateProfile } from 'types/condensateAccount';

// null when the signed-in account has no Steam account (not Steam-only and not linked), or the API is unreachable.
export const getCondensateAccount = async (): Promise<CondensateAccount | null> =>
  (await getRequest<CondensateAccount>('/condensate/account')) ?? null;

export const getCondensateProfile = async (): Promise<CondensateProfile | null> => {
  const account = await getCondensateAccount();
  if (!account) return null;
  const player = await getPlayerSummary(account.steamId);
  const name = player.personaname && player.personaname !== 'Invalid User' ? player.personaname : null;
  return { account, name, avatarUrl: player.avatarmedium ?? null };
};
