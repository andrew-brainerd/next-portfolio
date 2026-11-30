import type { KalshiOrder, MarketPositionWithDetails, SettlementWithDetails } from '@/types/kalshi';

export type Tone = 'up' | 'down' | 'flat';

export const toneOf = (value: number): Tone => (value > 0 ? 'up' : value < 0 ? 'down' : 'flat');

export const formatDollars = (value: number): string =>
  `${value < 0 ? '-' : ''}$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// "+$4.20" / "-$1.00" / "$0.00"
export const formatSignedDollars = (value: number): string => `${value > 0 ? '+' : ''}${formatDollars(value)}`;

export const kalshiEventUrl = (eventTicker?: string | null): string | null =>
  eventTicker ? `https://kalshi.com/events/${eventTicker}` : null;

export interface PositionSummary {
  side: 'yes' | 'no';
  contracts: number;
  exposure: number;
  // Cost per contract in cents
  averageCents: number;
  // Each contract pays $1 if it wins
  profitIfWin: number;
  bidCents?: number;
  askCents?: number;
}

export const summarizePosition = (position: MarketPositionWithDetails): PositionSummary => {
  const side = position.position > 0 ? 'yes' : 'no';
  const contracts = Math.abs(position.position);
  const exposure = parseFloat(position.market_exposure_dollars) || 0;
  return {
    side,
    contracts,
    exposure,
    averageCents: contracts > 0 ? Math.round((exposure / contracts) * 100) : 0,
    profitIfWin: contracts - exposure,
    bidCents: side === 'yes' ? position.market?.yes_bid : position.market?.no_bid,
    askCents: side === 'yes' ? position.market?.yes_ask : position.market?.no_ask
  };
};

export interface PositionTotals {
  count: number;
  exposure: number;
  payoutIfAllWin: number;
  profitIfAllWin: number;
}

export const totalPositions = (positions: MarketPositionWithDetails[]): PositionTotals =>
  positions.reduce<PositionTotals>(
    (acc, position) => {
      const { contracts, exposure, profitIfWin } = summarizePosition(position);
      return {
        count: acc.count + 1,
        exposure: acc.exposure + exposure,
        payoutIfAllWin: acc.payoutIfAllWin + contracts,
        profitIfAllWin: acc.profitIfAllWin + profitIfWin
      };
    },
    { count: 0, exposure: 0, payoutIfAllWin: 0, profitIfAllWin: 0 }
  );

// Revenue minus what the contracts cost and the fees, in dollars
export const settlementPnl = (settlement: SettlementWithDetails): number =>
  settlement.revenue / 100 -
  (settlement.yes_total_cost + settlement.no_total_cost) / 100 -
  (parseFloat(settlement.fee_cost) || 0);

export interface SettlementTotals {
  netPnl: number;
  wins: number;
  losses: number;
  // Share of settlements that made money among those that made or lost money; null when none did
  winRate: number | null;
  best: number;
  worst: number;
}

export const totalSettlements = (settlements: SettlementWithDetails[]): SettlementTotals => {
  const pnls = settlements.map(settlementPnl);
  const wins = pnls.filter(p => p > 0).length;
  const losses = pnls.filter(p => p < 0).length;
  return {
    netPnl: pnls.reduce((sum, p) => sum + p, 0),
    wins,
    losses,
    winRate: wins + losses > 0 ? (wins / (wins + losses)) * 100 : null,
    best: pnls.length ? Math.max(0, ...pnls) : 0,
    worst: pnls.length ? Math.min(0, ...pnls) : 0
  };
};

export const orderPriceCents = (order: KalshiOrder): number => (order.side === 'yes' ? order.yes_price : order.no_price);

// "Bought 10 YES at 45¢" / "Bought 3 of 10 YES at 45¢"
export const describeOrder = (order: KalshiOrder): string => {
  const partial = order.fill_count > 0 && order.fill_count < order.initial_count;
  const verb = order.action === 'buy' ? 'Bought' : 'Sold';
  const count = partial ? `${order.fill_count} of ${order.initial_count}` : `${order.initial_count}`;
  return `${verb} ${count} ${order.side.toUpperCase()} at ${orderPriceCents(order)}¢`;
};
