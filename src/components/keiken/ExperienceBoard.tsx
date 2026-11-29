'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { PrimaryButton } from '@/components/auth/AuthButtons';
import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { Chip } from '@/components/keiken/Chips';
import { ExperienceCard } from '@/components/keiken/ExperienceCard';
import { ExperienceDetail } from '@/components/keiken/ExperienceDetail';
import { ExperienceForm } from '@/components/keiken/ExperienceForm';
import { GroupForm } from '@/components/keiken/GroupForm';
import { MembersSection } from '@/components/keiken/MembersSection';
import { UserAvatar } from '@/components/UserAvatar';
import { SidePanel } from '@/components/keiken/SidePanel';
import { KEIKEN_ROUTE } from '@/constants/routes';
import type { Experience, ExperienceGroup, ExperienceSort, ExperienceStatus, GroupMember } from '@/types/keiken';
import { filterExperiences, groupStats, pickRandom, sortExperiences } from '@/utils/keiken';

type Panel =
  | { kind: 'add'; status: ExperienceStatus }
  | { kind: 'view'; id: string }
  | { kind: 'edit'; id: string; status?: ExperienceStatus }
  | { kind: 'group' }
  | { kind: 'pick'; id: string | null };

interface ExperienceBoardProps {
  group: ExperienceGroup;
  experiences: Experience[];
  members: GroupMember[];
  uid: string | undefined;
}

const SORTS: { value: ExperienceSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'title', label: 'A–Z' }
];

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-line bg-surface px-4 py-3">
    <dt className="text-xs uppercase tracking-wide text-subtle">{label}</dt>
    <dd className="mt-1 truncate font-oswald text-xl text-fg">{value}</dd>
  </div>
);

