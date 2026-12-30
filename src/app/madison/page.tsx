import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';

import { getMoveBoard } from '@/api/move';
import { isWeddingAdmin } from '@/api/weddingAccount';
import { getZillowProperties } from '@/api/zillow';
import { MadisonChooser, type MadisonOption } from '@/components/madison/MadisonChooser';
import { MadisonSkyline } from '@/components/madison/MadisonSkyline';
import { MadisonTile } from '@/components/madison/MadisonTile';
import { TvThumb } from '@/components/madison/tv/TvSet';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { DEFAULT_TV_SHOWROOM, MADISON_TVS } from '@/constants/madisonTv';
import {
  MADISON_TV_ROUTE,
  ZILLOW_ROUTE,
  ZILLOW_TOP_ROUTE,
  ZILLOW_TOUR_ROUTE,
  zillowPropertyRoute
} from '@/constants/routes';
import type { MadisonTv } from '@/types/madisonTv';
import type { MoveBoard } from '@/types/move';
import type { ZillowProperty } from '@/types/zillow';
import { formatTvPrice, rankTvs, recommendTvs, storePrice, tvName } from '@/utils/madisonTv';
import { formatLongDate, moveCountdown } from '@/utils/move';
import {
  cardPhoto,
  formatCommuteRange,
  formatRent,
  getCommuteRange,
  hasStreetAddress,
  ourTop,
  shortAddress
} from '@/utils/zillow';

const DESCRIPTION = 'Homes for rent and a TV for the living room in Madison, Wisconsin';
const MOSAIC_PHOTOS = 5;

export const metadata: Metadata = {
  title: 'Madison',
  description: DESCRIPTION,
  robots: { index: false, follow: false }
};

const todayInMadison = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });

const getMemberBoard = async (): Promise<{ isMember: boolean; board?: MoveBoard }> => {
  if (!(await cookies()).get(TOKEN_COOKIE)?.value) return { isMember: false };
  if (!(await isWeddingAdmin().catch(() => false))) return { isMember: false };
  const result = await getMoveBoard();
  return { isMember: true, board: result.ok ? result.data : undefined };
};

const homesSummary = (homes: ZillowProperty[]) => {
  if (homes.length === 0) return 'Rental homes saved from Zillow';
  const commute = getCommuteRange(homes);
  const count = `${homes.length} ${homes.length === 1 ? 'home' : 'homes'} saved`;
  return commute ? `${count} · ${formatCommuteRange(commute)} drive to work` : count;
};

const homeLabel = ({ address }: ZillowProperty) =>
  hasStreetAddress(address) ? shortAddress(address) : 'No address listed';

const homeOptions = (homes: ZillowProperty[]): MadisonOption[] =>
  [...homes]
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || a.address.localeCompare(b.address))
    .map(home => ({
      id: home.id,
      label: homeLabel(home),
      detail: `${home.rank != null ? `#${home.rank} · ` : ''}${formatRent(home.monthlyRent)}/mo`,
      picture: home.image && <Image src={cardPhoto(home.image)} alt="" fill sizes="8rem" className="object-cover" />
    }));

const tvPriceLabel = (tv: MadisonTv) => {
  const price = storePrice(tv);
  return price === null ? 'unavailable right now' : formatTvPrice(price);
};

const tvOptions = (): MadisonOption[] =>
  rankTvs(MADISON_TVS, DEFAULT_TV_SHOWROOM.weights).map(({ tv }) => ({
    id: tv.id,
    label: tvName(tv),
    detail: tvPriceLabel(tv),
    picture: <TvThumb tv={tv} night={false} className="w-full p-1" />
  }));

interface HomeMosaicProps {
  photos: string[];
}

