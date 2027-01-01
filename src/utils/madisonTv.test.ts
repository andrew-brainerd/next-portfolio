import { describe, expect, it } from 'vitest';

import {
  COUCH_FEET,
  DEFAULT_TV_SHOWROOM,
  GAMING_PC,
  MADISON_TVS,
  PS5,
  ROOM,
  TV_ON_MOUNT,
  TV_STAND,
  TV_TIERS,
  WALL_CENTER
} from '@/constants/madisonTv';
import type { MadisonTv, TvTier, TvWeights } from '@/types/madisonTv';
import {
  amazonIsLower,
  clampPosition,
  closeCall,
  couchView,
  lowestTv,
  matchScore,
  pcSpot,
  rankTvs,
  recommendTvs,
  standGap,
  storePrice,
  storesAtBestPrice,
  tierOf,
  topPicks,
  tradeOffs,
  tvDimensions,
  tvBuyLinks,
  tvStoreUrls,
  viewingAngles,
  withTax
} from '@/utils/madisonTv';

const tv = (over: Partial<MadisonTv> = {}): MadisonTv => ({
  id: 'x',
  brand: 'LG',
  model: 'X1 / X1 Pro',
  size: 85,
  hz: 144,
  dimming: 1,
  glare: 0,
  panel: '',
  hdmi21: '4',
  frame: { side: 0, bottom: 0, color: '' },
  os: '',
  dolbyVision: 'Yes',
  pros: [],
  cons: [],
  ...over
});

const only = (key: keyof TvWeights): TvWeights => ({
  hz: 0,
  picture: 0,
  size: 0,
  reliability: 0,
  price: 0,
  coverage: 0,
  [key]: 5
});

describe('prices', () => {
  it('takes the lower store price and leaves Amazon out', () => {
    const set = tv({ costco: { price: 1200 }, bestBuy: 1100, amazon: { price: 900, checked: 'Dec 1', source: '' } });
    expect(storePrice(set)).toBe(1100);
    expect(storesAtBestPrice(set)).toBe('Best Buy');
    expect(amazonIsLower(set)).toBe(true);
  });

  it('names both stores on a tie and ignores a rounding difference on Amazon', () => {
    const set = tv({
      costco: { price: 1199.99 },
      bestBuy: 1199.99,
      amazon: { price: 1197.99, checked: 'Dec 1', source: '' }
    });
    expect(storesAtBestPrice(set)).toBe('Costco, Best Buy');
    expect(amazonIsLower(set)).toBe(false);
  });

  it('has no price when no store sells it', () => {
    expect(storePrice(tv())).toBeNull();
    expect(storesAtBestPrice(tv())).toBe('');
  });

  it('links to the Amazon product when known and to a search otherwise', () => {
    expect(tvStoreUrls(tv({ asin: 'B0' })).amazon).toBe('https://www.amazon.com/dp/B0');
    expect(tvStoreUrls(tv()).amazon).toBe('https://www.amazon.com/s?k=LG%2085%20inch%20X1');
  });
});

describe('buying links', () => {
  it('opens the product page at every store with a price', () => {
    MADISON_TVS.forEach(set => {
      if (set.costco) expect(set.costco.url, set.id).toMatch(/^https:\/\/www\.costco\.com\/p\/-\/.*\d{10}$/);
      if (set.bestBuy) expect(set.bestBuyUrl, set.id).toMatch(/^https:\/\/www\.bestbuy\.com\/product\/.+\/\w{10}$/);
    });
  });

  it('leaves out stores that do not sell the set', () => {
    const set = tv({ costco: { price: 1, url: 'https://costco' }, asin: 'B0' });
    expect(tvBuyLinks(set).map(({ store }) => store)).toEqual(['Costco', 'Amazon']);
    expect(tvBuyLinks(tv())).toEqual([]);
  });
});

describe('room placement', () => {
  it.each([85, 98, 100])('leaves a %i-inch set on the mount', size => {
    expect(clampPosition(size, TV_ON_MOUNT)).toEqual(TV_ON_MOUNT);
  });

  it.each([85, 98, 100])('can center a %i-inch set on the wall', size => {
    const { shift } = clampPosition(size, { ...TV_ON_MOUNT, shift: WALL_CENTER });
    expect(Math.abs(shift - ROOM.wallLeft - (ROOM.cornerFromMount - shift))).toBeLessThanOrEqual(1);
  });

  it('stops at the fireplace corner, the sofa and the ceiling', () => {
    const { width, height } = tvDimensions(98);
    const far = clampPosition(98, { height: 999, shift: 999 });
    expect(far.shift + width / 2).toBeLessThanOrEqual(ROOM.cornerFromMount);
    expect(far.height + height / 2).toBeLessThanOrEqual(ROOM.wallHeight);
    expect(clampPosition(98, { height: 0, shift: 0 }).height - height / 2).toBeGreaterThanOrEqual(ROOM.sofaTop);
  });
});

