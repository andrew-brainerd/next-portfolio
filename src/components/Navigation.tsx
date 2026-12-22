'use client';

import Link from 'next/link';

import { LazyUserMenu } from '@/components/LazyUserMenu';
import { SectionsMenu } from '@/components/SectionsMenu';
import { ThemeToggle } from '@/components/ThemeToggle';
import { HomeIcon } from '@/components/icons/HomeIcon';
import { STEAM_ONLY_NAV_LINKS } from '@/constants/sections';
import { isActivePath } from '@/utils/navigation';
import { GAME_NIGHTS_ROUTE, LOGIN_ROUTE } from 'constants/routes';

interface NavigationProps {
  isLoggedIn: boolean;
  isSteamOnly: boolean;
  pathname: string;
}

export const Navigation = ({ isLoggedIn, isSteamOnly, pathname }: NavigationProps) => {
  // Everything else lives in the Sections menu (navigation spec OQ-02)
  const links = isSteamOnly ? STEAM_ONLY_NAV_LINKS : [];
  const iconColor = 'text-fg hover:text-link';

  return (
    <nav className="border-b border-line/60">
      <div className="container mx-auto px-3 py-4">
        <div className="flex justify-between items-center">
          <Link
            href={isSteamOnly ? GAME_NIGHTS_ROUTE : '/'}
            aria-label="Home"
            className="text-fg hover:text-link transition-colors"
          >
            <HomeIcon className="w-7 h-7" />
          </Link>

          <div className="flex items-center gap-5">
            {links.map(link => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`text-sm leading-none transition-colors ${active ? 'text-link' : iconColor}`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Steam-only accounts have a single destination (condensate spec FR-48) */}
            {!isSteamOnly && <SectionsMenu isLoggedIn={isLoggedIn} className={iconColor} />}

            <ThemeToggle pathname={pathname} className={iconColor} />

            {isLoggedIn ? (
              <LazyUserMenu />
            ) : (
              <Link
                href={`${LOGIN_ROUTE}?from=${encodeURIComponent(pathname)}`}
                className={`${iconColor} transition-colors`}
                aria-label="Login"
              >
                <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M20 21c0-3.31-3.58-6-8-6s-8 2.69-8 6" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