const HomeMosaic = ({ photos }: HomeMosaicProps) => (
  <div aria-hidden className="grid flex-1 auto-rows-[7rem] grid-cols-4 gap-1 sm:auto-rows-[10rem]">
    {photos.map((photo, i) => (
      <div key={photo} className={`relative bg-surface-raised ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
        <Image src={cardPhoto(photo)} alt="" fill sizes="50vw" className="object-cover" />
      </div>
    ))}
  </div>
);

export default async function MadisonPage() {
  const [all, { isMember, board }] = await Promise.all([
    getZillowProperties().catch(() => undefined),
    getMemberBoard()
  ]);
  const today = todayInMadison();
  const homes = (all ?? []).filter(home => home.monthlyRent && !home.hidden);
  const photos = homes.flatMap(home => (home.image ? [home.image] : [])).slice(0, MOSAIC_PHOTOS);
  const chosenHome = all?.find(home => home.id === board?.settings.homeId);
  const home = chosenHome ?? (isMember ? ourTop(homes, 1)[0] : undefined);
  const { best } = recommendTvs(MADISON_TVS, DEFAULT_TV_SHOWROOM.weights);
  const chosenTv = MADISON_TVS.find(({ id }) => id === board?.settings.tvId);
  const tv = chosenTv ?? best?.tv;
  const moveDate = board?.settings.moveDate;
  const countdown = moveDate ? moveCountdown(moveDate, today) : null;

  const homeTile = isMember && (board || home) && (
    <MadisonTile
      href={home ? zillowPropertyRoute(home.id) : ZILLOW_ROUTE}
      title={home && !chosenHome ? 'Our top home' : 'Our home'}
      summary={home ? `${homeLabel(home)} · ${formatRent(home.monthlyRent || home.price)}/mo` : 'Not chosen yet'}
      picture={
        home?.image && (
          <div className="relative min-h-56 flex-1 bg-surface-raised">
            <Image src={cardPhoto(home.image)} alt="" fill sizes="66vw" className="object-cover" />
          </div>
        )
      }
      className={chosenHome ? 'lg:col-span-2' : 'lg:col-span-3'}
    >
      {board && <MadisonChooser field="homeId" noun="home" options={homeOptions(homes)} chosenId={chosenHome?.id} />}
    </MadisonTile>
  );

  return (
    <>
      <header className="relative overflow-hidden bg-accent-soft">
        <div className="page-shell pt-5 pb-36 sm:pt-7 sm:pb-44 xl:pb-28">
          <h1 className="font-oswald text-5xl text-fg sm:text-7xl">Madison</h1>
          {countdown && moveDate ? (
            <p className="mt-1 text-lg text-fg">
              <span className="font-oswald text-3xl">{countdown.value}</span> {countdown.unit} ·{' '}
              {formatLongDate(moveDate)}
            </p>
          ) : (
            <p className="mt-1 text-lg text-fg">{DESCRIPTION}</p>
          )}
        </div>
        <MadisonSkyline className="absolute inset-x-0 bottom-0 h-32 w-full overflow-visible sm:h-44 xl:h-48" />
      </header>

      <div className="page-shell grid gap-4 py-6 sm:gap-6 sm:py-8 lg:grid-cols-3">
        {chosenHome && homeTile}
        {!chosenHome && (
          <MadisonTile
            href={ZILLOW_ROUTE}
            title="Homes"
            summary={homesSummary(homes)}
            picture={photos.length === MOSAIC_PHOTOS ? <HomeMosaic photos={photos} /> : undefined}
            className="lg:col-span-2"
          >
            {isMember && (
              <p className="relative mt-4 flex flex-wrap gap-x-5 gap-y-2 self-start text-sm font-medium">
                <Link href={ZILLOW_TOP_ROUTE} className="text-link hover:underline">
                  Our top 2
                </Link>
                <Link href={ZILLOW_TOUR_ROUTE} className="text-link hover:underline">
                  Tour planner
                </Link>
              </p>
            )}
          </MadisonTile>
        )}

        <MadisonTile
          href={MADISON_TV_ROUTE}
          title="Living room TV"
          summary={
            tv
              ? `${chosenTv ? 'Our choice' : 'Top pick'}: ${tvName(tv)}, ${tvPriceLabel(tv)}`
              : 'Gaming TVs, drawn to scale'
          }
          picture={
            tv && (
              <div className="flex flex-1 items-center justify-center bg-surface-raised p-6">
                <TvThumb tv={tv} night={false} className="w-full max-w-md drop-shadow-xl" />
              </div>
            )
          }
        >
          {board && <MadisonChooser field="tvId" noun="TV" options={tvOptions()} chosenId={chosenTv?.id} />}
        </MadisonTile>

        {!chosenHome && homeTile}
      </div>
    </>
  );
}
