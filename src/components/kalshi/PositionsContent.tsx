'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';

import { getKalshiPositions } from '@/api/kalshi';
import { Loading } from '@/components/Loading';
import { MarketPositionWithDetails } from '@/types/kalshi';

const formatDollars = (dollars: string | number): string => {
  const num = typeof dollars === 'string' ? parseFloat(dollars) : dollars;
  const isNegative = num < 0;
  const formatted = `$${Math.abs(num).toFixed(2)}`;
  return isNegative ? `-${formatted}` : formatted;
};

const formatCents = (cents: number): string => {
  return `${cents}¢`;
};

const PositionCard = ({ position }: { position: MarketPositionWithDetails }) => {
  const isYes = position.position > 0;
  const contracts = Math.abs(position.position);
  const positionSide = isYes ? 'YES' : 'NO';
  const positionColor = isYes ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger';
  const kalshiUrl = position.market?.event_ticker ? `https://kalshi.com/events/${position.market.event_ticker}` : null;

  // Current odds from market
  const currentBid = isYes ? position.market?.yes_bid : position.market?.no_bid;
  const currentAsk = isYes ? position.market?.yes_ask : position.market?.no_ask;

  // Potential profit if position wins: (contracts × $1.00) - exposure
  const exposure = parseFloat(position.market_exposure_dollars);
  const potentialPayout = contracts * 1.0;
  const potentialProfit = potentialPayout - exposure;

  const content = (
    <>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 pr-4">
          <h3 className="font-semibold text-fg">{position.market?.title ?? position.ticker}</h3>
          {position.market?.subtitle && <p className="text-muted text-sm mt-1">{position.market.subtitle}</p>}
        </div>
        <span className={`px-2 py-1 rounded text-xs font-semibold ${positionColor}`}>{positionSide}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-muted">Contracts: </span>
          <span className="text-fg font-medium">{contracts}</span>
        </div>
        <div>
          <span className="text-muted">Exposure: </span>
          <span className="text-fg font-medium">{formatDollars(exposure)}</span>
        </div>
        {currentBid !== undefined && currentAsk !== undefined && (
          <div>
            <span className="text-muted">Current Odds: </span>
            <span className={isYes ? 'text-success' : 'text-danger'}>
              {formatCents(currentBid)}/{formatCents(currentAsk)}
            </span>
          </div>
        )}
        <div>
          <span className="text-muted">If Win: </span>
          <span className={potentialProfit >= 0 ? 'text-success' : 'text-danger'}>
            {potentialProfit >= 0 ? '+' : ''}
            {formatDollars(potentialProfit)}
          </span>
        </div>
      </div>

      {position.resting_orders_count > 0 && (
        <div className="mt-3 text-sm">
          <span className="text-muted">Resting Orders: </span>
          <span className="text-warning">{position.resting_orders_count}</span>
        </div>
      )}
    </>
  );

  if (kalshiUrl) {
    return (
      <a
        href={kalshiUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-surface border border-line rounded-lg p-4 hover:border-accent hover:bg-surface-raised transition-colors"
      >
        {content}
      </a>
    );
  }

  return <div className="bg-surface border border-line rounded-lg p-4">{content}</div>;
};

export const PositionsContent = () => {
  const [positions, setPositions] = useState<MarketPositionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter for active positions (positions where we currently hold contracts)
  const activePositions = useMemo(() => positions.filter(p => p.position !== 0), [positions]);

  // Calculate position stats
  const positionStats = useMemo(() => {
    return activePositions.reduce(
      (acc, p) => {
        const exposure = parseFloat(p.market_exposure_dollars);
        const contracts = Math.abs(p.position);
        const potentialPayout = contracts * 1.0;
        const potentialProfit = potentialPayout - exposure;

        acc.totalExposure += exposure;
        acc.totalPotentialProfit += potentialProfit;
        return acc;
      },
      { totalExposure: 0, totalPotentialProfit: 0 }
    );
  }, [activePositions]);

  useEffect(() => {
    let isMounted = true;

    const doFetch = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await getKalshiPositions();
        if (isMounted) {
          setPositions(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    doFetch();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loading />
      </div>
    );
  }

  if (error) {
    return <div className="bg-danger/10 border border-danger rounded-lg p-4 text-danger">{error}</div>;
  }

  return (
    <>
      {activePositions.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-surface border border-line rounded-lg">
          <div>
            <p className="text-muted text-sm">Positions</p>
            <p className="text-xl font-semibold text-fg">{activePositions.length}</p>
          </div>
          <div>
            <p className="text-muted text-sm">Total Exposure</p>
            <p className="text-xl font-semibold text-fg">{formatDollars(positionStats.totalExposure)}</p>
          </div>
          <div>
            <p className="text-muted text-sm">If All Win</p>
            <p
              className={`text-xl font-semibold ${positionStats.totalPotentialProfit >= 0 ? 'text-success' : 'text-danger'}`}
            >
              {positionStats.totalPotentialProfit >= 0 ? '+' : ''}
              {formatDollars(positionStats.totalPotentialProfit)}
            </p>
          </div>
        </div>
      )}

      {activePositions.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted mb-4">No active positions found.</p>
          <Link href="/kalshme/lol" className="text-link hover:opacity-80 underline">
            Browse LoL Esports Markets
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activePositions.map(position => (
            <PositionCard key={position.ticker} position={position} />
          ))}
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-line">
        <Link href="/kalshme/lol" className="text-link hover:opacity-80">
          Browse LoL Esports Markets →
        </Link>
      </div>
    </>
  );
};
