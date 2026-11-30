'use client';

import Link from 'next/link';
import { usePodList } from '@/hooks/usePodList';
import { PrimaryButton } from '@/components/auth/AuthButtons';
import { PeapodIcon } from '@/components/icons/PeapodIcon';
import { PEAPOD_ROUTE } from '@/constants/routes';
import { memberName, podArtwork } from '@/utils/peapod';
import type { Pod, PodMember } from '@/types/peapod';

const GRID = 'm-0 mt-8 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 lg:grid-cols-4';
const MAX_AVATARS = 4;

interface PodListHeaderProps {
  action?: React.ReactNode;
}

const PodListHeader = ({ action }: PodListHeaderProps) => (
  <header className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold text-fg sm:text-4xl">Peapod</h1>
      <p className="mt-1 text-muted">Listen on Spotify together, with one shared queue.</p>
    </div>
    {action}
  </header>
);

interface PodArtworkProps {
  covers: string[];
}

// One cover fills the tile; four make a 2×2 mosaic
const PodArtwork = ({ covers }: PodArtworkProps) => {
  if (covers.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-accent-soft text-link">
        <PeapodIcon className="h-1/3 w-1/3" />
      </div>
    );
  }
  const shown = covers.length >= 4 ? covers.slice(0, 4) : covers.slice(0, 1);
  return (
    <div className={`grid h-full w-full ${shown.length === 4 ? 'grid-cols-2 grid-rows-2' : ''}`}>
      {shown.map(url => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={url}
          src={url}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ))}
    </div>
  );
};

interface AvatarStackProps {
  members: PodMember[];
  activeMembers: string[];
}

const AvatarStack = ({ members, activeMembers }: AvatarStackProps) => {
  const overflow = members.length - MAX_AVATARS;
  return (
    <div className="flex items-center">
      {members.slice(0, MAX_AVATARS).map(member => {
        const name = memberName(member);
        const active = activeMembers.includes(member.id);
        return (
          <span
            key={member.id}
            title={name}
            className={`-ml-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[0.65rem] font-bold ring-2 ring-surface first:ml-0 ${
              active ? 'bg-accent text-on-accent' : 'bg-surface-raised text-fg'
            }`}
          >
            {name[0]?.toUpperCase() ?? '?'}
          </span>
        );
      })}
      {overflow > 0 && (
        <span className="-ml-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-surface-raised text-[0.6rem] font-bold text-muted ring-2 ring-surface">
          +{overflow}
        </span>
      )}
    </div>
  );
};

interface PodCardProps {
  pod: Pod;
  isOwner: boolean;
}

const PodCard = ({ pod, isOwner }: PodCardProps) => {
  const listening = pod.activeMembers?.length ?? 0;
  const memberCount = pod.members.length;
  return (
    <Link
      href={`${PEAPOD_ROUTE}/${pod.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-link/60 hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface-raised">
        <PodArtwork covers={podArtwork(pod)} />
        {listening > 0 && (
          <span className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent shadow-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
            Live · {listening}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="truncate font-oswald text-lg leading-tight text-fg group-hover:text-link sm:text-xl">
            {pod.name || 'Untitled pod'}
          </h2>
          {isOwner && (
            <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-link">Yours</span>
          )}
        </div>
        <div className="mt-auto flex items-center gap-2">
          <AvatarStack members={pod.members} activeMembers={pod.activeMembers ?? []} />
          <span className="text-xs text-muted">
            {memberCount} {memberCount === 1 ? 'member' : 'members'}
          </span>
        </div>
      </div>
    </Link>
  );
};

export const PodListSkeleton = () => (
  <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
    <PodListHeader />
    <ul className={GRID} aria-busy="true" aria-label="Loading pods">
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="aspect-square w-full animate-pulse bg-surface-raised" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-2/3 animate-pulse rounded bg-surface-raised" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-surface-raised" />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export const PodList = () => {
  const { pods, profile, isLoading, isCreating, handleCreatePod } = usePodList();

  if (isLoading) return <PodListSkeleton />;

  const createButton = (label: string) => (
    <PrimaryButton type="button" className="!w-auto" disabled={isCreating} onClick={handleCreatePod}>
      {isCreating ? 'Creating…' : label}
    </PrimaryButton>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <PodListHeader action={pods.length > 0 && createButton('New pod')} />

      {pods.length === 0 ? (
        <section className="mt-10 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <PeapodIcon className="mx-auto h-12 w-12 text-link" />
          <h2 className="mt-4 font-oswald text-2xl text-fg">Start your first pod</h2>
          <p className="mx-auto mt-2 mb-6 max-w-md text-muted">
            A pod is a listening room. Invite friends, and everyone adds songs to the same queue.
          </p>
          {createButton('Create a pod')}
        </section>
      ) : (
        <ul className={GRID}>
          {pods.map(pod => (
            <li key={pod.id}>
              <PodCard pod={pod} isOwner={!!profile && pod.owner?.id === profile.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
