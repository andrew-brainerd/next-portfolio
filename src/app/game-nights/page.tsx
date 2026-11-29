import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { getCondensateAccount } from '@/api/condensateAccount';
import { getCondensatePolls } from '@/api/condensatePolls';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { APPS_CONDENSATE_ROUTE, GAME_NIGHTS_ROUTE, LOGIN_ROUTE, SETTINGS_ROUTE } from '@/constants/routes';
import { condensatePollPath, pollSummary, pollsForHome, steamHeaderArt } from '@/utils/condensatePolls';

export const metadata: Metadata = { title: 'Game nights' };

// Condensate game night polls for the signed-in user (condensate spec AC-24.13)
export default async function GameNightsPage() {
  if (!(await cookies()).get(TOKEN_COOKIE)?.value) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(GAME_NIGHTS_ROUTE)}`);
  }

  const account = await getCondensateAccount();
  const polls = account ? await getCondensatePolls() : null;
  const shownPolls = polls ? pollsForHome(polls) : null;

  return (
    <main className="container mx-auto max-w-2xl px-4 py-6 sm:px-6">
      <h1 className="text-3xl font-bold text-fg">Game nights</h1>
      <p className="mb-8 mt-1 text-muted">Polls you made, were invited to or voted in.</p>

      {!account ? (
        <section>
          <p className="mb-4 text-sm text-muted">
            Game nights use your Steam account. Link Steam to this account in Settings to see your polls here.
          </p>
          <Link
            href={SETTINGS_ROUTE}
            className="inline-block rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover"
          >
            Go to Settings
          </Link>
        </section>
      ) : (
        <>
          {shownPolls === null && <p className="text-sm text-danger">Couldn’t load your polls. Try again in a moment.</p>}
          {shownPolls?.length === 0 && (
            <p className="text-sm text-subtle">
              No polls yet. Start one from the Group tab under Game night in{' '}
              <Link href={APPS_CONDENSATE_ROUTE} className="underline hover:text-fg">
                Condensate
              </Link>
              .
            </p>
          )}
          {shownPolls && shownPolls.length > 0 && (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {shownPolls.map(poll => (
                <li key={poll.pollId}>
                  <Link
                    href={condensatePollPath(poll.pollId)}
                    className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-raised"
                  >
                    {poll.leader !== null ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={steamHeaderArt(poll.leader)}
                        alt=""
                        width={92}
                        height={43}
                        className="h-[43px] w-[92px] shrink-0 rounded object-cover"
                      />
                    ) : (
                      <div className="h-[43px] w-[92px] shrink-0 rounded bg-surface-raised" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm text-fg">{poll.title}</p>
                      <p className="truncate text-xs text-subtle">{pollSummary(poll, 'en-US')}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
