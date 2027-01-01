import { DEFAULT_GPU_FILTERS, GPU_MAX_MODELS, GPU_MODELS, UNKNOWN_COMPUTER } from '@/constants/gpu';
import type {
  GpuCaseSpecs,
  GpuComputer,
  GpuFilters,
  GpuFit,
  GpuListing,
  GpuMatch,
  GpuModel,
  GpuSavedState,
  GpuSearch
} from '@/types/gpu';

const MODEL_PATTERN = /\b(rtx|gtx|rx|arc)?[\s-]*(a\d{3}|\d{3,4})[\s-]*(ti|super|xt)?(?![a-z0-9])/gi;
const BETTER_PICKS = 6;
const SMALLER_3050 = /\b6\s*gb?\b/i;

// Parts, empty boxes and laptop chips that sellers file under graphics cards
const NOT_A_CARD =
  /\b(for parts|parts only|not working|no display|as[- ]is|broken|faulty|defective|untested|box only|empty box|no gpu|backplate|back plate|water ?block|heat ?sink|cooler only|cooling fans?|replacement fans?|fan replacement|bracket|laptop|notebook|mxm|riser|dummy)\b/i;

export const isGraphicsCard = (title: string): boolean => !NOT_A_CARD.test(title);

/** The one known card a title names, or null when it names none or several. */
export const modelInTitle = (title: string): GpuModel | null => {
  const ids = new Set<string>();
  for (const [, , number, suffix] of title.matchAll(MODEL_PATTERN)) {
    const ending = `-${number.toLowerCase()}${suffix ? `-${suffix.toLowerCase()}` : ''}`;
    const model = GPU_MODELS.find(({ id }) => id.endsWith(ending));
    if (model) ids.add(model.id);
  }
  if (ids.size !== 1) return null;
  const [id] = ids;
  const exact = id === 'rtx-3050' && SMALLER_3050.test(title) ? 'rtx-3050-6gb' : id;
  return GPU_MODELS.find(model => model.id === exact) ?? null;
};

/** The model's length range, narrowed by what the title says about fans. */
export const lengthInTitle = (title: string, [min, max]: [number, number]): [number, number] => {
  const range = /\b(mini|itx|single fan|1 fan|low[- ]profile)\b/i.test(title)
    ? [150, 190]
    : /\b(triple|trio|3[- ]fans?|3x|strix|ftw3)\b/i.test(title)
      ? [270, 340]
      : /\b(dual|twin|2[- ]fans?|2x)\b/i.test(title)
        ? [195, 275]
        : [min, max];
  const narrowed: [number, number] = [Math.max(min, range[0]), Math.min(max, range[1])];
  return narrowed[0] <= narrowed[1] ? narrowed : [min, max];
};

export const isComputerKnown = ({ maxLengthMm, slots, lowProfileOnly, supplyWatts, hasCable }: GpuComputer): boolean =>
  maxLengthMm !== null || slots !== null || lowProfileOnly || supplyWatts !== null || hasCable !== null;

export const fitOf = (model: GpuModel, title: string, computer: GpuComputer): GpuFit => {
  const wontFit: string[] = [];
  const toCheck: string[] = [];
  const { maxLengthMm, slots, lowProfileOnly, supplyWatts, hasCable } = computer;

  if (lowProfileOnly) {
    if (!model.hasLowProfile) wontFit.push('Too tall for this case');
    else if (!/\b(low[- ]profile|half[- ]height|lp|sff)\b/i.test(title))
      toCheck.push('Must be the low-profile version');
  }
  if (maxLengthMm !== null) {
    const [shortest, longest] = lengthInTitle(title, model.length);
    if (shortest > maxLengthMm) wontFit.push(`Too long: at least ${shortest} mm, and the limit is ${maxLengthMm} mm`);
    else if (longest > maxLengthMm)
      toCheck.push(`Check its length: these run ${shortest}–${longest} mm, and the limit is ${maxLengthMm} mm`);
  }
  if (slots !== null && model.slots > slots) wontFit.push(`Needs ${model.slots} slots`);
  if (model.needsCable && hasCable === false) wontFit.push('Needs a power cable this computer lacks');
  if (supplyWatts !== null && model.supplyWatts > supplyWatts) {
    // A card fed by the slot draws 75 W at most, so the maker's figure is only a caution
    if (model.needsCable) wontFit.push(`Needs a ${model.supplyWatts} W power supply`);
    else toCheck.push(`${model.supplyWatts} W power supply recommended`);
  }
  if (!model.needsCable && hasCable === false && model.id === 'gtx-1650')
    toCheck.push('Check that it has no power connector');

  if (wontFit.length > 0) return { status: 'no', reasons: wontFit };
  return { status: toCheck.length > 0 ? 'check' : 'fits', reasons: toCheck };
};

