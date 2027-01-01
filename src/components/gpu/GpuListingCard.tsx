import { GpuFitBadge } from '@/components/gpu/GpuFitBadge';
import { SpeedBar } from '@/components/gpu/SpeedBar';
import type { GpuMatch } from '@/types/gpu';
import { formatDollars, timeLeft } from '@/utils/gpu';

interface GpuListingCardProps {
  match: GpuMatch;
  now: number;
}

export const GpuListingCard = ({ match: { listing, model, total, fit }, now }: GpuListingCardProps) => {
  const { seller, shipping } = listing;
  return (
    <a
      href={listing.url}
      target="_blank"
      rel="noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <div className="relative aspect-4/3 bg-surface-raised">
        {listing.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={listing.image} alt="" loading="lazy" className="size-full object-cover" />
        )}
        {listing.isAuction && (
          <span className="absolute top-2 left-2 rounded-md bg-surface px-2 py-1 text-sm font-medium text-fg shadow">
            {listing.bids} {listing.bids === 1 ? 'bid' : 'bids'}
            {listing.endsAt && `, ${timeLeft(listing.endsAt, now)}`}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-oswald text-3xl text-fg tabular-nums">{formatDollars(total)}</span>
          <span className="text-right text-sm text-muted">
            {shipping === null
              ? 'plus shipping'
              : shipping === 0
                ? 'free shipping'
                : `with ${formatDollars(shipping)} shipping`}
          </span>
        </div>
        {model && (
          <div>
            <p className="mb-1.5 flex justify-between text-sm text-muted">
              <span className="font-medium text-fg">{model.name}</span>
              {model.vram} GB
            </p>
            <SpeedBar speed={model.speed} />
          </div>
        )}
        <p className="line-clamp-2 text-sm text-fg group-hover:text-link" title={listing.title}>
          {listing.title}
        </p>
        {fit && <GpuFitBadge fit={fit} />}
        <p className="mt-auto pt-1 text-sm text-muted">
          {listing.condition}
          {listing.acceptsOffers && ', takes offers'}
          <br />
          {seller.feedbackPercent === null || seller.feedbackCount === 0
            ? 'New seller, no feedback'
            : `Seller ${seller.feedbackPercent}% positive (${seller.feedbackCount.toLocaleString('en-US')})`}
        </p>
      </div>
    </a>
  );
};
