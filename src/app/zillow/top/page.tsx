import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { getZillowFavorites, getZillowProperties, getZillowResearch } from '@/api/zillow';
import { CompareTable } from '@/components/zillow/CompareTable';
import { FavoriteTags } from '@/components/zillow/FavoriteTags';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { ZILLOW_ROUTE, zillowPropertyRoute } from '@/constants/routes';
import { ZILLOW_PROS_CONS } from '@/constants/zillowProsCons';
import type { ZillowFavorites, ZillowProperty, ZillowProsCons } from '@/types/zillow';
import {
  COMMUTE_RANGE_HINT,
  compareRows,
  formatAvailability,
  formatCommute,
  formatDrive,
  formatRent,
  ourTop,
  shortAddress
} from '@/utils/zillow';

export const metadata: Metadata = { title: 'Our top 2' };

const TOP_COUNT = 2;

interface ProsConsListProps {
  title: string;
  points: string[];
  tone: 'pro' | 'con';
}

const ProsConsList = ({ title, points, tone }: ProsConsListProps) => (
  <div>
    <h3 className={`text-sm font-semibold ${tone === 'pro' ? 'text-success' : 'text-danger'}`}>{title}</h3>
    <ul className="mt-1 flex flex-col gap-1 text-sm text-fg">
      {points.map(point => (
        <li key={point} className="flex gap-2">
          <span aria-hidden className={`shrink-0 font-bold ${tone === 'pro' ? 'text-success' : 'text-danger'}`}>
            {tone === 'pro' ? '+' : '−'}
          </span>
          {point}
        </li>
      ))}
    </ul>
  </div>
);

interface TopHomeProps {
  property: ZillowProperty;
  prosCons?: ZillowProsCons;
}

const TopHome = ({ property, prosCons }: TopHomeProps) => {
  const rent = property.monthlyRent || property.price;
  const facts = [
    property.beds != null && `${property.beds} bd`,
    property.baths != null && `${property.baths} ba`,
    property.sqft != null && `${property.sqft.toLocaleString('en-US')} sqft`
  ].filter(Boolean);
  const availability = formatAvailability(property.availableDate);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <Link href={zillowPropertyRoute(property.id)} className="relative block aspect-[4/3] bg-surface-raised">
        {property.image && (
          <Image src={property.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent shadow">
          #{property.rank}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <Link
            href={zillowPropertyRoute(property.id)}
            className="font-oswald text-2xl text-link hover:underline"
            title={property.address}
          >
            {shortAddress(property.address)}
          </Link>
          <p className="mt-1 text-fg">
            <span className="text-xl font-bold">{formatRent(rent)}</span>
            {facts.length > 0 && <span className="text-muted"> · {facts.join(' · ')}</span>}
          </p>
          {availability && <p className="text-sm text-muted">{availability}</p>}
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">Work</dt>
          <dd className="text-fg">
            {property.commute ? <span title={COMMUTE_RANGE_HINT}>{formatCommute(property.commute)}</span> : '—'}
          </dd>
          <dt className="text-muted">Whole Foods</dt>
          <dd className="text-fg">{property.wholeFoods ? formatDrive(property.wholeFoods) : '—'}</dd>
        </dl>
        <FavoriteTags tags={property.favorites ?? []} size="sm" />
        {prosCons && (
          <div className="flex flex-col gap-3 border-t border-line pt-3">
            <ProsConsList title="Pros" points={prosCons.pros} tone="pro" />
            <ProsConsList title="Cons" points={prosCons.cons} tone="con" />
          </div>
        )}
        {property.link && (
          <a
            href={property.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto self-start text-sm font-medium text-link hover:underline"
          >
            View on Zillow ↗
          </a>
        )}
      </div>
    </article>
  );
};

export default async function TopHomesPage() {
  const isLoggedIn = !!(await cookies()).get(TOKEN_COOKIE)?.value;
  const [all, isMember] = await Promise.all([
    getZillowProperties(),
    isLoggedIn ? isWeddingAdmin().catch(() => false) : false
  ]);
  const [research, favorites] = isMember
    ? await Promise.all([getZillowResearch().catch(() => undefined), getZillowFavorites()])
    : [undefined, {} as ZillowFavorites];
  const top = ourTop(
    (all ?? []).filter(property => property.monthlyRent),
    TOP_COUNT
  ).map(property => ({
    ...property,
    favorites: favorites[property.address] ?? []
  }));

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Link href={ZILLOW_ROUTE} className="text-sm text-link hover:underline">
        ← All homes
      </Link>
      <h1 className="mt-3 mb-6 font-oswald text-4xl text-fg">Our top {TOP_COUNT}</h1>
      {top.length < TOP_COUNT ? (
        <p className="text-muted">Rank at least {TOP_COUNT} homes to see them side by side.</p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 md:grid-cols-2">
            {top.map(property => (
              <TopHome
                key={property.id}
                property={property}
                prosCons={isMember ? ZILLOW_PROS_CONS[property.address] : undefined}
              />
            ))}
          </div>
          <CompareTable compared={top} rows={compareRows(top, research)} showPhotos={false} />
        </div>
      )}
    </div>
  );
}
