'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';

import { getKalshiPositions } from '@/api/kalshi';
import { MarketPositionWithDetails } from '@/types/kalshi';
import { formatDollars, formatSignedDollars, kalshiEventUrl, summarizePosition, toneOf, totalPositions } from '@/utils/kalshi';
import { EmptyState, PortfolioSkeleton, Row, RowList, SectionTitle, SidePill, SummaryHero, toneClass } from './PortfolioUI';

interface PositionRowProps {
  position: MarketPositionWithDetails;
}

const PositionRow = ({ position }: PositionRowProps) => {
  const { side, contracts, exposure, averageCents, profitIfWin, bidCents } = summarizePosition(position);

  return (
    <Row href={kalshiEventUrl(position.market?.event_ticker)}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-fg">{position.market?.title ?? position.ticker}</p>
        {position.market?.subtitle && <p className="truncate text-xs text-subtle">{position.market.subtitle}</p>}
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <SidePill side={side} />
          <span className="tabular-nums">
            {contracts} at {averageCents}¢
          </span>
          {bidCents !== undefined && <span className="tabular-nums">· now {bidCents}¢</span>}
          {position.resting_orders_count > 0 && (
            <span className="text-warning">· {position.resting_orders_count} resting</span>
          )}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-semibold tabular-nums text-fg">{formatDollars(exposure)}</p>
        <p className={`text-xs tabular-nums ${toneClass(toneOf(profitIfWin))}`}>
          {formatSignedDollars(profitIfWin)} if it wins
        </p>
      </div>
    </Row>
  );
};

export const PositionsContent = () => {
  const [positions, setPositions] = useState<MarketPositionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activePositions = useMemo(() => positions.filter(p => p.position !== 0), [positions]);
  const totals = useMemo(() => totalPositions(activePositions), [activePositions]);

  useEffect(() => {
    let isMounted = true;

    getKalshiPositions()
      .then(data => {
        if (isMounted) setPositions(data);
      })
      .catch(err => {
        if (isMounted) setError(err instanceof Error ? err.message : 'An error occurred');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) return <PortfolioSkeleton />;

  if (error) {
    return <div className="rounded-lg border border-danger bg-danger/10 p-4 text-danger">{error}</div>;
  }

  if (activePositions.length === 0) {
    return (
      <EmptyState title="No open positions">
        <p>
          Nothing riding right now.{' '}
          <Link href="/kalshme/lol" className="text-link hover:underline">
            Browse LoL esports markets
          </Link>
        </p>
      </EmptyState>
    );
  }

  return (
    <>
      <SummaryHero
        label="In open positions"
        value={formatDollars(totals.exposure)}
        stats={[
          { label: 'Positions', value: String(totals.count) },
          { label: 'Pays if all win', value: formatDollars(totals.payoutIfAllWin) },
          {
            label: 'Profit if all win',
            value: formatSignedDollars(totals.profitIfAllWin),
            tone: toneOf(totals.profitIfAllWin)
          }
        ]}
      />
      <SectionTitle>Positions</SectionTitle>
      <RowList>
        {activePositions.map(position => (
          <PositionRow key={position.ticker} position={position} />
        ))}
      </RowList>
    </>
  );
};
