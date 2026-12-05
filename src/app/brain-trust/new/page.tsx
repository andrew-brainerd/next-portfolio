import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { listBrainTrustPresets } from '@/api/brainTrust';
import { SettingsForm } from '@/components/brain-trust/SettingsForm';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { BRAIN_TRUST_NEW_ROUTE, LOGIN_ROUTE } from '@/constants/routes';

export const metadata = {
  title: 'New Brain Trust game'
};

export default async function BrainTrustNewPage() {
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(BRAIN_TRUST_NEW_ROUTE)}`);
  const presets = await listBrainTrustPresets();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <h1 className="font-oswald text-3xl font-bold text-fg">New game</h1>
      <SettingsForm presets={presets.ok ? presets.data.presets : []} />
    </div>
  );
}
