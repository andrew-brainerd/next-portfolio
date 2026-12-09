import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getBrainTrustGame, listBrainTrustPresets } from '@/api/brainTrust';
import { SettingsForm } from '@/components/brain-trust/SettingsForm';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { BRAIN_TRUST_NEW_ROUTE, LOGIN_ROUTE, brainTrustRematchSettingsRoute } from '@/constants/routes';

export const metadata = {
  title: 'New Brain Trust game'
};

interface BrainTrustNewPageProps {
  searchParams: Promise<{ rematch?: string }>;
}

export default async function BrainTrustNewPage({ searchParams }: BrainTrustNewPageProps) {
  const { rematch } = await searchParams;
  const here = rematch ? brainTrustRematchSettingsRoute(rematch) : BRAIN_TRUST_NEW_ROUTE;
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(here)}`);
  const [presets, game] = await Promise.all([
    listBrainTrustPresets(),
    rematch ? getBrainTrustGame(rematch) : Promise.resolve(undefined)
  ]);
  // A finished game with no rematch yet starts the form from its settings; the server checks the caller is its host.
  const rematchOf =
    rematch && game?.ok && game.data.status === 'completed' && !game.data.rematch
      ? { gameId: rematch, settings: game.data.settings }
      : undefined;

  return <SettingsForm presets={presets.ok ? presets.data.presets : []} rematchOf={rematchOf} />;
}
