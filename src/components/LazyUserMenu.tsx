'use client';

import dynamic from 'next/dynamic';

// Firebase comes with the menu, so only signed-in visitors download it
export const LazyUserMenu = dynamic(() => import('@/components/UserMenu').then(m => m.UserMenu), {
  ssr: false,
  loading: () => <span className="block h-8 w-8 rounded-full bg-surface-raised" />
});
