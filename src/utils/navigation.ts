import { BREADCRUMB_LABELS, BREADCRUMB_OVERRIDES } from '@/constants/breadcrumbs';
import type { Breadcrumb, GroupedSections, SectionGroup, SectionLink } from '@/types/navigation';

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

/** The named pages above a path, outermost first. The page itself is left to its own title. */
export const breadcrumbsFor = (pathname: string): Breadcrumb[] => {
  if (BREADCRUMB_OVERRIDES[pathname]) return BREADCRUMB_OVERRIDES[pathname];
  const parts = pathname.split('/').filter(Boolean);
  return parts.slice(0, -1).flatMap((_, index) => {
    const href = `/${parts.slice(0, index + 1).join('/')}`;
    const label = BREADCRUMB_LABELS[href];
    return label ? [{ href, label }] : [];
  });
};
