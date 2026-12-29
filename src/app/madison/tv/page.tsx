import type { Metadata } from 'next';

import { TvShowroom } from '@/components/madison/tv/TvShowroom';

export const metadata: Metadata = {
  title: 'Madison TV',
  description: 'Gaming TVs drawn to scale on the living room wall',
  robots: { index: false, follow: false }
};

export default function MadisonTvPage() {
  return <TvShowroom />;
}
