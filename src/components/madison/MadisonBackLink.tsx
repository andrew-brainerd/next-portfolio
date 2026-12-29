import Link from 'next/link';

import { MADISON_ROUTE } from '@/constants/routes';

export const MadisonBackLink = () => (
  <Link href={MADISON_ROUTE} className="text-sm text-link hover:underline">
    ← Madison
  </Link>
);
