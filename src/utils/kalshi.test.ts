import { describe, it, expect } from 'vitest';
import type { KalshiOrder, MarketPositionWithDetails, SettlementWithDetails } from '@/types/kalshi';
import {
  describeOrder,
  formatDollars,
  formatSignedDollars,
  kalshiEventUrl,
  settlementPnl,
  summarizePosition,
  toneOf,
  totalPositions,
  totalSettlements
} from './kalshi';

const position = (count: number, exposureDollars: string) =>
  ({
    ticker: `T${count}`,
    position: count,
    market_exposure_dollars: exposureDollars,
    market: { yes_bid: 40, yes_ask: 42, no_bid: 57, no_ask: 60 }
  }) as MarketPositionWithDetails;

const settlement = (revenue: number, yesCost: number, noCost: number, fee = '0') =>
  ({ revenue, yes_total_cost: yesCost, no_total_cost: noCost, fee_cost: fee }) as SettlementWithDetails;

describe('formatting', () => {
  it('formats dollars with separators and a leading minus', () => {
    expect(formatDollars(1234.5)).toBe('$1,234.50');
    expect(formatDollars(-3)).toBe('-$3.00');
  });

  it('signs gains but not zero', () => {
    expect(formatSignedDollars(4.2)).toBe('+$4.20');
    expect(formatSignedDollars(-1)).toBe('-$1.00');
    expect(formatSignedDollars(0)).toBe('$0.00');
  });

  it('maps values to tones', () => {
    expect([toneOf(1), toneOf(-1), toneOf(0)]).toEqual(['up', 'down', 'flat']);
  });

  it('builds Kalshi event links only when there is a ticker', () => {
    expect(kalshiEventUrl('EVT')).toBe('https://kalshi.com/events/EVT');
    expect(kalshiEventUrl(null)).toBeNull();
  });
});

describe('summarizePosition', () => {
  it('reads a YES position', () => {
    expect(summarizePosition(position(10, '4.50'))).toEqual({
      side: 'yes',
      contracts: 10,
      exposure: 4.5,
      averageCents: 45,
      profitIfWin: 5.5,
      bidCents: 40,
      askCents: 42
    });
  });

  it('reads a NO position from a negative count and uses the NO book', () => {
    const summary = summarizePosition(position(-4, '2.40'));
    expect(summary).toMatchObject({ side: 'no', contracts: 4, averageCents: 60, bidCents: 57, askCents: 60 });
    expect(summary.profitIfWin).toBeCloseTo(1.6);
  });
});

describe('totalPositions', () => {
  it('sums exposure, payout and profit', () => {
    const totals = totalPositions([position(10, '4.50'), position(-4, '2.40')]);
    expect(totals.count).toBe(2);
    expect(totals.exposure).toBeCloseTo(6.9);
    expect(totals.payoutIfAllWin).toBe(14);
    expect(totals.profitIfAllWin).toBeCloseTo(7.1);
  });
});

describe('settlements', () => {
  it('subtracts cost and fees from revenue', () => {
    expect(settlementPnl(settlement(1000, 450, 0, '0.25'))).toBeCloseTo(5.25);
    expect(settlementPnl(settlement(0, 300, 0))).toBeCloseTo(-3);
  });

  it('totals wins, losses, win rate, best and worst', () => {
    const totals = totalSettlements([settlement(1000, 450, 0), settlement(0, 300, 0), settlement(200, 200, 0)]);
    expect(totals.netPnl).toBeCloseTo(2.5);
    expect(totals).toMatchObject({ wins: 1, losses: 1, winRate: 50 });
    expect(totals.best).toBeCloseTo(5.5);
    expect(totals.worst).toBeCloseTo(-3);
  });

  it('has no win rate without decided settlements', () => {
    expect(totalSettlements([]).winRate).toBeNull();
  });
});

describe('describeOrder', () => {
  const order = (overrides: Partial<KalshiOrder>) =>
    ({
      side: 'yes',
      action: 'buy',
      yes_price: 45,
      no_price: 55,
      initial_count: 10,
      fill_count: 10,
      ...overrides
    }) as KalshiOrder;

  it('describes filled buys and sells at the side price', () => {
    expect(describeOrder(order({}))).toBe('Bought 10 YES at 45¢');
    expect(describeOrder(order({ side: 'no', action: 'sell' }))).toBe('Sold 10 NO at 55¢');
  });

  it('shows partial fills', () => {
    expect(describeOrder(order({ fill_count: 3 }))).toBe('Bought 3 of 10 YES at 45¢');
  });
});
