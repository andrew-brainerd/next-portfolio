import type { Metadata } from 'next';

import { Battleshit3D } from '@/components/battleshit3d/Battleshit3D';
import { BATTLESHIT_3D_ROUTE } from '@/constants/routes';

export const metadata: Metadata = {
  title: 'Battleshit 3D',
  description: 'Flush the enemy fleet before you run out of plungers, now in a giant 3D toilet bowl.',
  alternates: { canonical: BATTLESHIT_3D_ROUTE },
  // Unlisted until launch (spec docs/specs/battleshit-3d.md phase 3E)
  robots: { index: false, follow: false }
};

export default function Battleshit3DPage() {
  return <Battleshit3D />;
}
