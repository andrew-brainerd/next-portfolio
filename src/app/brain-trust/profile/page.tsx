import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getBrainTrustProfile } from '@/api/brainTrust';
import { ProfileForm } from '@/components/brain-trust/ProfileForm';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { BRAIN_TRUST_PROFILE_ROUTE, LOGIN_ROUTE } from '@/constants/routes';

export const metadata = {
  title: 'Brain Trust interests'
};

export default async function BrainTrustProfilePage() {
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(BRAIN_TRUST_PROFILE_ROUTE)}`);
  const profile = await getBrainTrustProfile();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <h1 className="font-oswald text-3xl font-bold text-fg">Your interests</h1>
      {profile.ok ? <ProfileForm profile={profile.data} /> : <p className="text-danger">{profile.message}</p>}
    </div>
  );
}
