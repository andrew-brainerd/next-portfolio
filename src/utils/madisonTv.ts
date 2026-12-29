import {
  COUCH_VIEW_DEGREES,
  LOW_CEILING,
  PICKS_PER_TIER,
  ROOM,
  SEATED_EYE_HEIGHT,
  TV_BRAND_RELIABILITY,
  TV_TIERS
} from '@/constants/madisonTv';
import type { MadisonTv, TvPick, TvPosition, TvPriority, TvTier, TvWeights } from '@/types/madisonTv';

// Height of the view the buttons cover
const TOOLBAR_SHARE = 0.12;
const DEGREES = 180 / Math.PI;

export const tvName = (tv: MadisonTv) => `${tv.brand} ${tv.size}" ${tv.model}`;

export const formatTvPrice = (price: number) =>
  price.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });

export const storePrice = (tv: MadisonTv): number | null => {
  const prices = [tv.costco?.price, tv.bestBuy].filter((price): price is number => price !== undefined);
  return prices.length > 0 ? Math.min(...prices) : null;
};

export const storesAtBestPrice = (tv: MadisonTv): string => {
  const best = storePrice(tv);
  if (best === null) return '';
  return [tv.costco?.price === best && 'Costco', tv.bestBuy === best && 'Best Buy'].filter(Boolean).join(', ');
};

export const amazonIsLower = (tv: MadisonTv): boolean => {
  const best = storePrice(tv);
  // Ignore the couple of dollars Amazon rounds off a matching price
  return Boolean(tv.amazon && best !== null && best - tv.amazon.price > 10);
};

const searchTerm = (tv: MadisonTv) =>
  encodeURIComponent(`${tv.brand} ${tv.size} inch ${tv.model.split(' /')[0]}`.replace(/[()]/g, ''));

export const tvStoreUrls = (tv: MadisonTv) => ({
  costco: tv.costco?.url ?? `https://www.costco.com/s?keyword=${searchTerm(tv)}`,
  bestBuy: `https://www.bestbuy.com/site/searchpage.jsp?st=${searchTerm(tv)}`,
  amazon: tv.asin ? `https://www.amazon.com/dp/${tv.asin}` : `https://www.amazon.com/s?k=${searchTerm(tv)}`
});

export const screenSize = (size: number) => ({ width: size * 0.8716, height: size * 0.4903 });

/** Outside width and height in inches of a 16:9 set, with a thin bezel. */
export const tvDimensions = (size: number) => ({ width: size * 0.8716 + 0.5, height: size * 0.4903 + 0.8 });

const between = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** How much larger a TV looks in the room photo than at the assumed 9-foot wall height. */
export const roomScale = (lowCeiling: boolean) => (lowCeiling ? ROOM.wallHeight / LOW_CEILING : 1);

/** Keeps the whole set on the wall: above the sofa (or the stand), under the ceiling and clear of the fireplace corner. */
export const clampPosition = (
  size: number,
  { height, shift }: TvPosition,
  lowest: number = ROOM.sofaTop
): TvPosition => {
  const tv = tvDimensions(size);
  return {
    height: between(Math.round(height), Math.ceil(lowest + tv.height / 2), Math.floor(ROOM.wallHeight - tv.height / 2)),
    shift: between(
      Math.round(shift),
      Math.ceil(ROOM.wallLeft + tv.width / 2),
      Math.floor(ROOM.cornerFromMount - tv.width / 2)
    )
  };
};

/** The part of the room photo seen from the couch, facing the TV. Closer seats show less wall, so the TV looks larger.
 * Given the top of the TV, the view dips to take in as much of the stand below it as fits. */
export const couchView = (distanceFeet: number, { height, shift }: TvPosition, scale = 1, tvTop?: number) => {
  const seen = 2 * distanceFeet * 12 * Math.tan(COUCH_VIEW_DEGREES / 2 / DEGREES) * scale;
  const width = Math.min(ROOM.width, seen);
  const tall = (width * ROOM.height) / ROOM.width;
  const centered = -height - tall / 2;
  const y = tvTop === undefined ? centered : Math.max(centered, -tvTop - tall * TOOLBAR_SHARE);
  return {
    x: between(shift - width / 2, ROOM.left, ROOM.left + ROOM.width - width),
    y: between(y, ROOM.top, ROOM.top + ROOM.height - tall),
    width
  };
};

