import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from '@/constants/authentication';
import { LOGIN_ROUTE, OISHII_ROUTE } from '@/constants/routes';
import { getGmailConnection, getPreferences, listPantries } from '@/api/oishii';
import { OishiiHome } from '@/components/oishii/OishiiHome';

export const metadata = {
  title: 'Oishii'
};

interface OishiiPageProps {
  searchParams: Promise<{ gmail?: string }>;
}

export default async function OishiiPage({ searchParams }: OishiiPageProps) {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(OISHII_ROUTE)}`);
  }

  const { gmail } = await searchParams;
  const notice = gmail === 'connected' ? 'connected' : gmail === 'error' ? 'error' : null;

  const [pantries, gmailConnected, preferences] = await Promise.all([
    listPantries(),
    getGmailConnection(),
    getPreferences()
  ]);

  return <OishiiHome pantries={pantries} gmailConnected={gmailConnected} preferences={preferences} notice={notice} />;
}
