'use client';

import { useEffect, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useTheme } from 'hooks/useTheme';
import { THEME_EXEMPT_ROUTES } from '@/constants/themeRoutes';
import { effectiveColorMode, resolveColorMode } from '@/utils/theme';

const SignedInSync = dynamic(() => import('@/components/SignedInSync').then(m => m.SignedInSync), { ssr: false });

const LIGHT_QUERY = '(prefers-color-scheme: light)';

const subscribeToSystem = (onChange: () => void) => {
  const query = window.matchMedia(LIGHT_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const systemPrefersLight = () => window.matchMedia(LIGHT_QUERY).matches;

interface ThemeProviderProps {
  isLoggedIn: boolean;
  children: React.ReactNode;
}

export default function ThemeProvider({ isLoggedIn, children }: ThemeProviderProps) {
  const pathname = usePathname();
  const { mode, accent, hydrated, hydrate, setResolvedMode } = useTheme();
  const prefersLight = useSyncExternalStore(subscribeToSystem, systemPrefersLight, () => false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setResolvedMode(resolveColorMode(mode, prefersLight));
  }, [mode, prefersLight, setResolvedMode]);

  // Until hydrated, keep the attributes the inline <head> script set from localStorage
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.setAttribute('data-color-mode', effectiveColorMode(mode, prefersLight, pathname, THEME_EXEMPT_ROUTES));
    root.setAttribute('data-accent', accent);
  }, [hydrated, mode, accent, prefersLight, pathname]);

  return (
    <>
      {children}
      {isLoggedIn && <SignedInSync />}
    </>
  );
}