/** Degrees of view the screen fills, and degrees up (or down) to its center from a seated eye. */
export const viewingAngles = (size: number, distanceFeet: number, screenHeight: number) => {
  const distance = distanceFeet * 12;
  return {
    fill: 2 * Math.atan(tvDimensions(size).width / 2 / distance) * DEGREES,
    tilt: Math.atan((screenHeight - SEATED_EYE_HEIGHT) / distance) * DEGREES
  };
};

export const fillAdvice = (degrees: number): string => {
  if (degrees < 30) return 'That is below the 30° usually suggested for general viewing. Go bigger or sit closer.';
  if (degrees <= 40) return 'That is in the 30° to 40° range usually suggested, from relaxed to cinematic.';
  if (degrees <= 50) return 'That is past the usual 40° cinema guideline: very immersive, with some head turning.';
  return 'That is very close. Expect to look around the screen to follow the action.';
};

const unit = (n: number) => between(n, 0, 1);

export const priorityScores = (tv: MadisonTv): TvWeights => {
  const price = storePrice(tv);
  return {
    hz: tv.hz >= 165 ? 1 : tv.hz >= 144 ? 0.75 : 0.25,
    picture: tv.dimming / 3,
    size: tv.size > 90 ? 1 : 0.45,
    reliability: unit((TV_BRAND_RELIABILITY[tv.brand] - 50) / 44),
    price: price === null ? 0 : unit((2100 - price) / 1200),
    coverage: tv.costco ? 1 : 0
  };
};

/** How well a TV fits the chosen priorities, 0–100. */
export const matchScore = (tv: MadisonTv, weights: TvWeights): number => {
  const scores = priorityScores(tv);
  const keys = Object.keys(scores) as TvPriority[];
  const total = keys.reduce((sum, key) => sum + weights[key], 0);
  if (total === 0) return 0;
  return Math.round((100 * keys.reduce((sum, key) => sum + scores[key] * weights[key], 0)) / total);
};

const toPick = (tv: MadisonTv, weights: TvWeights): TvPick => ({
  tv,
  score: matchScore(tv, weights),
  price: storePrice(tv),
  store: storesAtBestPrice(tv)
});

const byScore = (a: TvPick, b: TvPick) => b.score - a.score || (a.price ?? 0) - (b.price ?? 0);

/** Best match first, with sets no store has at the end. */
export const rankTvs = (tvs: readonly MadisonTv[], weights: TvWeights): TvPick[] =>
  tvs
    .map(tv => toPick(tv, weights))
    .sort((a, b) => Number(b.price !== null) - Number(a.price !== null) || byScore(a, b));

export const tierOf = (price: number): TvTier =>
  (Object.keys(TV_TIERS) as TvTier[]).find(tier => price <= TV_TIERS[tier].max) ?? 'over1700';

/** A tier's best matches at store prices. A tier short of three borrows sets whose tracked Amazon price fits. */
export const topPicks = (tvs: readonly MadisonTv[], weights: TvWeights, tier: TvTier): TvPick[] => {
  const ranked = rankTvs(tvs, weights);
  const inStores = ranked.filter(({ price }) => price !== null && tierOf(price) === tier).slice(0, PICKS_PER_TIER);
  const onAmazon = ranked
    .filter(pick => pick.tv.amazon && tierOf(pick.tv.amazon.price) === tier && !inStores.includes(pick))
    .map(pick => ({
      ...pick,
      price: pick.tv.amazon?.price ?? null,
      store: `Amazon tracker on ${pick.tv.amazon?.checked}, may have changed`
    }));
  return [...inStores, ...onAmazon].slice(0, PICKS_PER_TIER);
};