describe('TV stand', () => {
  it.each([85, 98, 100])('fits under a mounted %i-inch set, which cannot be lowered into it', size => {
    const { height } = tvDimensions(size);
    expect(clampPosition(size, TV_ON_MOUNT, TV_STAND.height)).toEqual(TV_ON_MOUNT);
    const low = clampPosition(size, { height: 0, shift: 0 }, TV_STAND.height);
    expect(low.height - height / 2).toBeGreaterThanOrEqual(TV_STAND.height);
  });

  it('leaves room for a PS5 lying flat, at eye level too', () => {
    for (const size of [85, 98, 100]) {
      expect(standGap(size, TV_ON_MOUNT, 1)).toBeGreaterThan(PS5.height + PS5.air);
      const low = clampPosition(size, { height: 0, shift: 0 }, lowestTv({ stand: true, ps5: true }, 1));
      expect(standGap(size, low, 1)).toBeGreaterThanOrEqual(PS5.height + PS5.air);
    }
  });

  it('has room for the computer unless it is pushed toward the fireplace', () => {
    expect(pcSpot(0, 1, 'right').fits).toBe(true);
    expect(pcSpot(WALL_CENTER, 1, 'right').fits).toBe(true);
    expect(pcSpot(10, 1, 'right').fits).toBe(false);
  });

  it('puts the computer clear of the stand on either side', () => {
    expect(pcSpot(0, 1, 'right').left).toBeGreaterThan(TV_STAND.width / 2);
    const { left, fits } = pcSpot(0, 1, 'left');
    expect(fits).toBe(true);
    expect(left + GAMING_PC.width).toBeLessThan(-TV_STAND.width / 2);
  });

  it('is brought into the couch view without cutting off the TV', () => {
    const top = TV_ON_MOUNT.height + tvDimensions(85).height / 2;
    const { y } = couchView(11, TV_ON_MOUNT, 1, top);
    expect(y).toBeGreaterThan(couchView(11, TV_ON_MOUNT).y);
    expect(y).toBeLessThan(-top);
  });
});

describe('viewing angles', () => {
  it('fills more of the view up close and is level at eye height', () => {
    expect(viewingAngles(85, 8, 42).fill).toBeGreaterThan(viewingAngles(85, 14, 42).fill);
    expect(viewingAngles(85, 11, 42).tilt).toBe(0);
    expect(viewingAngles(85, 11, 64).tilt).toBeCloseTo(9.5, 1);
  });
});

describe('couch view', () => {
  const inPhoto = ({ x, y, width }: ReturnType<typeof couchView>) => {
    expect(x).toBeGreaterThanOrEqual(ROOM.left);
    expect(x + width).toBeLessThanOrEqual(ROOM.left + ROOM.width);
    expect(y).toBeGreaterThanOrEqual(ROOM.top);
    expect(y + (width * ROOM.height) / ROOM.width).toBeLessThanOrEqual(ROOM.top + ROOM.height + 1e-9);
  };

  it.each([COUCH_FEET.min, 11, COUCH_FEET.max])('stays inside the photo from %d feet', feet => {
    inPhoto(couchView(feet, TV_ON_MOUNT));
    inPhoto(couchView(feet, clampPosition(100, { height: 0, shift: 999 })));
  });

  it('shows twice as much wall from twice as far, up to the farthest seat', () => {
    expect(couchView(16, TV_ON_MOUNT).width).toBeCloseTo(2 * couchView(8, TV_ON_MOUNT).width);
    expect(couchView(COUCH_FEET.max, TV_ON_MOUNT).width).toBeLessThan(ROOM.width);
  });

  it('fits the largest set from the closest seat', () => {
    expect(couchView(COUCH_FEET.min, TV_ON_MOUNT).width).toBeGreaterThan(tvDimensions(100).width);
  });
});

