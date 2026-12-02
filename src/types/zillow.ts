export interface ZillowCommute {
  durationSeconds: number;
  distanceMeters: number;
}

export interface ZillowImage {
  url: string;
  thumbnail: string;
  hash: string;
}

export type ZillowSortKey = 'commute' | 'rentAsc' | 'rentDesc' | 'sqft' | 'beds';

export interface ZillowPick {
  id: string;
  reason: string;
}

export interface ZillowAnswer {
  summary: string;
  picks: ZillowPick[];
}

export interface ZillowMatch {
  property: ZillowProperty;
  reason: string;
}

export interface ZillowProperty {
  id: string;
  address: string;
  price: string;
  monthlyRent: string;
  link: string;
  status: string;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  yearBuilt: number;
  laundry: string;
  parking: string;
  heating: string;
  cooling: string;
  petsAllowed: string;
  amenities: string[];
  availableDate: string;
  leaseTerm: string;
  deposit: string;
  image: string;
  images?: ZillowImage[];
  commute?: ZillowCommute | null;
  updatedOn: string;
  filename: string;
  lotSize: string | null;
  description: string | null;
  rank: number | null;
}

export interface GoogleSource {
  title: string;
  url: string;
}

export interface GoogleAnswer {
  text: string;
  sources: GoogleSource[];
  searchSuggestions: string[];
}
