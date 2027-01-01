import { describe, expect, it } from 'vitest';

import { DEFAULT_GPU_FILTERS, GPU_MODELS, UNKNOWN_COMPUTER } from '@/constants/gpu';
import type { GpuComputer, GpuFilters, GpuListing } from '@/types/gpu';
import {
  betterPicks,
  computerFromCase,
  filterMatches,
  fitOf,
  isGraphicsCard,
  lengthInTitle,
  matchListings,
  modelInTitle,
  parseSavedGpuState,
  searchFor,
  timeLeft
} from '@/utils/gpu';

const listing = (title: string, overrides: Partial<GpuListing> = {}): GpuListing => ({
  id: title,
  title,
  url: 'https://www.ebay.com/itm/1',
  image: null,
  price: 150,
  shipping: 0,
  condition: 'Used',
  isAuction: false,
  acceptsOffers: false,
  bids: 0,
  endsAt: null,
  seller: { name: 'seller', feedbackPercent: 99, feedbackCount: 10 },
  location: '',
  ...overrides
});
const model = (id: string) => GPU_MODELS.find(item => item.id === id)!;
const computer = (overrides: Partial<GpuComputer>): GpuComputer => ({ ...UNKNOWN_COMPUTER, ...overrides });
const filters = (overrides: Partial<GpuFilters> = {}): GpuFilters => ({ ...DEFAULT_GPU_FILTERS, ...overrides });

describe('modelInTitle', () => {
  it.each([
    ['Sapphire Pulse AMD Radeon RX 6600 8GB GDDR6', 'rx-6600'],
    ['XFX RX6600XT 8GB Merc', 'rx-6600-xt'],
    ['EVGA GeForce RTX 3060Ti FTW3', 'rtx-3060-ti'],
    ['MSI RTX-2060 SUPER Ventus', 'rtx-2060-super'],
    ['ASUS GTX 1080 TI 11GB', 'gtx-1080-ti'],
    ['Intel Arc A750 8GB', 'arc-a750'],
    ['ZOTAC RTX 3050 6GB Low Profile', 'rtx-3050-6gb'],
    ['Gigabyte RTX 3050 8GB', 'rtx-3050']
  ])('%s', (title, id) => {
    expect(modelInTitle(title)?.id).toBe(id);
  });

  it('is null for a card it does not know, or a title naming several', () => {
    expect(modelInTitle('RTX 3070 Ti 8GB')).toBeNull();
    expect(modelInTitle('RTX 4090 24GB')).toBeNull();
    expect(modelInTitle('Cable for RTX 3060 RTX 3070 RX 6600')).toBeNull();
  });
});

describe('isGraphicsCard', () => {
  it('drops broken cards, parts and laptop chips', () => {
    for (const title of ['RTX 3060 FOR PARTS', 'RX 6600 box only', 'RTX 2060 laptop', 'RTX 3060 cooling fan'])
      expect(isGraphicsCard(title)).toBe(false);
    expect(isGraphicsCard('ASUS Dual RTX 3060 2 fans, tested')).toBe(true);
  });
});

describe('lengthInTitle', () => {
  it('narrows the range by the fans named', () => {
    expect(lengthInTitle('RTX 3060 Mini ITX', [170, 325])).toEqual([170, 190]);
    expect(lengthInTitle('RTX 3060 Gaming X Trio', [170, 325])).toEqual([270, 325]);
    expect(lengthInTitle('RTX 3060', [170, 325])).toEqual([170, 325]);
  });
});

describe('fitOf', () => {
  it('compares the length with the case', () => {
    const small = computer({ maxLengthMm: 230 });
    expect(fitOf(model('rtx-3060'), 'RTX 3060 Trio', small).status).toBe('no');
    expect(fitOf(model('rtx-3060'), 'RTX 3060', small).status).toBe('check');
    expect(fitOf(model('rtx-3060'), 'RTX 3060 Mini', small).status).toBe('fits');
  });

  it('rules out cards an office computer cannot power', () => {
    const office = computer({ supplyWatts: 240, hasCable: false });
    expect(fitOf(model('rx-6600'), 'RX 6600', office).status).toBe('no');
    expect(fitOf(model('rtx-3050-6gb'), 'RTX 3050 6GB', office).status).toBe('check');
  });

  it('asks for the low-profile version in a slim case', () => {
    const slim = computer({ lowProfileOnly: true });
    expect(fitOf(model('rx-6400'), 'RX 6400 Low Profile', slim).status).toBe('fits');
    expect(fitOf(model('rx-6400'), 'RX 6400', slim).status).toBe('check');
    expect(fitOf(model('rx-6600'), 'RX 6600 low profile', slim).status).toBe('no');
  });
});