describe('ranking', () => {
  it('lists only sets that run at 120Hz or more', () => {
    expect(MADISON_TVS.filter(({ hz }) => hz < 120)).toEqual([]);
  });

  it('follows the one priority that has weight', () => {
    expect(matchScore(tv({ hz: 165 }), only('hz'))).toBe(100);
    expect(matchScore(tv({ hz: 60 }), only('hz'))).toBe(0);
    expect(matchScore(tv({ dimming: 0 }), only('picture'))).toBe(0);
    expect(matchScore(tv({ costco: { price: 1 } }), only('coverage'))).toBe(100);
    expect(matchScore(tv({ costco: { price: 1, noCoverage: true } }), only('coverage'))).toBe(0);
  });

  it('scores zero when nothing matters', () => {
    expect(matchScore(tv(), { ...only('hz'), hz: 0 })).toBe(0);
  });

  it('puts sets no store has last, whatever they score', () => {
    const ranked = rankTvs([tv({ id: 'gone', hz: 165 }), tv({ id: 'here', hz: 120, bestBuy: 1000 })], only('hz'));
    expect(ranked.map(pick => pick.tv.id)).toEqual(['here', 'gone']);
  });
});

describe('price tiers', () => {
  it('splits at the top of each range', () => {
    expect([1000, 1000.01, 1300, 1699.99, 1700.01].map(tierOf)).toEqual([
      'under1000',
      'to1300',
      'to1300',
      'to1700',
      'over1700'
    ]);
  });

  it.each(Object.keys(TV_TIERS) as TvTier[])('has three picks for %s', tier => {
    const picks = topPicks(MADISON_TVS, DEFAULT_TV_SHOWROOM.weights, tier);
    expect(picks).toHaveLength(3);
    picks.forEach(({ price }) => expect(tierOf(price ?? 0)).toBe(tier));
  });

  it('borrows an Amazon price only when stores leave a gap, and says so', () => {
    const amazon = { price: 990, checked: 'Dec 1', source: '' };
    const borrowed = tv({ id: 'amazon', bestBuy: 1200, amazon });
    const store = (id: string) => tv({ id, bestBuy: 900 });
    const short = topPicks([borrowed, store('a'), store('b')], only('hz'), 'under1000');
    expect(short.at(-1)).toMatchObject({ price: 990, store: 'Amazon tracker on Dec 1, may have changed' });
    const full = topPicks([borrowed, store('a'), store('b'), store('c')], only('hz'), 'under1000');
    expect(full.map(pick => pick.tv.id)).not.toContain('amazon');
  });
});

describe('recommendations', () => {
  const { weights } = DEFAULT_TV_SHOWROOM;

  it('recommends the best match that stays under the ceiling after tax', () => {
    const tvs = [
      tv({ id: 'over', hz: 165, bestBuy: 2450 }),
      tv({ id: 'under', hz: 144, bestBuy: 2350 }),
      tv({ id: 'slow', hz: 120, bestBuy: 900 })
    ];
    const { best, contenders } = recommendTvs(tvs, only('hz'));
    expect(best?.tv.id).toBe('under');
    expect(contenders.map(pick => pick.tv.id)).toEqual(['slow', 'under', 'over']);
  });

  it('has one contender per budget, cheapest first, with the recommended set among them', () => {
    const { best, contenders } = recommendTvs(MADISON_TVS, weights);
    const prices = contenders.map(({ price }) => price ?? 0);
    expect(new Set(prices.map(tierOf)).size).toBe(4);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(contenders.map(pick => pick.tv.id)).toContain(best?.tv.id);
  });

  it('points out a cheaper set that scores nearly the same', () => {
    const pick = (id: string, price: number, score: number) => ({ tv: tv({ id }), price, score, store: '' });
    const best = pick('best', 1500, 66);
    expect(closeCall(best, [pick('near', 1200, 65), best, pick('dearer', 2000, 70)])?.tv.id).toBe('near');
    expect(closeCall(best, [pick('far', 1200, 50), best])).toBeUndefined();
  });

  it('lists what improves and what gets worse', () => {
    const { gains, losses } = tradeOffs(
      tv({ brand: 'Samsung', dimming: 1, dolbyVision: 'No' }),
      tv({ brand: 'TCL', dimming: 3 })
    );
    expect(gains).toEqual(['Better contrast: Top Mini-LED', 'Dolby Vision']);
    expect(losses).toEqual(['Brand reliability 56/100, down from 86']);
    expect(tradeOffs(tv(), tv())).toEqual({ gains: [], losses: [] });
  });

  it('adds sales tax', () => {
    expect(withTax(1000)).toBe(1055);
  });
});
