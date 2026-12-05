import type { Viewport } from 'next';

import { PlayScreen } from '@/components/brain-trust/PlayScreen';
import { normalizeJoinCode } from '@/utils/brainTrust';

export const metadata = {
  title: 'Brain Trust'
};

// A controller is tapped fast; an accidental zoom mid-question costs an answer.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover'
};

interface BrainTrustPlayPageProps {
  params: Promise<{ code: string }>;
}

export default async function BrainTrustPlayPage({ params }: BrainTrustPlayPageProps) {
  const { code } = await params;
  return (
    <div className="touch-manipulation overscroll-none">
      <PlayScreen code={normalizeJoinCode(code)} />
    </div>
  );
}
