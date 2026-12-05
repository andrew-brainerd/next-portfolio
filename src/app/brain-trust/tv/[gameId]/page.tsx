import { TvScreen } from '@/components/brain-trust/TvScreen';

export const metadata = {
  title: 'Brain Trust'
};

interface BrainTrustTvPageProps {
  params: Promise<{ gameId: string }>;
}

export default async function BrainTrustTvPage({ params }: BrainTrustTvPageProps) {
  const { gameId } = await params;
  return <TvScreen gameId={gameId} />;
}
