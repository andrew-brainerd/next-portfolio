'use client';

import { useState } from 'react';

import type { StreamingOption, StreamingOptionType, WatchListItem, WatchStatus } from 'types/watch';
import { removeFromWatch, updateWatchItem } from 'api/watch';
import { ServiceLogo } from 'components/watch/ServiceLogo';
import { TrailerModal } from 'components/watch/TrailerModal';
import {
  WATCH_STATUS_LABELS,
  WATCH_STATUS_ORDER,
  formatLeavingDate,
  progressLabel,
  serviceLeavingDates,
  splitAvailability
} from 'utils/watch';

interface WatchDetailProps {
  item: WatchListItem;
  services: string[];
  // Applied to the library right away; the full list reloads in the background
  onPatched: (patch: Partial<WatchListItem>) => void;
  onSaved: () => void;
  onRemoved: () => void;
}

const TYPE_LABELS: Record<StreamingOptionType, string> = {
  subscription: 'Subscription',
  free: 'Free',
  rent: 'Rent',
  buy: 'Buy',
  addon: 'Add-on'
};

const optionDetail = (option: StreamingOption, leavingOn?: number) =>
  [
    option.type === 'addon' && option.addon ? `Add-on · ${option.addon.name}` : TYPE_LABELS[option.type],
    option.price?.formatted,
    option.quality?.toUpperCase(),
    leavingOn ? `Leaving ${formatLeavingDate(leavingOn)}` : null
  ]
    .filter(Boolean)
    .join(' · ');

interface OptionRowProps {
  option: StreamingOption;
  highlight: boolean;
  leavingOn?: number;
}

