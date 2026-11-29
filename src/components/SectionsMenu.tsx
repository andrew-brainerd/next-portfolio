'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { AppsIcon } from '@/components/icons/AppsIcon';
import { SECTION_GROUPS, SECTIONS } from '@/constants/sections';
import { groupSections, isActivePath, visibleSections } from '@/utils/navigation';
import type { SectionLink } from '@/types/navigation';

interface SectionsMenuProps {
  isLoggedIn: boolean;
  className?: string;
}

interface SectionTileProps {
  section: SectionLink;
  active: boolean;
  onNavigate: () => void;
}

const SectionTile = ({ section, active, onNavigate }: SectionTileProps) => (
  <Link
    href={section.href}
    onClick={onNavigate}
    aria-current={active ? 'page' : undefined}
    className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors ${
      active ? 'bg-accent-soft text-link' : 'text-fg hover:bg-surface-raised'
    }`}
  >
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
        active ? 'bg-accent text-on-accent' : 'bg-surface-raised text-fg'
      }`}
      aria-hidden="true"
    >
      {section.Icon ? (
        <section.Icon className="h-5 w-5 fill-current" />
      ) : (
        <span className="text-sm font-semibold">{section.label.charAt(0)}</span>
      )}
    </span>
    <span className="truncate">{section.label}</span>
  </Link>
);

// Every section on the site, grouped (spec docs/specs/navigation.md DEC-01). Below the nav breakpoint the panel spans
// the viewport instead of hanging off the button.
export const SectionsMenu = ({ isLoggedIn, className = '' }: SectionsMenuProps) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const grouped = groupSections(SECTION_GROUPS, visibleSections(SECTIONS, isLoggedIn));

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="All sections"
        title="All sections"
        className={`flex cursor-pointer items-center gap-2 transition-colors ${open ? 'text-link' : ''} ${className}`}
      >
        <AppsIcon className="h-6 w-6 fill-current" aria-hidden="true" />
      </button>
      {open && (
        <nav
          id={panelId}
          aria-label="All sections"
          className="fixed inset-x-3 top-16 z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl border border-line bg-surface p-3 shadow-xl nav:absolute nav:inset-x-auto nav:right-0 nav:top-full nav:mt-3 nav:w-[34rem]"
        >
          {grouped.map(({ group, sections }) => (
            <section key={group.id} className="mb-2 last:mb-0">
              <h2 className="px-2.5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-subtle">
                {group.label}
              </h2>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {sections.map(section => (
                  <SectionTile
                    key={section.href}
                    section={section}
                    active={isActivePath(pathname, section.href)}
                    onNavigate={() => setOpen(false)}
                  />
                ))}
              </div>
            </section>
          ))}
        </nav>
      )}
    </div>
  );
};
