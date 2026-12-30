import { describe, it, expect } from 'vitest';
import { SECTION_GROUPS, SECTIONS } from '@/constants/sections';
import type { SectionLink } from '@/types/navigation';
import { breadcrumbsFor, groupSections, isActivePath, visibleSections } from './navigation';

const section = (href: string, group: SectionLink['group'], requiresLogin: boolean): SectionLink => ({
  href,
  label: href,
  group,
  requiresLogin
});

describe('isActivePath', () => {
  it('matches a route and its sub-routes but not lookalikes', () => {
    expect(isActivePath('/apps', '/apps')).toBe(true);
    expect(isActivePath('/apps/condensate', '/apps')).toBe(true);
    expect(isActivePath('/appsx', '/apps')).toBe(false);
  });

  it('matches "/" only on the home page', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/apps', '/')).toBe(false);
  });
});

describe('visibleSections', () => {
  const sections = [section('/a', 'play', false), section('/b', 'play', true)];

  it('hides private sections from logged-out visitors', () => {
    expect(visibleSections(sections, false).map(s => s.href)).toEqual(['/a']);
  });

  it('shows everything when logged in', () => {
    expect(visibleSections(sections, true).map(s => s.href)).toEqual(['/a', '/b']);
  });
});

describe('groupSections', () => {
  it('keeps group order and drops empty groups', () => {
    const grouped = groupSections(SECTION_GROUPS, [section('/d', 'downloads', false), section('/p', 'play', false)]);
    expect(grouped.map(g => g.group.id)).toEqual(['play', 'downloads']);
  });
});

describe('SECTIONS', () => {
  it('has unique hrefs in known groups', () => {
    const hrefs = SECTIONS.map(s => s.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    const groupIds = SECTION_GROUPS.map(g => g.id);
    expect(SECTIONS.every(s => groupIds.includes(s.group))).toBe(true);
  });
});

describe('breadcrumbsFor', () => {
  const labels = (pathname: string) => breadcrumbsFor(pathname).map(({ label }) => label);

  it('names the pages above, but not the page itself', () => {
    expect(breadcrumbsFor('/madison/zillow/abc123')).toEqual([
      { href: '/madison', label: 'Madison' },
      { href: '/madison/zillow', label: 'Homes' }
    ]);
    expect(labels('/madison')).toEqual([]);
    expect(labels('/')).toEqual([]);
  });

  it('skips parts of the address that are not pages', () => {
    expect(labels('/scorebook/frisbee-golf/r1/join')).toEqual(['Scorebook', 'Frisbee Golf']);
    expect(labels('/keiken/invite/token')).toEqual(['Keiken']);
    expect(labels('/login/forgot')).toEqual([]);
  });

  it('puts Plowed under Games, and leaves the Kalshme portfolio to its tabs', () => {
    expect(labels('/plowed')).toEqual(['Games']);
    expect(labels('/kalshme/orders')).toEqual([]);
    expect(labels('/kalshme/lol')).toEqual(['Kalshme']);
  });
});
