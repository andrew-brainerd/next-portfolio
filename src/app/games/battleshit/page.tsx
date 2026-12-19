import type { Metadata } from 'next';

import { Battleshit } from '@/components/battleshit/Battleshit';
import { BATTLESHIT_ROUTE } from '@/constants/routes';

export const metadata: Metadata = {
  title: 'Battleshit',
  description: 'Flush the enemy fleet before you run out of plungers.',
  alternates: { canonical: BATTLESHIT_ROUTE }
};

export default function BattleshitPage() {
  return <Battleshit />;
}