describe('betterPicks', () => {
  it('offers cards that could work once a picked one cannot', () => {
    const office = computer({ supplyWatts: 240, hasCable: false });
    expect(betterPicks(['rx-6600'], office)).toEqual(['gtx-1650', 'rx-6400', 'rtx-3050-6gb']);
    expect(betterPicks(['rx-6400'], office)).toBeNull();
    expect(betterPicks(['rx-6600'], UNKNOWN_COMPUTER)).toBeNull();
  });
});

describe('filterMatches', () => {
  const found = (titles: GpuListing[], overrides: Partial<GpuFilters> = {}, pc = UNKNOWN_COMPUTER) =>
    filterMatches(matchListings(titles, pc), filters(overrides)).map(({ listing: { title } }) => title);

  it('counts shipping in the price', () => {
    expect(found([listing('RX 6600', { price: 240, shipping: 20 })])).toEqual([]);
  });

  it('puts the most speed per dollar first and auctions last', () => {
    const cards = [
      listing('RX 6600 auction', { price: 60, isAuction: true }),
      listing('RX 6600 dear', { price: 200 }),
      listing('RX 6600 cheap', { price: 120 })
    ];
    expect(found(cards)).toEqual(['RX 6600 cheap', 'RX 6600 dear', 'RX 6600 auction']);
  });

  it('sorts auctions by end time with the rest after them', () => {
    const cards = [
      listing('RX 6600 b'),
      listing('RX 6600 late', { isAuction: true, endsAt: '2027-01-03T00:00:00Z' }),
      listing('RX 6600 a', { price: 100 }),
      listing('RX 6600 soon', { isAuction: true, endsAt: '2027-01-02T00:00:00Z' })
    ];
    expect(found(cards, { sort: 'ending' })).toEqual(['RX 6600 soon', 'RX 6600 late', 'RX 6600 a', 'RX 6600 b']);
  });

  it('hides cards that fit less surely as the fit filter tightens', () => {
    const cards = [listing('RTX 3060 Trio'), listing('RTX 3060'), listing('RTX 3060 Mini')];
    const pc = computer({ maxLengthMm: 230 });
    expect(found(cards, { fit: 'all' }, pc)).toHaveLength(3);
    expect(found(cards, { fit: 'possible' }, pc)).toEqual(['RTX 3060', 'RTX 3060 Mini']);
    expect(found(cards, { fit: 'sure' }, pc)).toEqual(['RTX 3060 Mini']);
  });

  it('keeps unknown cards only in a typed search', () => {
    const card = [listing('Quadro P2000')];
    expect(found(card)).toEqual([]);
    expect(found(card, { text: 'quadro' })).toEqual(['Quadro P2000']);
  });
});

describe('searchFor', () => {
  it('searches typed text instead of the picked cards', () => {
    expect(searchFor(filters({ text: ' rtx a2000 ' }))?.queries).toEqual(['rtx a2000']);
  });

  it('skips cards without enough memory, and is null with none left', () => {
    expect(searchFor(filters({ modelIds: ['rtx-2060', 'rtx-3060'], minVram: 8 }))?.queries).toEqual(['RTX 3060']);
    expect(searchFor(filters({ modelIds: [] }))).toBeNull();
  });
});

describe('computerFromCase', () => {
  it('keeps the power supply already entered when the link is only a case', () => {
    const specs = {
      name: 'NZXT H510',
      maxLengthMm: 381,
      slots: 7,
      lowProfileOnly: false,
      powerSupplyWatts: null,
      hasGpuPowerCable: null,
      summary: '',
      sourceUrl: null,
      confidence: 'high' as const
    };
    expect(computerFromCase(specs, computer({ supplyWatts: 500, hasCable: true }))).toMatchObject({
      maxLengthMm: 381,
      supplyWatts: 500,
      hasCable: true
    });
  });
});

describe('parseSavedGpuState', () => {
  it('falls back to the defaults', () => {
    for (const saved of [null, 'nonsense', 'null', '{}'])
      expect(parseSavedGpuState(saved)).toEqual({
        filters: DEFAULT_GPU_FILTERS,
        computer: UNKNOWN_COMPUTER,
        caseId: null
      });
  });
});

describe('timeLeft', () => {
  const now = Date.parse('2027-01-01T00:00:00Z');
  it('shortens with the time left', () => {
    expect(timeLeft('2027-01-03T05:00:00Z', now)).toBe('2d 5h left');
    expect(timeLeft('2027-01-01T03:20:00Z', now)).toBe('3h 20m left');
    expect(timeLeft('2026-12-31T23:00:00Z', now)).toBe('Ended');
  });
});
