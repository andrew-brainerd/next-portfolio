'use client';

import type { WatchListItem } from 'types/watch';
import { episodeCounts, nextEpisode, type Episode } from 'utils/watch';

interface EpisodeProgressProps {
  item: WatchListItem;
  busy: boolean;
  onProgress: (progress: Episode) => void;
  onComplete: () => void;
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

const selectClass =
  'cursor-pointer rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50';

// `progress` is the last episode watched (watch spec W-E2)
export const EpisodeProgress = ({ item, busy, onProgress, onComplete }: EpisodeProgressProps) => {
  const counts = episodeCounts(item);
  const progress = item.progress;
  const next = nextEpisode(progress, counts);
  const season = progress?.season ?? 1;
  const seasonOptions = range(Math.max(counts.length, season));
  // Without episode counts from the streaming data, leave room to keep counting
  const episodeOptions = range(counts[season - 1] || Math.max(progress?.episode ?? 0, 30));
  const inSeason = counts[season - 1];

  return (
    <section>
      <h4 className="mb-2 text-xs uppercase tracking-wide text-subtle">Progress</h4>
      <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised p-3">
        <p className="text-sm text-fg">
          {progress
            ? `Watched through S${progress.season} · E${progress.episode}${inSeason ? ` of ${inSeason}` : ''}`
            : 'Not started'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {next ? (
            <button
              type="button"
              onClick={() => onProgress(next)}
              disabled={busy}
              className="cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50"
            >
              ✓ Watched S{next.season} · E{next.episode}
            </button>
          ) : (
            item.status !== 'completed' && (
              <button
                type="button"
                onClick={onComplete}
                disabled={busy}
                className="cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50"
              >
                Finished the series? Mark completed
              </button>
            )
          )}
          <span className="ml-auto flex items-center gap-1 text-sm text-muted">
            <label className="sr-only" htmlFor={`season-${item.id}`}>
              Season
            </label>
            <select
              id={`season-${item.id}`}
              value={progress ? season : ''}
              disabled={busy}
              onChange={e => onProgress({ season: Number(e.target.value), episode: 1 })}
              className={selectClass}
            >
              {!progress && <option value="">Season</option>}
              {seasonOptions.map(option => (
                <option key={option} value={option}>
                  S{option}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor={`episode-${item.id}`}>
              Episode
            </label>
            <select
              id={`episode-${item.id}`}
              value={progress?.episode ?? ''}
              disabled={busy}
              onChange={e => onProgress({ season, episode: Number(e.target.value) })}
              className={selectClass}
            >
              {!progress && <option value="">Episode</option>}
              {episodeOptions.map(option => (
                <option key={option} value={option}>
                  E{option}
                </option>
              ))}
            </select>
          </span>
        </div>
      </div>
    </section>
  );
};
