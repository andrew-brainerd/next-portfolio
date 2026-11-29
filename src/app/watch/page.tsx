import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { TOKEN_COOKIE } from 'constants/authentication';
import { LOGIN_ROUTE, WATCH_ROUTE } from 'constants/routes';
import { getYoutubeConnection } from 'api/youtube';
import { WatchLibrary } from 'components/watch/WatchLibrary';

export const metadata = {
  title: 'Watch'
};

interface WatchPageProps {
  searchParams: Promise<{ youtube?: string }>;
}

export default async function WatchPage({ searchParams }: WatchPageProps) {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  if (!token) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(WATCH_ROUTE)}`);
  }

  const { youtube } = await searchParams;
  const youtubeNotice = youtube === 'connected' ? 'connected' : youtube === 'error' ? 'error' : null;
  const youtubeConnected = await getYoutubeConnection();

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <WatchLibrary youtubeConnected={youtubeConnected} youtubeNotice={youtubeNotice} />
    </div>
  );
}
