'use client';

import { useState } from 'react';

import type { WatchListItem, WatchStatus } from 'types/watch';
import { removeFromWatch, updateWatchItem } from 'api/watch';
import { WATCH_STATUS_LABELS, WATCH_STATUS_ORDER, hasLeavingSoon, splitAvailability } from 'utils/watch';
import { MoreOptionsModal } from 'components/watch/MoreOptionsModal';
import { TrailerModal } from 'components/watch/TrailerModal';

interface WatchCardProps {
  item: WatchListItem;
  services: string[];
  onChanged: () => void | Promise<void>;
}

export const WatchCard = ({ item, services, onChanged }: WatchCardProps) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const media = item.media;
  const { primary, more } = splitAvailability(media?.streamingOptions ?? [], services);

  const changeStatus = async (status: WatchStatus) => {
    if (status === item.status) return;
    setBusy(true);
    try {
      await updateWatchItem(item.id, { status });
      await onChanged();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await removeFromWatch(item.id);
      await onChanged();
    } finally {
      setBusy(false);
    }
  };

  const toggleFavorite = async () => {
    setBusy(true);
    try {
      await updateWatchItem(item.id, { favorite: !item.favorite });
      await onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex gap-3 p-3">
        {media?.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.poster} alt={media.title} className="h-28 w-20 shrink-0 rounded object-cover" />
        ) : (
          <div className="h-28 w-20 shrink-0 rounded bg-surface-raised" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight text-fg">{media?.title ?? item.id}</h3>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleFavorite}
                disabled={busy}
                aria-label={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
                title={item.favorite ? 'Favorited' : 'Add to favorites'}
                className={`leading-none transition-colors disabled:opacity-50 ${
                  item.favorite ? 'text-warning' : 'text-subtle hover:text-warning'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill={item.favorite ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                >
                  <path d="M12 2.5l2.9 6.06 6.6.62-4.98 4.4 1.46 6.48L12 16.9l-5.98 3.16 1.46-6.48L2.5 9.18l6.6-.62L12 2.5z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                aria-label="Remove from library"
                className="text-lg leading-none text-subtle hover:text-danger disabled:opacity-50"
              >
                ×
              </button>
            </div>
          </div>

          <p className="mt-0.5 text-xs text-muted">
            {media?.showType === 'series' ? 'Series' : media?.showType === 'video' ? 'Video' : 'Movie'}
            {media?.year ? ` · ${media.year}` : ''}
            {hasLeavingSoon(primary) && (
              <span className="ml-2 rounded bg-warning/15 px-1.5 py-0.5 text-warning">Leaving soon</span>
            )}
          </p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {primary.length > 0 ? (
              primary.map(option => (
                <a
                  key={option.service.id}
                  href={option.link}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded bg-accent px-2 py-1 text-xs text-on-accent transition-colors hover:bg-accent-hover"
                >
                  ▶ {option.service.name}
                </a>
              ))
            ) : (
              <span className="text-xs text-subtle">
                {services.length > 0 ? 'Not on your services' : 'Set your services'}
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            {media?.trailer && (
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="text-xs text-muted underline hover:text-fg"
              >
                Trailer
              </button>
            )}
            {more.length > 0 && (
              <button
                type="button"
                onClick={() => setMoreOpen(true)}
                className="text-xs text-muted underline hover:text-fg"
              >
                More options ({more.length})
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-2 border-t border-line px-3 py-2">
        <label className="text-xs text-subtle" htmlFor={`status-${item.id}`}>
          Status
        </label>
        <select
          id={`status-${item.id}`}
          value={item.status}
          disabled={busy}
          onChange={e => changeStatus(e.target.value as WatchStatus)}
          className="rounded border border-line bg-surface-raised px-2 py-1 text-xs text-fg disabled:opacity-50"
        >
          {WATCH_STATUS_ORDER.map(status => (
            <option key={status} value={status}>
              {WATCH_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <MoreOptionsModal isOpen={moreOpen} onClose={() => setMoreOpen(false)} title={media?.title ?? ''} options={more} />
      <TrailerModal isOpen={trailerOpen} onClose={() => setTrailerOpen(false)} title={media?.title ?? ''} trailer={media?.trailer} />
    </div>
  );
};
