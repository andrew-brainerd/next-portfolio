import { ComponentType, SVGAttributes } from 'react';

export interface NavLink {
  href: string;
  label: string;
  Icon: ComponentType<SVGAttributes<SVGElement>>;
}

export type SectionGroupId = 'play' | 'everyday' | 'downloads' | 'personal';

export interface SectionGroup {
  id: SectionGroupId;
  label: string;
}

export interface SectionLink {
  href: string;
  label: string;
  group: SectionGroupId;
  // Sections without their own icon show a monogram tile
  Icon?: ComponentType<SVGAttributes<SVGElement>>;
  requiresLogin: boolean;
}

export interface GroupedSections {
  group: SectionGroup;
  sections: SectionLink[];
}

export interface Breadcrumb {
  href: string;
  label: string;
}
