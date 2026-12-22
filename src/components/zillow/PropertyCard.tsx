'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ZillowProperty } from '@/types/zillow';
import { Button } from '@/components/Button';
import { CompareToggle } from '@/components/zillow/CompareToggle';
import { FavoriteTags } from '@/components/zillow/FavoriteTags';
import { FavoritesButton } from '@/components/zillow/FavoritesButton';
import { HideButton } from '@/components/zillow/HideButton';
import { ListingTags } from '@/components/zillow/ListingTags';
import { RankControl } from '@/components/zillow/RankControl';
import { zillowPropertyRoute } from '@/constants/routes';
import { ZILLOW_RANKING_ENABLED } from '@/constants/zillow';
import { useZillowCardOption } from '@/hooks/useZillowCardOption';
import {
  buildingLabel,
  cardPhoto,
  formatAvailability,
  COMMUTE_RANGE_HINT,
  formatCommuteTime,
  formatDrive,
  formatMiles,
  formatRent,
  getListingPhotos,
  hasListingValue,
  hasStreetAddress,
  listingTags,
  parseListingNumber,
  shortAddress
} from '@/utils/zillow';

interface PropertyCardProps {
  property: ZillowProperty;
  eager?: boolean;
  // Shown when the card answers a question: its place and why it was picked
  place?: number;
  reason?: string;
  onAskGoogle?: (property: ZillowProperty) => void;
  // Signed in: the rank chip can be set from the card
  canRank?: boolean;
  // A member: the card can put the home on the hidden list
  canHide?: boolean;
}

const BagIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1 13H7L6 7zm3 0V6a3 3 0 0 1 6 0v1" />
  </svg>
);

const CarIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M5 17h14M5 17a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0m6 0a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0M3 17v-4l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4M3 13h18"
    />
  </svg>
);

interface ChevronIconProps {
  direction: 'left' | 'right';
}

const ChevronIcon = ({ direction }: ChevronIconProps) => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d={direction === 'left' ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6'} />
  </svg>
);

export const PropertyCard = ({
  property,
  eager = false,
  place,
  reason,
  onAskGoogle,
  canRank = false,
  canHide = false
}: PropertyCardProps) => {
  const photos = getListingPhotos(property);
  const [photoIndex, setPhotoIndex] = useState(0);

  const facts = [
    { value: parseListingNumber(property.beds), unit: 'bd' },
    { value: parseListingNumber(property.baths), unit: 'ba' },
    { value: parseListingNumber(property.sqft), unit: 'sqft' }
  ].filter((fact): fact is { value: number; unit: string } => fact.value !== null);
  const rent = property.monthlyRent || property.price;
  const building = buildingLabel(property.building);
  const availability = formatAvailability(property.availableDate);
  const [showTags] = useZillowCardOption('tags');
  const [showCompare] = useZillowCardOption('compare');
  const [showDistance] = useZillowCardOption('distance');
  const [showWholeFoods] = useZillowCardOption('wholeFoods');
  const canAskGoogle = !!onAskGoogle && hasStreetAddress(property.address);
  // The photo already shows when it's available
  const tags = showTags ? listingTags(property).filter(tag => tag.icon !== 'calendar') : [];

  const showPhoto = (step: number) => setPhotoIndex(index => (index + step + photos.length) % photos.length);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-lg transition-shadow hover:shadow-2xl">
      <div className="relative aspect-[4/3] bg-surface-raised">
        {photos.length > 0 ? (
          <Image
            src={cardPhoto(photos[photoIndex])}
            alt={`${property.address} photo ${photoIndex + 1}`}
            fill
            loading={eager ? 'eager' : undefined}
            sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">No photos</div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {place !== undefined && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-on-accent shadow">#{place}</span>
          )}
          {ZILLOW_RANKING_ENABLED && canRank && <RankControl address={property.address} rank={property.rank} />}
          {ZILLOW_RANKING_ENABLED && !canRank && property.rank != null && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-on-accent shadow">
              #{property.rank}
            </span>
          )}
          {availability && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-neutral-800 shadow">
              {availability}
            </span>
          )}
        </div>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => showPhoto(-1)}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronIcon direction="left" />
            </button>
            <button
              type="button"
              onClick={() => showPhoto(1)}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronIcon direction="right" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
              {photoIndex + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {reason && <p className="border-l-2 border-accent pl-3 text-sm text-fg">{reason}</p>}
        <p className="text-2xl font-bold text-fg">
          {formatRent(rent)}
          {/\/mo/.test(rent) && <span className="text-base font-medium text-muted">/mo</span>}
        </p>

        <p className="text-sm text-fg">
          {facts.map((fact, i) => (
            <span key={fact.unit}>
              {i > 0 && <span className="mx-1.5 text-subtle">|</span>}
              <strong>{fact.value.toLocaleString('en-US')}</strong> {fact.unit}
            </span>
          ))}
          {hasListingValue(property.propertyType) && <span className="text-muted"> · {property.propertyType}</span>}
        </p>

        <p className="truncate text-sm text-muted" title={property.address}>
          {/* Stretched over the card; the controls below sit above it */}
          <Link
            href={zillowPropertyRoute(property.id)}
            className="after:absolute after:inset-0 after:rounded-xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-focus"
          >
            {shortAddress(property.address)}
          </Link>
        </p>
        {building && <p className="-mt-1 truncate text-xs text-subtle">{building}</p>}

        {showDistance &&
          (property.commute ? (
            <div className="flex items-center gap-2 rounded-lg bg-accent-soft px-3 py-2 text-sm text-link">
              <CarIcon />
              <span title={COMMUTE_RANGE_HINT}>
                <span className="font-semibold">{formatCommuteTime(property.commute)}</span> ·{' '}
                {formatMiles(property.commute.distanceMeters)} to work
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-surface-raised px-3 py-2 text-sm text-muted">
              <CarIcon />
              <span>Commute unavailable</span>
            </div>
          ))}
        {showWholeFoods && property.wholeFoods && (
          <div className="flex items-center gap-2 rounded-lg bg-surface-raised px-3 py-2 text-sm text-fg">
            <BagIcon />
            <span>
              <span className="font-semibold">{formatDrive(property.wholeFoods)}</span> to Whole Foods
            </span>
          </div>
        )}

        <FavoriteTags tags={showTags ? (property.favorites ?? []) : []} size="sm" />
        <ListingTags tags={tags} size="sm" />

        {(showCompare || canAskGoogle || canHide) && (
          <div className="relative z-10 flex flex-wrap gap-2 self-start">
            {showCompare && <CompareToggle id={property.id} address={property.address} />}
            {canAskGoogle && (
              <Button variant="secondary" size="sm" onClick={() => onAskGoogle(property)}>
                Ask Google
              </Button>
            )}
            {canHide && <FavoritesButton property={property} />}
            {canHide && <HideButton property={property} />}
          </div>
        )}

        <a
          href={property.link}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 mt-auto inline-flex items-center gap-1 self-start pt-2 text-sm font-semibold text-link underline hover:opacity-80"
        >
          View on Zillow
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
            />
          </svg>
        </a>
      </div>
    </article>
  );
};
