'use client';

import { MoonIcon } from '@/components/icons/MoonIcon';
import { SunIcon } from '@/components/icons/SunIcon';
import { THEME_MIGRATED_ROUTES } from '@/constants/themeRoutes';
import { isThemeMigratedRoute } from '@/utils/theme';
import { useTheme } from 'hooks/useTheme';

interface ThemeToggleProps {
  pathname: string;
  className?: string;
}

// Switches between explicit light and dark; "System" is chosen in Settings → Appearance
export const ThemeToggle = ({ pathname, className = '' }: ThemeToggleProps) => {
  const { resolvedMode, hydrated, setMode } = useTheme();

  // Pages not yet migrated always render dark, so the toggle would do nothing there
  if (!hydrated || !isThemeMigratedRoute(pathname, THEME_MIGRATED_ROUTES)) return null;

  const next = resolvedMode === 'dark' ? 'light' : 'dark';
  const Icon = resolvedMode === 'dark' ? SunIcon : MoonIcon;

  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`flex cursor-pointer items-center transition-colors ${className}`}
    >
      <Icon className="h-6 w-6" aria-hidden="true" />
    </button>
  );
};
