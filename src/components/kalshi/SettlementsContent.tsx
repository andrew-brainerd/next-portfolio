'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, useMemo } from 'react';

import { getKalshiSettlements } from '@/api/kalshi';
import { SettlementWithDetails } from '@/types/kalshi';
import {
  formatDollars,
  formatSignedDollars,
  kalshiEventUrl,
  settlementPnl,
  toneOf,
  totalSettlements
} from '@/utils/kalshi';
import { EmptyState, PortfolioSkeleton, Row, RowList, SectionTitle, SidePill, SummaryHero, toneClass } from './PortfolioUI';

// recharts is ~330KB — only ship it when the chart actually renders.
const PnLChart = dynamic(() => import('./PnLChart').then(m => m.PnLChart), { ssr: false });

const formatDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

interface SettlementRowProps {
  settlement: SettlementWithDetails;
}

const SettlementRow = ({ settlement }: SettlementRowProps) => {
  const pnl = settlementPnl(settlement);
  const yesCount = parseFloat(settlement.yes_count_fp) || 0;
  const noCount = parseFloat(settlement.no_count_fp) || 0;
  const held = [yesCount > 0 && `${yesCount} YES`, noCount > 0 && `${noCount} NO`].filter(Boolean).join(' + ');

  return (
    <Row href={kalshiEventUrl(settlement.market?.event_ticker)}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-fg">{settlement.market?.title ?? settlement.ticker}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1">
            Resolved <SidePill side={settlement.market_result} />
          </span>
          {held && <span className="tabular-nums">· held {held}</span>}
          <span>· {formatDate(settlement.settled_time)}</span>
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className={`font-semibold tabular-nums ${toneClass(toneOf(pnl))}`}>{formatSignedDollars(pnl)}</p>
        <p className="text-xs tabular-nums text-muted">paid {formatDollars(settlement.revenue / 100)}</p>
      </div>
    </Row>
  );
};

export const SettlementsContent = () => {
  const [settlements, setSettlements] = useState<SettlementWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(() => totalSettlements(settlements), [settlements]);
  const newestFirst = useMemo(
    () => [...settlements].sort((a, b) => new Date(b.settled_time).getTime() - new Date(a.settled_time).getTime()),
    [settlements]
  );

  useEffect(() => {
    let isMounted = true;

    getKalshiSettlements()
      .then(data => {
        if (isMounted) setSettlements(data);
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

  if (settlements.length === 0) {
    return (
      <EmptyState title="No settled markets yet">
        <p>Markets show up here with their profit or loss once they resolve.</p>
      </EmptyState>
    );
  }

  return (
    <>
      <SummaryHero
        label="Net P&L"
        value={formatSignedDollars(totals.netPnl)}
        tone={toneOf(totals.netPnl)}
        caption={`Across ${settlements.length} settled ${settlements.length === 1 ? 'market' : 'markets'}`}
        stats={[
          { label: 'Win rate', value: totals.winRate === null ? '—' : `${totals.winRate.toFixed(0)}%` },
          { label: 'Wins / losses', value: `${totals.wins} / ${totals.losses}` },
          { label: 'Best', value: formatSignedDollars(totals.best), tone: toneOf(totals.best) },
          { label: 'Worst', value: formatSignedDollars(totals.worst), tone: toneOf(totals.worst) }
        ]}
      />
      <PnLChart settlements={settlements} />
      <SectionTitle>History</SectionTitle>
      <RowList>
        {newestFirst.map(settlement => (
          <SettlementRow key={`${settlement.ticker}-${settlement.settled_time}`} settlement={settlement} />
        ))}
      </RowList>
    </>
  );
};
