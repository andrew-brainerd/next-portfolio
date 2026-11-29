import type { WatchListItem } from 'types/watch';
import { ServiceLogo } from 'components/watch/ServiceLogo';
import { formatLeavingDate, leavingDate, progressLabel, splitAvailability } from 'utils/watch';

interface WatchPosterProps {
  item: WatchListItem;
  services: string[];
  onOpen: () => void;
}

const MAX_LOGOS = 3;

const kindLabel = (item: WatchListItem) =>
  item.media?.showType === 'series' ? 'Series' : item.media?.showType === 'video' ? 'Video' : 'Movie';

// A 2:3 poster tile: title over a bottom gradient, where-to-watch logos, and leaving / favorite / progress badges
export const WatchPoster = ({ item, services, onOpen }: WatchPosterProps) => {
  const media = item.media;
  const title = media?.title ?? item.id;
  const { primary } = splitAvailability(media?.streamingOptions ?? [], services);
  const leaving = leavingDate(item, services);
  const progress = progressLabel(item);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-lg bg-surface-raised text-left shadow-lg shadow-black/30 ring-1 ring-line transition duration-200 hover:-translate-y-1 hover:ring-link/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      {media?.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent to-accent-soft font-oswald text-5xl text-on-accent">
          {title.charAt(0)}
        </span>
      )}

      <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-2">
        <div className="flex flex-col items-start gap-1">
          {leaving !== null && (
            <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-semibold text-black shadow">
              Leaving {formatLeavingDate(leaving)}
            </span>
          )}
          {progress && (
            <span className="rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white shadow">
              {progress}
            </span>
          )}
        </div>
        {item.favorite && (
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-warning shadow"
            title="Favorite"
          >
            ★<span className="sr-only">Favorite</span>
          </span>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-3 pt-14 text-white">
        <span className="line-clamp-2 font-oswald text-base leading-tight sm:text-lg">{title}</span>
        <span className="mt-0.5 block text-xs text-white/75">
          {kindLabel(item)}
          {media?.year ? ` · ${media.year}` : ''}
        </span>
        {primary.length > 0 && (
          <span className="mt-2 flex items-center gap-1">
            {primary.slice(0, MAX_LOGOS).map(option => (
              <ServiceLogo key={option.service.id} service={option.service} />
            ))}
            {primary.length > MAX_LOGOS && <span className="text-xs text-white/75">+{primary.length - MAX_LOGOS}</span>}
          </span>
        )}
      </div>
    </button>
  );
};
