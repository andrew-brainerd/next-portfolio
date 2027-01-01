import {
  COUCH_VIEW_DEGREES,
  GAMING_PC,
  HEARTH_CORNER,
  LOW_CEILING,
  PICKS_PER_TIER,
  PS5,
  ROOM,
  SEATED_EYE_HEIGHT,
  TOUR_CAMERA,
  TV_BRAND_RELIABILITY,
  TV_CEILING,
  TV_DIMMING_LABELS,
  TV_SALES_TAX,
  TV_STAND,
  TV_TIERS
} from '@/constants/madisonTv';
import type {
  AnyTv,
  MadisonTv,
  PcSide,
  TvPick,
  TvPosition,
  TvPriority,
  TvShowroomState,
  TvTier,
  TvWeights
} from '@/types/madisonTv';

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

export const hasCoverage = (tv: AnyTv): boolean => Boolean(tv.costco && !tv.costco.noCoverage);

export const amazonIsLower = (tv: MadisonTv): boolean => {
  const best = storePrice(tv);
  // Ignore the couple of dollars Amazon rounds off a matching price
  return Boolean(tv.amazon && best !== null && best - tv.amazon.price > 10);
};

const searchTerm = (tv: MadisonTv) =>
  encodeURIComponent(`${tv.brand} ${tv.size} inch ${tv.model.split(' /')[0]}`.replace(/[()]/g, ''));

export const tvStoreUrls = (tv: MadisonTv) => ({
  costco: tv.costco?.url ?? `https://www.costco.com/s?keyword=${searchTerm(tv)}`,
  bestBuy: tv.bestBuyUrl ?? `https://www.bestbuy.com/site/searchpage.jsp?st=${searchTerm(tv)}`,
  amazon: tv.asin ? `https://www.amazon.com/dp/${tv.asin}` : `https://www.amazon.com/s?k=${searchTerm(tv)}`
});

/** The stores with a product page for this exact set. Amazon is a listing only, since its price isn't checked. */
export const tvBuyLinks = (tv: MadisonTv) => {
  const urls = tvStoreUrls(tv);
  return [
    { store: 'Costco', url: urls.costco, sold: tv.costco },
    { store: 'Best Buy', url: urls.bestBuy, sold: tv.bestBuy },
    { store: 'Amazon', url: urls.amazon, sold: tv.asin }
  ].flatMap(({ store, url, sold }) => (sold ? [{ store, url }] : []));
};

export const screenSize = (size: number) => ({ width: size * 0.8716, height: size * 0.4903 });

/** Outside width and height in inches of a 16:9 set, with a thin bezel. */
export const tvDimensions = (size: number) => ({ width: size * 0.8716 + 0.5, height: size * 0.4903 + 0.8 });

const between = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** How much larger a TV looks in the room photo than at the assumed 9-foot wall height. */
export const roomScale = (lowCeiling: boolean) => (lowCeiling ? ROOM.wallHeight / LOW_CEILING : 1);

/** Where the room is seen from, in inches from the wall and the floor. */
export const roomCamera = (couchFeet: number | null) =>
  couchFeet === null ? TOUR_CAMERA : { away: couchFeet * 12, height: SEATED_EYE_HEIGHT };

/** The lowest the bottom of the TV can go, in photo inches: the sofa, the stand, or a PS5 on it with room for air. */
export const lowestTv = ({ stand, ps5 }: Pick<TvShowroomState, 'stand' | 'ps5'>, scale: number) =>
  stand ? (TV_STAND.height + (ps5 ? PS5.height + PS5.air : 0)) * scale : ROOM.sofaTop;

/** Real inches between the top of the stand and the bottom of the TV. */
export const standGap = (size: number, { height }: TvPosition, scale: number) =>
  (height - tvDimensions(size * scale).height / 2) / scale - TV_STAND.height;

