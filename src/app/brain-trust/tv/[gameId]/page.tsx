import type { Viewport } from 'next';

import { ScreenBackground } from '@/components/brain-trust/ScreenBackground';
import { TvScreen } from '@/components/brain-trust/TvScreen';

export const metadata = {
  title: 'Brain Trust'
};

export const viewport: Viewport = {
  themeColor: '#070d22'
};

interface BrainTrustTvPageProps {
  params: Promise<{ gameId: string }>;
}

export default async function BrainTrustTvPage({ params }: BrainTrustTvPageProps) {
  const { gameId } = await params;
  return (
    <>
      <ScreenBackground />
      <TvScreen gameId={gameId} />
    </>
  );
}
