import type { GroupedSections, SectionGroup, SectionLink } from '@/types/navigation';

// '/' only matches the home page; any other href matches itself and its sub-routes
export const isActivePath = (pathname: string, href: string): boolean =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

export const visibleSections = (sections: readonly SectionLink[], isLoggedIn: boolean): SectionLink[] =>
  sections.filter(section => isLoggedIn || !section.requiresLogin);

// Keeps group order and drops empty groups
export const groupSections = (
  groups: readonly SectionGroup[],
  sections: readonly SectionLink[]
): GroupedSections[] =>
  groups
    .map(group => ({ group, sections: sections.filter(section => section.group === group.id) }))
    .filter(entry => entry.sections.length > 0);
