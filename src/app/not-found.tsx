import type { Metadata } from 'next';

import { Win95NotFound } from '@/components/win95/Win95NotFound';

export const metadata: Metadata = { title: 'Page not found' };

const NotFound = () => <Win95NotFound />;

export default NotFound;