// A group's page: stats, Done / Want to try tabs, filters and a side panel for everything else (keiken spec FR-07…FR-10)
export const ExperienceBoard = ({
  group: initialGroup,
  experiences: initialExperiences,
  members,
  uid
}: ExperienceBoardProps) => {
  const isCreator = initialGroup.createdBy === uid;
  const router = useRouter();
  const [group, setGroup] = useState(initialGroup);
  const [experiences, setExperiences] = useState(initialExperiences);
  const [tab, setTab] = useState<ExperienceStatus>('done');
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ExperienceSort>('newest');
  const [panel, setPanel] = useState<Panel | null>(null);

  const stats = useMemo(() => groupStats(experiences), [experiences]);
  const shown = useMemo(
    () => sortExperiences(filterExperiences(experiences, { status: tab, category, query }), sort),
    [experiences, tab, category, query, sort]
  );
  const tabTotal = tab === 'done' ? stats.done : stats.wishlist;
  const usedCategories = useMemo(
    () => group.categories.filter(item => experiences.some(e => e.status === tab && e.category === item)),
    [group.categories, experiences, tab]
  );
  const current = panel && 'id' in panel ? experiences.find(e => e.experienceId === panel.id) : undefined;
  // Pick for us draws from the wishlist, narrowed by the category chip if one is selected
  const pickPool = useMemo(
    () => filterExperiences(experiences, { status: 'wishlist', category, query: '' }),
    [experiences, category]
  );
  const pick = () =>
    setPanel({
      kind: 'pick',
      id: pickRandom(pickPool, panel?.kind === 'pick' ? panel.id : null)?.experienceId ?? null
    });

  const closePanel = useCallback(() => setPanel(null), []);

  const upsert = (saved: Experience) => {
    setExperiences(list =>
      list.some(e => e.experienceId === saved.experienceId)
        ? list.map(e => (e.experienceId === saved.experienceId ? saved : e))
        : [saved, ...list]
    );
    setTab(saved.status);
    setPanel({ kind: 'view', id: saved.experienceId });
    router.refresh();
  };

  const removeCurrent = () => {
    if (!current) return;
    setExperiences(list => list.filter(e => e.experienceId !== current.experienceId));
    setPanel(null);
    router.refresh();
  };

  const panelTitle = !panel
    ? ''
    : panel.kind === 'group'
      ? 'Group settings'
      : panel.kind === 'pick'
        ? 'Pick for us'
        : panel.kind === 'add'
          ? panel.status === 'done'
            ? 'Log an experience'
            : 'Add to wishlist'
          : panel.kind === 'edit'
            ? panel.status === 'done' && current?.status === 'wishlist'
              ? 'Mark as done'
              : 'Edit'
            : (current?.title ?? '');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href={KEIKEN_ROUTE} className="text-sm text-muted hover:text-fg">
        ← Keiken
      </Link>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">{group.name}</h1>
          {group.description && <p className="mt-1 text-muted">{group.description}</p>}
          {members.length > 1 && (
            <button
              type="button"
              onClick={() => setPanel({ kind: 'group' })}
              className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-muted hover:text-fg"
            >
              <span className="flex -space-x-2">
                {members.slice(0, 4).map(member => (
                  <UserAvatar
                    key={member.uid}
                    photoURL={member.photoURL}
                    displayName={member.name}
                    size={28}
                    className="ring-2 ring-canvas"
                  />
                ))}
              </span>
              Shared with{' '}
              {members
                .filter(member => member.uid !== uid)
                .map(member => member.name)
                .join(', ')}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanel({ kind: 'group' })}
            aria-label="Group settings"
            title="Group settings"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-muted hover:text-fg"
          >
            <SettingsIcon className="h-5 w-5 fill-current" />
          </button>
          <PrimaryButton type="button" className="!w-auto px-4" onClick={() => setPanel({ kind: 'add', status: tab })}>
            {tab === 'done' ? '+ Log experience' : '+ Add to wishlist'}
          </PrimaryButton>
        </div>
      </header>

      {experiences.length === 0 ? (
        <section className="mt-10 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <h2 className="font-oswald text-2xl text-fg">Start your log</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Keep track of places you’ve been and things you’ve done together, and build a list of what to try next.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <PrimaryButton
              type="button"
              className="!w-auto px-5"
              onClick={() => setPanel({ kind: 'add', status: 'done' })}
            >
              Log something you did
            </PrimaryButton>
            <button
              type="button"
              onClick={() => setPanel({ kind: 'add', status: 'wishlist' })}
              className="cursor-pointer rounded-lg border border-line px-5 py-2.5 text-sm font-medium text-fg hover:border-fg/30"
            >
              Add something to try
            </button>
          </div>
        </section>
      ) : (
        <>
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Done" value={String(stats.done)} />
            <Stat label="Want to try" value={String(stats.wishlist)} />
            <Stat label="Avg rating" value={stats.averageRating !== null ? `★ ${stats.averageRating}` : '—'} />
            <Stat label="Top category" value={stats.topCategory ?? '—'} />
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line" role="tablist">
            {(['done', 'wishlist'] as const).map(value => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => {
                  setTab(value);
                  setCategory(null);
                }}
                className={`-mb-px cursor-pointer border-b-2 pb-2 font-oswald text-lg transition-colors ${
                  tab === value ? 'border-link text-fg' : 'border-transparent text-muted hover:text-fg'
                }`}
              >
                {value === 'done' ? 'Done' : 'Want to try'}{' '}
                <span className="text-sm text-subtle">{value === 'done' ? stats.done : stats.wishlist}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search experiences"
              className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-fg placeholder:text-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:w-56"
            />
            {usedCategories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                <Chip selected={category === null} onClick={() => setCategory(null)}>
                  All
                </Chip>
                {usedCategories.map(item => (
                  <Chip
                    key={item}
                    selected={category === item}
                    onClick={() => setCategory(category === item ? null : item)}
                  >
                    {item}
                  </Chip>
                ))}
              </div>
            )}
            {tab === 'wishlist' && pickPool.length > 1 && (
              <button
                type="button"
                onClick={pick}
                className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-fg hover:border-link/60 sm:ml-auto"
              >
                🎲 Pick for us
              </button>
            )}
            <label
              className={`flex items-center gap-2 text-sm text-muted ${tab === 'wishlist' && pickPool.length > 1 ? '' : 'sm:ml-auto'}`}
            >
              Sort
              <select
                value={sort}
                onChange={e => setSort(e.target.value as ExperienceSort)}
                className="cursor-pointer rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {SORTS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {shown.length > 0 ? (
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(experience => (
                <li key={experience.experienceId}>
                  <ExperienceCard
                    experience={experience}
                    onOpen={() => setPanel({ kind: 'view', id: experience.experienceId })}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-line px-6 py-10 text-center">
              {tabTotal === 0 ? (
                <>
                  <p className="text-muted">
                    {tab === 'done' ? 'Nothing logged yet.' : 'Your wishlist is empty. What do you want to try next?'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPanel({ kind: 'add', status: tab })}
                    className="mt-3 cursor-pointer text-sm font-medium text-link hover:underline"
                  >
                    {tab === 'done' ? 'Log an experience' : 'Add to wishlist'}
                  </button>
                </>
              ) : (
                <p className="text-muted">No matches. Try a different search or category.</p>
              )}
            </div>
          )}
        </>
      )}

      <SidePanel open={!!panel} title={panelTitle} onClose={closePanel}>
        {panel?.kind === 'group' && (
          <GroupForm
            group={group}
            canDelete={isCreator}
            onSaved={saved => {
              setGroup(saved);
              setPanel(null);
              router.refresh();
            }}
            onDeleted={() => router.push(KEIKEN_ROUTE)}
          />
        )}
        {panel?.kind === 'group' && (
          <div className="mt-8 border-t border-line pt-6">
            <MembersSection group={group} uid={uid} onLeft={() => router.push(KEIKEN_ROUTE)} />
          </div>
        )}
        {panel?.kind === 'pick' && current && (
          <div className="flex flex-col gap-5 text-center">
            <p className="text-sm text-muted">{category ? `From your ${category} wishlist` : 'From your wishlist'}</p>
            <div className="rounded-2xl border border-line bg-surface-raised px-5 py-8">
              <p className="font-oswald text-3xl leading-tight text-fg">{current.title}</p>
              {(current.category || current.location) && (
                <p className="mt-2 text-sm text-muted">
                  {[current.category, current.location].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
            <PrimaryButton type="button" onClick={() => setPanel({ kind: 'view', id: current.experienceId })}>
              Let’s do it
            </PrimaryButton>
            <button
              type="button"
              onClick={pick}
              className="w-full cursor-pointer rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-fg hover:border-fg/30"
            >
              Pick again
            </button>
          </div>
        )}
        {panel?.kind === 'add' && (
          <ExperienceForm
            groupId={group.experienceGroupId}
            categories={group.categories}
            initialStatus={panel.status}
            onSaved={upsert}
            uid={uid}
            shared={members.length > 1}
          />
        )}
        {panel?.kind === 'edit' && current && (
          <ExperienceForm
            key={`${current.experienceId}-${panel.status ?? ''}`}
            groupId={group.experienceGroupId}
            categories={group.categories}
            experience={current}
            uid={uid}
            shared={members.length > 1}
            initialStatus={panel.status}
            onSaved={upsert}
          />
        )}
        {panel?.kind === 'view' && current && (
          <ExperienceDetail
            experience={current}
            onEdit={() => setPanel({ kind: 'edit', id: current.experienceId })}
            onMarkDone={() => setPanel({ kind: 'edit', id: current.experienceId, status: 'done' })}
            onDeleted={removeCurrent}
            members={members}
            onUpdated={updated =>
              setExperiences(list => list.map(e => (e.experienceId === updated.experienceId ? updated : e)))
            }
          />
        )}
      </SidePanel>
    </div>
  );
};