/** Real inches of floor beside the stand, to the fireplace base or the end of the wall, and where the case sits in them. */
export const pcSpot = (shift: number, scale: number, side: PcSide) => {
  const reach = side === 'right' ? HEARTH_CORNER - shift : shift - ROOM.wallLeft;
  const floor = reach / scale - TV_STAND.width / 2;
  const spare = floor - GAMING_PC.width;
  const near = TV_STAND.width / 2 + between(spare / 2, GAMING_PC.gap.min, GAMING_PC.gap.max);
  return { floor, fits: spare >= 0, left: side === 'right' ? near : -near - GAMING_PC.width };
};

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
    hz: tv.hz >= 165 ? 1 : tv.hz >= 144 ? 0.75 : tv.hz >= 120 ? 0.25 : 0,
    picture: tv.dimming / 3,
    size: tv.size > 90 ? 1 : 0.45,
    reliability: unit((TV_BRAND_RELIABILITY[tv.brand] - 50) / 44),
    price: price === null ? 0 : unit((TV_CEILING + 100 - price) / (TV_CEILING - 800)),
    coverage: hasCoverage(tv) ? 1 : 0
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

export const withTax = (price: number) => Math.round(price * (1 + TV_SALES_TAX) * 100) / 100;

export const fitsCeiling = ({ price }: TvPick) => price !== null && withTax(price) <= TV_CEILING;

/** The best match that stays under the ceiling after tax, set against the winner of every budget, cheapest first. */
export const recommendTvs = (tvs: readonly MadisonTv[], weights: TvWeights) => {
  const best = rankTvs(tvs, weights).find(fitsCeiling);
  const winners = (Object.keys(TV_TIERS) as TvTier[]).flatMap(tier => topPicks(tvs, weights, tier).slice(0, 1));
  const missing = best && !winners.some(({ tv }) => tv.id === best.tv.id) ? [best] : [];
  const contenders = [...winners, ...missing].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  return { best, contenders };
};

const CLOSE_CALL = 3;

/** A cheaper contender that scores nearly as well as the recommended one. */
export const closeCall = (best: TvPick, contenders: readonly TvPick[]): TvPick | undefined =>
  contenders
    .filter(({ price, score }) => (price ?? Infinity) < (best.price ?? 0) && best.score - score <= CLOSE_CALL)
    .sort(byScore)[0];

const GLARE_STEP = 0.2;

/** What changes when you buy `to` instead of `from`. */
export const tradeOffs = (from: MadisonTv, to: MadisonTv) => {
  const gains: string[] = [];
  const losses: string[] = [];
  const weigh = (change: number, better: string, worse: string) => {
    if (change > 0) gains.push(better);
    if (change < 0) losses.push(worse);
  };
  const inches = Math.abs(to.size - from.size);
  const glare = from.glare - to.glare;
  const reliability = TV_BRAND_RELIABILITY[to.brand];
  weigh(to.size - from.size, `${inches}" larger screen`, `${inches}" smaller screen`);
  weigh(to.hz - from.hz, `${to.hz}Hz, up from ${from.hz}Hz`, `${to.hz}Hz, down from ${from.hz}Hz`);
  weigh(
    to.dimming - from.dimming,
    `Better contrast: ${TV_DIMMING_LABELS[to.dimming]}`,
    `Weaker contrast: ${TV_DIMMING_LABELS[to.dimming]}`
  );
  weigh(Math.abs(glare) >= GLARE_STEP ? glare : 0, 'Fewer reflections', 'More reflections');
  weigh(Number(to.dolbyVision === 'Yes') - Number(from.dolbyVision === 'Yes'), 'Dolby Vision', 'No Dolby Vision');
  weigh(
    reliability - TV_BRAND_RELIABILITY[from.brand],
    `Brand reliability ${reliability}/100, up from ${TV_BRAND_RELIABILITY[from.brand]}`,
    `Brand reliability ${reliability}/100, down from ${TV_BRAND_RELIABILITY[from.brand]}`
  );
  weigh(
    Number(hasCoverage(to)) - Number(hasCoverage(from)),
    'Five-year coverage at Costco',
    'No included five-year coverage'
  );
  return { gains, losses };
};
