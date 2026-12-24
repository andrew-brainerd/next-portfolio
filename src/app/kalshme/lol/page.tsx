import { LoLEsportsTabs } from '@/components/kalshi/LoLEsportsTabs';

export const metadata = {
  title: 'Kalshme - LoL Esports Markets',
  description: 'Browse League of Legends esports markets on Kalshi'
};

export default function LoLEsportsPage() {
  return (
    <div className="page-shell py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">League of Legends Esports Markets</h1>
        <p className="text-muted">Browse prediction markets for major LoL leagues</p>
      </div>

      <LoLEsportsTabs />
    </div>
  );
}
