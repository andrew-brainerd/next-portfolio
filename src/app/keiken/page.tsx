import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getExperienceGroups, getExperiences } from '@/api/keiken';
import { NewGroupButton } from '@/components/keiken/NewGroupButton';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { KEIKEN_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { formatExperienceDate, groupCover, groupStats } from '@/utils/keiken';

export const metadata = { title: 'Keiken' };

export default async function KeikenPage() {
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(KEIKEN_ROUTE)}`);
  }

  const groups = (await getExperienceGroups()) ?? [];
  const withStats = await Promise.all(
    groups.map(async group => {
      const experiences = (await getExperiences(group.experienceGroupId)) ?? [];
      return { group, stats: groupStats(experiences), cover: groupCover(experiences) };
    })
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Keiken</h1>
          <p className="mt-1 text-muted">Things you’ve done together, and things you want to try.</p>
        </div>
        {groups.length > 0 && <NewGroupButton />}
      </header>

      {groups.length === 0 ? (
        <section className="mt-10 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <h2 className="font-oswald text-2xl text-fg">Make your first group</h2>
          <p className="mx-auto mt-2 mb-6 max-w-md text-muted">
            A group is a shared log, like “Date nights” or “Japan 2027”, with its own wishlist.
          </p>
          <NewGroupButton label="Create a group" />
        </section>
      ) : (
        <ul className="m-0 mt-8 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {withStats.map(({ group, stats, cover }) => (
            <li key={group.experienceGroupId}>
              <Link
                href={`${KEIKEN_ROUTE}/${group.experienceGroupId}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-link/60 hover:bg-surface-raised"
              >
                {cover && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-surface-raised">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cover}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-oswald text-2xl leading-tight text-fg group-hover:text-link">{group.name}</h2>
                    {group.members.length > 1 && (
                      <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-link">
                        Shared · {group.members.length}
                      </span>
                    )}
                  </div>
                  {group.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{group.description}</p>}
                  <p className="mt-4 text-sm text-fg">
                    <span className="font-semibold">{stats.done}</span> done ·{' '}
                    <span className="font-semibold">{stats.wishlist}</span> to try
                    {stats.averageRating !== null && <span className="text-muted"> · ★ {stats.averageRating}</span>}
                  </p>
                  {group.categories.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {group.categories.slice(0, 4).map(category => (
                        <span
                          key={category}
                          className="rounded-full bg-surface-raised px-2 py-0.5 text-xs text-muted group-hover:bg-surface"
                        >
                          {category}
                        </span>
                      ))}
                      {group.categories.length > 4 && (
                        <span className="px-1 py-0.5 text-xs text-subtle">+{group.categories.length - 4}</span>
                      )}
                    </div>
                  )}
                  <p className="mt-auto pt-4 text-xs text-subtle">
                    {stats.lastActivity
                      ? `Last added ${formatExperienceDate(stats.lastActivity.slice(0, 10))}`
                      : 'Nothing logged yet'}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
