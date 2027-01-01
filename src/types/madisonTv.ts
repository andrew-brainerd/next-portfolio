export type TvBrand = 'LG' | 'Samsung' | 'Sony' | 'Hisense' | 'TCL';

// 0 none, 1 entry Mini-LED, 2 strong Mini-LED, 3 top Mini-LED
export type TvDimming = 0 | 1 | 2 | 3;

export interface TvAmazonPrice {
  price: number;
  checked: string;
  source: string;
}

export interface TvFrame {
  // Inches of border around the screen
  side: number;
  bottom: number;
  color: string;
  // A small sensor tab hangs below the center of the bottom edge
  tab?: boolean;
}

export interface MadisonTv {
  id: string;
  brand: TvBrand;
  model: string;
  size: number;
  hz: number;
  dimming: TvDimming;
  // How strongly the window reflection is drawn, 0–1
  glare: number;
  panel: string;
  hdmi21: string;
  os: string;
  dolbyVision: 'Yes' | 'No' | 'Not confirmed';
  // Left out when no source confirms it
  freeSync?: 'FreeSync' | 'FreeSync Premium' | 'FreeSync Premium Pro';
  gSync?: true;
  // Costco bundles five years of coverage with most sets, but not all
  costco?: { price: number; until?: string; url?: string; noCoverage?: true };
  bestBuy?: number;
  bestBuyUrl?: string;
  amazon?: TvAmazonPrice;
  asin?: string;
  unavailable?: string;
  frame: TvFrame;
  pros: string[];
  cons: string[];
}

export interface OwnedTv extends Omit<MadisonTv, 'brand'> {
  brand: 'Roku';
  owned: true;
}

export type AnyTv = MadisonTv | OwnedTv;

export interface TvBrandReport {
  brand: TvBrand;
  verdict: string;
  reliability: number;
  longevity: string;
  pros: string[];
  cons: string[];
  advice: string;
  source?: { label: string; url: string };
}

export type TvPriority = 'hz' | 'picture' | 'size' | 'reliability' | 'price' | 'coverage';
export type TvWeights = Record<TvPriority, number>;
export type TvTier = 'under1000' | 'to1300' | 'to1700' | 'over1700';
export type TvShelf = TvTier | 'all';

export interface TvPosition {
  // Inches: screen center above the floor, and right of the wall mount
  height: number;
  shift: number;
}

export interface TvPick {
  tv: MadisonTv;
  score: number;
  price: number | null;
  store: string;
}

export type PcSide = 'left' | 'right';

export interface TvShowroomState {
  tvId: string;
  shelf: TvShelf;
  night: boolean;
  screenOn: boolean;
  person: boolean;
  lowCeiling: boolean;
  fromCouch: boolean;
  oldTv: boolean;
  stand: boolean;
  // Shown only with the stand
  pc: boolean;
  pcSide: PcSide;
  ps5: boolean;
  position: TvPosition;
  distance: number;
  weights: TvWeights;
  compare: string[];
}