/** The fastest cards that could work in the computer, or null when the picked ones all could. */
export const betterPicks = (modelIds: string[], computer: GpuComputer): string[] | null => {
  if (!isComputerKnown(computer)) return null;
  const suitable = GPU_MODELS.filter(model => fitOf(model, model.name, computer).status !== 'no').map(({ id }) => id);
  if (suitable.length === 0 || modelIds.every(id => suitable.includes(id))) return null;
  return suitable.slice(-BETTER_PICKS);
};

export const matchListings = (listings: GpuListing[], computer: GpuComputer): GpuMatch[] =>
  listings
    .filter(({ title }) => isGraphicsCard(title))
    .map(listing => {
      const model = modelInTitle(listing.title);
      const total = listing.price + (listing.shipping ?? 0);
      return {
        listing,
        model,
        total,
        value: model && total > 0 ? model.speed / total : null,
        fit: model && isComputerKnown(computer) ? fitOf(model, listing.title, computer) : null
      };
    });

const SORTERS: Record<GpuFilters['sort'], (a: GpuMatch, b: GpuMatch) => number> = {
  // A bid partway through an auction isn't the price it will sell for, so auctions come after
  value: (a, b) =>
    Number(a.listing.isAuction) - Number(b.listing.isAuction) || (b.value ?? 0) - (a.value ?? 0) || a.total - b.total,
  price: (a, b) => a.total - b.total,
  speed: (a, b) => (b.model?.speed ?? 0) - (a.model?.speed ?? 0) || a.total - b.total,
  ending: (a, b) =>
    (a.listing.isAuction && a.listing.endsAt ? Date.parse(a.listing.endsAt) : Infinity) -
      (b.listing.isAuction && b.listing.endsAt ? Date.parse(b.listing.endsAt) : Infinity) || a.total - b.total
};

// Infinity - Infinity is NaN, which `||` already treats as a tie
export const filterMatches = (matches: GpuMatch[], filters: GpuFilters): GpuMatch[] => {
  const searchingText = filters.text.trim() !== '';
  return matches
    .filter(({ model, total, fit }) => {
      if (total < filters.minPrice || total > filters.maxPrice) return false;
      if (!searchingText && (!model || !filters.modelIds.includes(model.id))) return false;
      if (filters.minVram > 0 && (model?.vram ?? 0) < filters.minVram) return false;
      if (filters.fit === 'sure' && fit && fit.status !== 'fits') return false;
      return !(filters.fit === 'possible' && fit?.status === 'no');
    })
    .sort(SORTERS[filters.sort]);
};

/** What to ask eBay for, or null when nothing is picked. Cards the filters would hide anyway aren't searched. */
export const searchFor = (filters: GpuFilters): GpuSearch | null => {
  const text = filters.text.trim();
  const queries = text
    ? [text]
    : GPU_MODELS.filter(({ id, vram }) => filters.modelIds.includes(id) && vram >= filters.minVram)
        .slice(0, GPU_MAX_MODELS)
        .map(({ name }) => name);
  if (queries.length === 0) return null;
  const { minPrice, maxPrice, condition, buying, returnsOnly, zip } = filters;
  return { queries, minPrice, maxPrice, condition, buying, returnsOnly, zip };
};

export const computerFromCase = (specs: GpuCaseSpecs, current: GpuComputer): GpuComputer => ({
  maxLengthMm: specs.maxLengthMm,
  slots: specs.slots,
  lowProfileOnly: specs.lowProfileOnly,
  // A bare case says nothing about the power supply, so keep what was entered
  supplyWatts: specs.powerSupplyWatts ?? current.supplyWatts,
  hasCable: specs.hasGpuPowerCable ?? current.hasCable
});

export const ebaySearchUrl = (query: string, { minPrice, maxPrice }: Pick<GpuFilters, 'minPrice' | 'maxPrice'>) =>
  `https://www.ebay.com/sch/27386/i.html?${new URLSearchParams({
    _nkw: query,
    _udlo: String(minPrice),
    _udhi: String(maxPrice),
    LH_ItemCondition: '3000',
    _sop: '15'
  })}`;

export const parseSavedGpuState = (saved: string | null): GpuSavedState => {
  const fallback = { filters: DEFAULT_GPU_FILTERS, computer: UNKNOWN_COMPUTER, caseId: null };
  try {
    const state = JSON.parse(saved ?? '') as Partial<GpuSavedState> | null;
    return {
      filters: { ...DEFAULT_GPU_FILTERS, ...state?.filters, text: '' },
      computer: { ...UNKNOWN_COMPUTER, ...state?.computer },
      caseId: state?.caseId ?? null
    };
  } catch {
    return fallback;
  }
};

export const formatDollars = (amount: number): string =>
  amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2
  });

export const timeLeft = (endsAt: string, now: number): string => {
  const minutes = Math.floor((Date.parse(endsAt) - now) / 60_000);
  if (!(minutes > 0)) return 'Ended';
  if (minutes < 60) return `${minutes}m left`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
  return `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h left`;
};
