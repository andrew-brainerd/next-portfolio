const hexToRgb = (hex: string): [number, number, number] => {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? [...value].map(c => c + c).join('') : value;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const toHex = (rgb: [number, number, number]): string =>
  `#${rgb.map(c => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

const channelLuminance = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

// WCAG 2.x relative luminance
export const relativeLuminance = (hex: string): number => {
  const [r, g, b] = hexToRgb(hex).map(channelLuminance);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string): number => {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

// Same result as CSS `color-mix(in srgb, <a> <weight>%, <b>)`
export const mixHex = (a: string, b: string, weightA: number): string => {
  const [ra, ga, ba] = hexToRgb(a);
  const [rb, gb, bb] = hexToRgb(b);
  const w = weightA / 100;
  return toHex([ra * w + rb * (1 - w), ga * w + gb * (1 - w), ba * w + bb * (1 - w)]);
};
