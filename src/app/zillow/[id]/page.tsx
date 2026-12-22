import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { getZillowFavorites, getZillowProperties, getZillowResearch, getZillowWorkAddress } from '@/api/zillow';
import { BackToHomes } from '@/components/zillow/BackToHomes';
import { BriefView } from '@/components/zillow/BriefView';
import { DescriptionView } from '@/components/zillow/DescriptionView';
import { FavoriteTags } from '@/components/zillow/FavoriteTags';
import { FactList } from '@/components/zillow/FactList';
import { ListingTags } from '@/components/zillow/ListingTags';
import { PropertyActions } from '@/components/zillow/PropertyActions';
import { PropertyGallery } from '@/components/zillow/PropertyGallery';
import { RankControl } from '@/components/zillow/RankControl';
import { ResearchView } from '@/components/zillow/ResearchView';
import { TOKEN_COOKIE } from '@/constants/authentication';
import type { ZillowFavorites } from '@/types/zillow';
import { ZILLOW_RANKING_ENABLED } from '@/constants/zillow';
import {
  buildingLabel,
  formatCommute,
  formatRent,
  getListingPhotos,
  hasStreetAddress,
  listingFacts,
  listingTags,
  parseListingNumber,
  recordFacts,
  shortAddress
} from '@/utils/zillow';
import { appleMapsLink, directionsLinks } from '@/utils/zillowTour';

// Ask Google waits on Gemini
export const maxDuration = 30;

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

const findProperty = async (id: string) =>
  (await getZillowProperties())?.find(property => property.id === id && property.monthlyRent);

export const generateMetadata = async ({ params }: PropertyPageProps): Promise<Metadata> => {
  const property = await findProperty((await params).id);
  return { title: property ? shortAddress(property.address) : 'Home not found' };
};

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params;
  const isLoggedIn = !!(await cookies()).get(TOKEN_COOKIE)?.value;
  const [found, isMember] = await Promise.all([
    findProperty(id),
    isLoggedIn ? isWeddingAdmin().catch(() => false) : false
  ]);
  if (!found) notFound();

  const [researchMap, workAddress, favorites] = isMember
    ? await Promise.all([getZillowResearch().catch(() => undefined), getZillowWorkAddress(), getZillowFavorites()])
    : [undefined, null, {} as ZillowFavorites];
  const property = { ...found, favorites: favorites[found.address] ?? [] };
  const research = researchMap?.[id];
  const brief = research?.brief ?? null;
  const stats = [
    { value: parseListingNumber(property.beds), unit: 'bd' },
    { value: parseListingNumber(property.baths), unit: 'ba' },
    { value: parseListingNumber(property.sqft), unit: 'sqft' }
  ].filter(stat => stat.value !== null);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-24 sm:px-6 sm:pt-8">
      <BackToHomes />
      <header className="mt-3 mb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="font-oswald text-3xl text-fg sm:text-4xl">{shortAddress(property.address)}</h1>
          {ZILLOW_RANKING_ENABLED &&
            (isLoggedIn ? (
              <RankControl address={property.address} rank={property.rank} />
            ) : (
              property.rank != null && (
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-on-accent">
                  #{property.rank}
                </span>
              )
            ))}
        </div>
        {property.building?.floorPlan && <p className="mt-1 text-muted">{buildingLabel(property.building, true)}</p>}
        <p className="mt-2 text-fg">
          <strong className="text-2xl">{formatRent(property.monthlyRent || property.price)}</strong>
          <span className="text-muted">/mo</span>
          {stats.map(stat => (
            <span key={stat.unit} className="ml-3">
              <strong>{stat.value?.toLocaleString('en-US')}</strong> {stat.unit}
            </span>
          ))}
        </p>
        {property.commute && (
          <p className="mt-1 text-muted">
            {formatCommute(property.commute)} to work
            {property.commute.rushSeconds != null && (
              <span className="text-subtle"> (no traffic to 8 AM rush hour)</span>
            )}
            {workAddress && hasStreetAddress(property.address) && (
              <>
                {' · '}
                <a
                  href={appleMapsLink(property.address, workAddress)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link hover:underline"
                >
                  Apple Maps ↗
                </a>
                {' · '}
                <a
                  href={directionsLinks([property.address, workAddress])[0]}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link hover:underline"
                >
                  Google Maps ↗
                </a>
              </>
            )}
          </p>
        )}
        <div className="mt-4 mb-5 flex flex-col gap-2">
          <FavoriteTags tags={property.favorites} />
          <ListingTags tags={listingTags(property)} />
        </div>
        <PropertyActions property={property} canAskGoogle={isMember} />
      </header>

      <PropertyGallery
        photos={getListingPhotos(property, Infinity, isMember)}
        hidden={property.hiddenPhotos ?? []}
        address={property.address}
        canHide={isMember}
      />
      {brief && (
        <div className="mt-8">
          <BriefView property={property} brief={brief} />
        </div>
      )}

      <details open={!brief} className="group mt-8 rounded-xl border border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-oswald text-2xl text-fg [&::-webkit-details-marker]:hidden">
          All the details
          <svg
            className="h-5 w-5 text-muted transition-transform group-open:rotate-180"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </summary>
        <div className="space-y-8 border-t border-line p-5">
          <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
            <div className="min-w-0">
              <DescriptionView property={property} />
            </div>
            <div className="min-w-0 space-y-8">
              <FactList title="Listing" facts={listingFacts(property)} />
              {property.amenities?.length > 0 && (
                <section>
                  <h2 className="mb-3 font-oswald text-2xl text-fg">Amenities</h2>
                  <ul className="flex flex-wrap gap-2">
                    {property.amenities.map(amenity => (
                      <li key={amenity} className="rounded-full border border-line px-3 py-1 text-sm text-fg">
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {research && <FactList title="Public records" facts={recordFacts(research.records)} />}
            </div>
          </div>
          {isMember &&
            (research ? (
              <ResearchView research={research} />
            ) : (
              <p className="text-muted">No research for this home yet.</p>
            ))}
        </div>
      </details>
    </div>
  );
}
