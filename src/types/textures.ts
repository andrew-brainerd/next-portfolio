export interface TextureStar {
  /** Position across the art, 0 to 1. */
  x: number;
  y: number;
}

/** One True Textures cast bar texture. */
export interface BarTexture {
  /** File name under /public/addons/true-textures, without the extension. */
  file: string;
  name: string;
  note?: string;
  /** Seconds for the art to scroll one bar width; omitted → the art stays put. */
  flowSeconds?: number;
  /** Points where light flashes. */
  stars?: TextureStar[];
}

export interface ItemQuality {
  name: string;
  color: string;
}