const OptionRow = ({ option, highlight, leavingOn }: OptionRowProps) => (
  <li>
    <a
      href={option.link}
      target="_blank"
      rel="noreferrer"
      className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
        highlight
          ? 'border-link/40 bg-accent-soft hover:border-link'
          : 'border-line bg-surface-raised hover:border-fg/30'
      }`}
    >
      <ServiceLogo service={option.service} size="md" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-fg">{option.service.name}</span>
        <span className={`block text-xs ${leavingOn ? 'text-warning' : 'text-muted'}`}>
          {optionDetail(option, leavingOn)}
        </span>
      </span>
      <span aria-hidden="true" className="text-sm text-muted">
        ↗
      </span>
    </a>
  </li>
);

// Everything about one title, in the side panel (watch spec W-D1)
export const WatchDetail = ({ item, services, onPatched, onSaved, onRemoved }: WatchDetailProps) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const media = item.media;
  const title = media?.title ?? item.id;
  const { primary, more } = splitAvailability(media?.streamingOptions ?? [], services);
  const progress = progressLabel(item);
  const leavingByService = serviceLeavingDates(item, services);
  const facts = [
    media?.showType === 'series' ? 'Series' : media?.showType === 'video' ? 'Video' : 'Movie',
    media?.year && media.lastAirYear && media.lastAirYear !== media.year
      ? `${media.year}–${media.lastAirYear}`
      : media?.year,
    media?.seasonCount ? `${media.seasonCount} season${media.seasonCount === 1 ? '' : 's'}` : null,
    media?.runtime ? `${media.runtime} min` : null,
    media?.rating ? `★ ${(media.rating / 10).toFixed(1)}` : null
  ].filter(Boolean);

  const mutate = async (run: () => Promise<{ ok: boolean; message?: string }>) => {
    setBusy(true);
    setError('');
    const result = await run();
    if (!result.ok) setError(result.message ?? 'Something went wrong.');
    setBusy(false);
    return result.ok;
  };

  // Shows the change at once and rolls it back if the save fails
  const patch = async (change: Partial<WatchListItem>) => {
    const previous = { status: item.status, favorite: item.favorite };
    onPatched(change);
    if (await mutate(() => updateWatchItem(item.id, change))) onSaved();
    else onPatched(previous);
  };

  const setStatus = (status: WatchStatus) => status !== item.status && patch({ status });
  const toggleFavorite = () => patch({ favorite: !item.favorite });
  const remove = async () => {
    if (await mutate(() => removeFromWatch(item.id))) onRemoved();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-4">
        {media?.poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.poster} alt="" className="w-28 shrink-0 self-start rounded-lg shadow-lg ring-1 ring-line" />
        )}
        <div className="min-w-0">
          <h3 className="font-oswald text-2xl leading-tight text-fg">{title}</h3>
          <p className="mt-1 text-sm text-muted">{facts.join(' · ')}</p>
          {progress && <p className="mt-1 text-sm text-fg">Up to {progress}</p>}
          {media?.genres?.length ? (
            <p className="mt-2 flex flex-wrap gap-1">
              {media.genres.slice(0, 4).map(genre => (
                <span key={genre.id} className="rounded-full bg-surface-raised px-2 py-0.5 text-xs text-muted">
                  {genre.name}
                </span>
              ))}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={busy}
              aria-pressed={!!item.favorite}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors disabled:opacity-50 ${
                item.favorite
                  ? 'border-warning/50 bg-warning/10 text-warning'
                  : 'border-line text-fg hover:border-fg/30'
              }`}
            >
              {item.favorite ? '★ Favorite' : '☆ Favorite'}
            </button>
            {media?.trailer && (
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:border-fg/30"
              >
                ▶ Trailer
              </button>
            )}
          </div>
        </div>
      </div>

      {media?.overview && <p className="text-sm leading-relaxed text-muted">{media.overview}</p>}

      <section>
        <h4 className="mb-2 text-xs uppercase tracking-wide text-subtle">Status</h4>
        <div
          role="radiogroup"
          aria-label="Status"
          className="grid grid-cols-4 gap-1 rounded-lg border border-line bg-canvas p-1"
        >
          {WATCH_STATUS_ORDER.map(status => (
            <button
              key={status}
              type="button"
              role="radio"
              aria-checked={item.status === status}
              disabled={busy}
              onClick={() => setStatus(status)}
              className={`cursor-pointer rounded-md py-1.5 text-xs transition-colors sm:text-sm ${
                item.status === status ? 'bg-accent-soft font-medium text-link' : 'text-muted hover:text-fg'
              }`}
            >
              {WATCH_STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h4 className="mb-2 text-xs uppercase tracking-wide text-subtle">Where to watch</h4>
        {primary.length === 0 && more.length === 0 ? (
          <p className="text-sm text-muted">No streaming options found right now.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {primary.map(option => (
              <OptionRow
                key={`p-${option.service.id}`}
                option={option}
                highlight
                leavingOn={leavingByService.get(option.service.id)}
              />
            ))}
            {primary.length === 0 && (
              <li className="text-sm text-muted">
                {services.length ? 'Not on your services.' : 'Set your services in Settings.'}
              </li>
            )}
          </ul>
        )}
        {more.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm text-link hover:underline">
              Other options ({more.length})
            </summary>
            <ul className="mt-2 flex flex-col gap-2">
              {more.map((option, index) => (
                <OptionRow
                  key={`m-${option.service.id}-${option.type}-${index}`}
                  option={option}
                  highlight={false}
                  leavingOn={option.expiresSoon ? option.expiresOn : undefined}
                />
              ))}
            </ul>
          </details>
        )}
      </section>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="border-t border-line pt-5">
        {confirmRemove ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="w-full text-sm text-fg">Remove “{title}” from your library?</p>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="cursor-pointer rounded-lg border border-danger px-3 py-1.5 text-sm text-danger hover:bg-danger/10 disabled:opacity-50"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemove(false)}
              className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-sm text-fg hover:border-fg/40"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmRemove(true)}
            className="cursor-pointer text-sm text-danger hover:underline"
          >
            Remove from library
          </button>
        )}
      </div>

      <TrailerModal isOpen={trailerOpen} onClose={() => setTrailerOpen(false)} title={title} trailer={media?.trailer} />
    </div>
  );
};
