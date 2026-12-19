import { ComponentType, SVGAttributes } from 'react';

export interface BrowserGame {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  route: string;
  players: string;
  Icon: ComponentType<SVGAttributes<SVGElement>>;
  requiresLogin: boolean;
}
