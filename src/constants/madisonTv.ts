import type {
  MadisonTv,
  OwnedTv,
  TvBrand,
  TvBrandReport,
  TvPosition,
  TvPriority,
  TvShelf,
  TvShowroomState,
  TvTier
} from '@/types/madisonTv';

export const TV_PRICES_CHECKED = 'December 31, 2026';
export const TV_STORAGE_KEY = 'madisonTv';

export const MOUNT_HEIGHT = 64;
export const SEATED_EYE_HEIGHT = 42;
export const MAX_COMPARE = 4;

// Inches from the wall mount and the floor, for the squared-up room photo. Assumes the wall is 9 feet high.
export const ROOM = {
  photo: '/madison/living-room.webp',
  left: -164,
  top: -126,
  width: 241,
  height: 158,
  wallHeight: 108,
  wallLeft: -93,
  cornerFromMount: 68,
  sofaTop: 17
} as const;
export const LOW_CEILING = 97;
export const TV_ON_MOUNT: TvPosition = { height: MOUNT_HEIGHT, shift: 0 };
// Where the tour video shows it. It stood on a console, so it looks slightly larger than it would on the wall.
export const OLD_TV = { width: 63, height: 35.5, shift: -20.5, up: 55 } as const;
// The width of view a phone or monitor shows from the couch. At the far end it reaches the edges of the room photo.
export const COUCH_VIEW_DEGREES = 56;
export const COUCH_FEET = { min: 7, max: 18.5 } as const;
export const TV_STAND = { width: 71.38, height: 26.57, depth: 18.7 } as const;
// Roughly where the tour video was filmed from, in inches
export const TOUR_CAMERA = { away: 240, height: 60 } as const;
// The corner of the stone fireplace base, right of the mount. Read off the room photo, so it's approximate.
export const HEARTH_CORNER = 49.5;
// HYTE Y70, 320 x 470 x 470 mm, pushed back to the wall like the stand
export const GAMING_PC = { width: 12.6, height: 18.5, depth: 18.5, fromWall: 0, gap: { min: 0.75, max: 4 } } as const;
// The original PS5 with a disc drive, lying flat. The Slim and Pro are smaller every way.
export const PS5 = { width: 15.4, height: 4.1, depth: 10.2, fromWall: 5, air: 2 } as const;
export const WALL_CENTER = Math.round((ROOM.wallLeft + ROOM.cornerFromMount) / 2);

// Consumer Reports 2026 predicted brand reliability, out of 100
export const TV_BRAND_RELIABILITY: Record<TvBrand, number> = { LG: 94, Samsung: 86, Sony: 86, Hisense: 57, TCL: 56 };
export const TV_RELIABILITY_SOURCE = 'https://reprints.theygsgroup.com/cr/reprints/TVbrandreliability_2026_LG.pdf';
export const TV_LONGEVITY_SOURCE =
  'https://www.scribd.com/document/1040949849/TV-Failures-on-the-Accelerated-Longevity-Test-RTINGS-com';

export const TV_DIMMING_LABELS = ['No local dimming', 'Entry Mini-LED', 'Strong Mini-LED', 'Top Mini-LED'] as const;
export const TV_TIERS: Record<TvTier, { label: string; max: number }> = {
  under1000: { label: '$1,000 or less', max: 1000 },
  to1300: { label: '$1,001–1,300', max: 1300 },
  to1700: { label: '$1,301–1,700', max: 1700 },
  over1700: { label: 'Over $1,700', max: Infinity }
};
export const TV_SHELVES = [...(Object.keys(TV_TIERS) as TvTier[]), 'all'] as const satisfies readonly TvShelf[];
export const PICKS_PER_TIER = 3;
export const TV_CEILING = 2500;
// Wisconsin 5% plus Dane County 0.5%
export const TV_SALES_TAX = 0.055;
export const MAX_WEIGHT = 3;

export const TV_PRIORITIES: Record<TvPriority, string> = {
  hz: 'Fast motion',
  picture: 'Picture',
  size: 'Bigger screen',
  reliability: 'Reliability',
  price: 'Low price',
  coverage: 'Five-year coverage'
};

export const DEFAULT_TV_SHOWROOM: TvShowroomState = {
  tvId: 'qm7l',
  shelf: 'to1700',
  night: false,
  screenOn: true,
  person: false,
  lowCeiling: false,
  fromCouch: false,
  oldTv: false,
  stand: false,
  pc: false,
  pcSide: 'right',
  ps5: false,
  position: TV_ON_MOUNT,
  distance: 11,
  weights: { hz: 3, picture: 3, size: 1, reliability: 2, price: 2, coverage: 1 },
  compare: ['qm7l', 'u7', 'qn90h']
};

export const MADISON_TVS: MadisonTv[] = [
  {
    id: 'qm7l',
    brand: 'TCL',
    model: 'QM7L / QM7L Pro',
    size: 85,
    hz: 144,
    dimming: 3,
    glare: 0.1,
    panel: 'SQD Mini-LED, anti-reflective',
    hdmi21: '4 on the Pro, 2 on the standard',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: {
      price: 1499.99,
      until: 'Jan 3',
      url: 'https://www.costco.com/p/-/tcl-85-class-qm7l-pro-series-4k-uhd-sqd-mini-led-smart-tv-allstate-3-year-protection-plan-bundle-included-for-5-years-of-total-coverage/4201023331'
    },
    bestBuy: 1499.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/tcl-85-class-qm7l-series-4k-uhd-hdr-sqd-mini-led-smart-tv-with-google-tv-with-gemini-2026/J36QYTHL64',
    amazon: { price: 1497.99, checked: 'late Dec', source: 'https://trackpin.co/p/B0GQ9QW1P5' },
    asin: 'B0GQ9QW1P5',
    frame: { side: 0.2, bottom: 0.6, color: '#1d1f22', tab: true },
    pros: [
      'Most picture and gaming hardware at $1,500',
      'Costco price includes five years of coverage',
      'Better dark-scene dimming than the Hisense U7, per RTINGS'
    ],
    cons: [
      'TCL scores 56/100 for reliability',
      '3.8 stars from 83 Costco reviews',
      'Best Buy and Amazon sell the standard version: two HDMI 2.1 ports, no included coverage'
    ]
  },
  {
    id: 'u7',
    brand: 'Hisense',
    model: 'U7',
    size: 85,
    hz: 165,
    dimming: 3,
    glare: 0.04,
    panel: 'Mini-LED, matte anti-glare',
    hdmi21: '4',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    bestBuy: 1699.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/hisense-85-class-u7-miniled-qled-uhd-4k-hdr-glare-free-smart-google-tv-with-gemini-2026/J3Z9Z42HQQ',
    amazon: { price: 1697.99, checked: 'Dec 10', source: 'https://camelcamelcamel.com/product/B0GR9C4H3H' },
    asin: 'B0GR9C4H3H',
    frame: { side: 0.2, bottom: 0.55, color: '#1a1b1d', tab: true },
    pros: [
      'The only 165Hz panel here',
      'Handles reflections better than the QM7L, per RTINGS',
      'Four HDMI 2.1 ports and 2.1.2 speakers'
    ],
    cons: [
      'RTINGS notes blurry motion in shadow detail',
      'Hisense scores 57/100 for reliability',
      '$200 more than the QM7L, without included coverage'
    ]
  },
  {
    id: 'qn90h',
    brand: 'Samsung',
    model: 'QN90H',
    size: 85,
    hz: 144,
    dimming: 3,
    glare: 0.02,
    panel: 'Neo QLED Mini-LED, glare-free',
    hdmi21: '4',
    os: 'Tizen',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium Pro',
    costco: { price: 1999.99, until: 'Jan 10', url: 'https://www.costco.com/p/-/4201055338' },
    bestBuy: 1999.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/samsung-85-class-qn90h-series-neo-qled-mini-led-4k-uhd-glare-free-samsungvision-ai-smart-tizen-tv/JJGRF87P9G',
    amazon: { price: 1997.99, checked: 'Nov 2', source: 'https://camelcamelcamel.com/product/B0HJWX8Q7X?cpf=amazon' },
    asin: 'B0HJWX8Q7X',
    frame: { side: 0.25, bottom: 0.7, color: '#17181a' },
    pros: ['Glare-free flagship, good beside a window', 'Reliability score of 86/100', 'Four HDMI 2.1 ports at 144Hz'],
    cons: ['No Dolby Vision', 'Tizen shows a lot of promotions']
  },
  {
    id: 'b5',
    brand: 'Sony',
    model: 'BRAVIA 5',
    size: 85,
    hz: 120,
    dimming: 2,
    glare: 0.4,
    panel: 'Mini-LED',
    hdmi21: '2',
    os: 'Google TV',
    dolbyVision: 'Yes',
    gSync: true,
    bestBuy: 1799.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/sony-85-class-bravia-5-mini-led-4k-uhd-smart-google-tv-with-gemini-2025/J7XSRH5T9R',
    amazon: { price: 1898, checked: 'Oct 26', source: 'https://camelcamelcamel.com/product/B0DYK871WY' },
    asin: 'B0DYK871WY',
    frame: { side: 0.35, bottom: 0.8, color: '#131415' },
    pros: [
      'Best processing and motion in your price range',
      'PS5 tone mapping and Dolby Vision',
      'Reliability score of 86/100'
    ],
    cons: [
      '120Hz, below your preferred 144Hz',
      'Two HDMI 2.1 ports, and a soundbar uses one',
      '$300 more than the QM7L'
    ]
  },
  {
    id: 'qm7k',
    brand: 'TCL',
    model: 'QM7K (2025)',
    size: 85,
    hz: 144,
    dimming: 2,
    glare: 0.35,
    panel: 'QD Mini-LED',
    hdmi21: '2',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    unavailable: 'Unavailable at Best Buy',
    frame: { side: 0.3, bottom: 0.6, color: '#1d1f22', tab: true },
    pros: ['Close to the QM7L on paper', 'FreeSync Premium Pro'],
    cons: ['Unavailable at Best Buy on December 28', 'The newer QM7L was the same price']
  },
  {
    id: 'lg98',
    brand: 'LG',
    model: 'NU85',
    size: 98,
    hz: 120,
    dimming: 0,
    glare: 0.5,
    panel: 'NanoCell LED, no Mini-LED',
    hdmi21: '4, per one review',
    os: 'webOS',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium',
    bestBuy: 1499.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/lg-98-class-nu85-series-led-nano-4k-uhd-smart-webos-tv-2026/JJ8VPZZQCX',
    frame: { side: 0.4, bottom: 0.55, color: '#444547' },
    pros: ['98 inches from the most reliable brand', 'Pickup available near Madison'],
    cons: ['No Mini-LED, so blacks look gray', '120Hz', 'No Dolby Vision']
  },
  {
    id: 'u6100',
    brand: 'Hisense',
    model: 'U6',
    size: 100,
    hz: 144,
    dimming: 1,
    glare: 0.05,
    panel: 'Mini-LED, glare-free',
    hdmi21: '2',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium',
    bestBuy: 1999.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/hisense-100-class-u6-miniled-qled-uhd-4k-hdr-glare-free-smart-fire-tv-with-alexa-2026/J3Z9Z42QZZ',
    frame: { side: 0.15, bottom: 1.1, color: '#1b1a1b', tab: true },
    pros: ['The largest screen here', 'Mini-LED with a glare-free finish'],
    cons: ['More glow around bright objects than the U7', 'Hisense scores 57/100 for reliability']
  },
  {
    id: 'm97l',
    brand: 'TCL',
    model: 'M97L',
    size: 98,
    hz: 144,
    dimming: 1,
    glare: 0.08,
    panel: 'Mini-LED, matte',
    hdmi21: '2',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    costco: { price: 1499.99, until: 'Jan 10', url: 'https://www.costco.com/p/-/4201060461' },
    frame: { side: 0.4, bottom: 0.7, color: '#1f2023', tab: true },
    pros: ['98-inch Mini-LED with five years of coverage', 'Matte screen'],
    cons: ['Two HDMI 2.1 ports', 'Only four Costco reviews so far', 'TCL scores 56/100 for reliability']
  },
  {
    id: 'm9lf',
    brand: 'TCL',
    model: 'M9LF',
    size: 98,
    hz: 144,
    dimming: 1,
    glare: 0.35,
    panel: 'Mini-LED',
    hdmi21: '2',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    bestBuy: 1499.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/tcl-98-class-m9lf-series-4k-uhd-hdr-mini-led-smart-tv-with-fire-tv-2026/J36QYTQWR4',
    frame: { side: 0.4, bottom: 0.7, color: '#1f2023', tab: true },
    pros: ['98-inch Mini-LED', 'Onkyo 2.1 speakers'],
    cons: [
      'Costco sells its twin for the same price with coverage',
      'Rose $100 during the December 28 check',
      'One review'
    ]
  },
  {
    id: 'u9000h',
    brand: 'Samsung',
    model: 'U9000H',
    size: 98,
    hz: 144,
    dimming: 0,
    glare: 0.5,
    panel: 'LED, no local dimming',
    hdmi21: '3',
    os: 'Tizen',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium',
    costco: { price: 1599.99, until: 'Jan 3', url: 'https://www.costco.com/p/-/4201019049' },
    bestBuy: 1599.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/samsung-98-class-u9000h-series-crystal-uhd-4k-smart-tizen-tv-2026/JJGRF3HRCP',
    amazon: { price: 1397.99, checked: 'Dec 25', source: 'https://camelcamelcamel.com/product/B0GZPYYNGH' },
    frame: { side: 0.35, bottom: 0.5, color: '#1c1d1f' },
    pros: ['144Hz at 98 inches from Samsung', 'HDMI 2.1 on every port', 'Five years of coverage at Costco'],
    cons: ['No local dimming', 'Costs more than the Mini-LED M97L']
  },
  {
    id: 'qd525',
    brand: 'Hisense',
    model: 'QD5 (2025)',
    size: 98,
    hz: 144,
    dimming: 0,
    glare: 0.5,
    panel: 'QLED, no Mini-LED',
    hdmi21: '4, per Best Buy',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium',
    gSync: true,
    bestBuy: 1299.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/hisense-98-class-qd5-series-hi-qled-4k-uhd-smart-google-tv-2025/J3Z9Z42625',
    amazon: { price: 1299.99, checked: 'Dec 9', source: 'https://camelcamelcamel.com/product/B0F9LRX1LY' },
    asin: 'B0F9LRX1LY',
    frame: { side: 0.8, bottom: 1.3, color: '#3a3a3c', tab: true },
    pros: ['144Hz and Google TV at 98 inches', '162 reviews averaging 4.6'],
    cons: ['$350 more than the 2026 model', 'No Mini-LED dimming']
  },
  {
    id: 'q5cf',
    brand: 'TCL',
    model: 'Q5CF',
    size: 98,
    hz: 144,
    dimming: 0,
    glare: 0.5,
    panel: 'QLED, no Mini-LED',
    hdmi21: '4, per Best Buy',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium',
    bestBuy: 999.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/tcl-98-q5cf-series-4k-uhd-hdr-qled-smart-tv-with-fire-tv-2026/J36QYTQWYH',
    frame: { side: 0.4, bottom: 0.7, color: '#1f2023', tab: true },
    pros: ['98 inches and 144Hz for $1,000', 'Built-in subwoofer'],
    cons: ['No Mini-LED dimming', 'Fire TV is heavy on ads']
  },
  {
    id: 'b3',
    brand: 'Sony',
    model: 'BRAVIA 3 II',
    size: 85,
    hz: 120,
    dimming: 0,
    glare: 0.5,
    panel: 'LED, no Mini-LED',
    hdmi21: '4',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync',
    bestBuy: 1099.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/sony-85-class-bravia-3-ii-4k-hdr-led-google-tv-with-gemini-2026/J7XSRH54YP',
    frame: { side: 0.35, bottom: 0.9, color: '#131415' },
    pros: ['Sony processing for $1,100', 'Four HDMI 2.1 ports'],
    cons: ['No Mini-LED', '120Hz']
  },
  {
    id: '84b',
    brand: 'LG',
    model: '84B QNED evo',
    size: 85,
    hz: 120,
    dimming: 0,
    glare: 0.45,
    panel: 'Mini-LED QNED, no local dimming',
    hdmi21: '3',
    os: 'webOS',
    dolbyVision: 'Not confirmed',
    freeSync: 'FreeSync Premium',
    bestBuy: 1499.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/lg-85-class-84b-series-qned-evo-ai-mini-led-4k-smart-webos-tv-2026/JJ8VPZZ3LR',
    frame: { side: 0.45, bottom: 0.9, color: '#3b3c3e' },
    pros: ['From the most reliable brand', '144Hz variable refresh on PC'],
    cons: [
      'No local dimming, per RTINGS',
      'Same price as the stronger QM7L',
      'Thin speakers',
      '$200 more than your earlier snapshot'
    ]
  },
  {
    id: 'u685',
    brand: 'Hisense',
    model: 'U6 (2026)',
    size: 85,
    hz: 144,
    dimming: 1,
    glare: 0.05,
    panel: 'Mini-LED, glare-free',
    hdmi21: '2',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium',
    bestBuy: 1199.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/hisense-85-class-u6-miniled-qled-uhd-4k-hdr-glare-free-smart-fire-tv-with-alexa-2026/J3Z9Z42Q49',
    frame: { side: 0.15, bottom: 1.1, color: '#1b1a1b', tab: true },
    pros: ['Glare-free finish for $1,200', 'Dolby Vision gaming'],
    cons: ['Two HDMI 2.1 ports', 'Hisense scores 57/100 for reliability', 'Fire TV is heavy on ads']
  },
  {
    id: 'u65',
    brand: 'Hisense',
    model: 'U65 Pro',
    size: 85,
    hz: 144,
    dimming: 1,
    glare: 0.08,
    panel: 'Mini-LED, anti-glare',
    hdmi21: 'At least 3, per Costco',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    costco: { price: 1299.99, url: 'https://www.costco.com/p/-/4201018126' },
    frame: { side: 0.15, bottom: 1.1, color: '#1b1a1b', tab: true },
    pros: ['Five years of coverage offsets the brand’s reliability', 'Six HDMI inputs, Devialet speakers'],
    cons: ['Was about $999 in your earlier notes', 'Close to QM7L Pro money']
  },
  {
    id: 'qm6k',
    brand: 'TCL',
    model: 'QM6K / QM6K Pro',
    size: 85,
    hz: 144,
    dimming: 1,
    glare: 0.35,
    panel: 'QD Mini-LED',
    hdmi21: '4 on the Pro, 2 on the standard',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: { price: 1199.99, url: 'https://www.costco.com/p/-/4000364009' },
    bestBuy: 1199.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/tcl-85-class-qm6k-series-4k-uhd-hdr-qd-mini-led-smart-tv-with-google-tv-with-gemini-2025/J36QYTQWFL',
    amazon: {
      price: 1097.99,
      checked: 'Dec 24',
      source: 'https://pricehistory.app/p/tcl-85-inch-qm6k-series-qled-mini-9ePS4lG5'
    },
    asin: 'B0DSR9Q461',
    frame: { side: 0.3, bottom: 0.6, color: '#202226', tab: true },
    pros: [
      'Five years of coverage at Costco',
      'Four HDMI 2.1 ports on the Pro, per Costco',
      'Well tested, with 717 Best Buy reviews at 4.7'
    ],
    cons: ['Fewer dimming zones than the QM7L', 'Was about $999 in your earlier notes']
  },
  {
    id: 'qn70f',
    brand: 'Samsung',
    model: 'QN70F (2025)',
    size: 85,
    hz: 144,
    dimming: 1,
    glare: 0.55,
    panel: 'Neo QLED Mini-LED',
    hdmi21: '4, per one review',
    os: 'Tizen',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium Pro',
    unavailable: 'Unavailable at Best Buy',
    frame: { side: 0.35, bottom: 0.6, color: '#23282d' },
    pros: ['9.8 ms input lag', 'Clearance model'],
    cons: [
      'Unavailable at Best Buy on December 28',
      'Very weak local dimming, per RTINGS',
      'Direct reflections',
      'No Dolby Vision'
    ]
  },
  {
    id: 'm80h',
    brand: 'Samsung',
    model: 'M80H',
    size: 85,
    hz: 144,
    dimming: 0,
    glare: 0.55,
    panel: 'Mini-LED, glossy, no local dimming',
    hdmi21: '3',
    os: 'Tizen',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: { price: 1199.99, until: 'Dec 31', url: 'https://www.costco.com/p/-/4201031637' },
    bestBuy: 1199.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/samsung-85-class-m80h-series-mini-led-4k-uhd-samsungvision-ai-smart-tizen-tv-2026/JJGRF3QQFX',
    amazon: { price: 997.99, checked: 'Dec 16', source: 'https://camelcamelcamel.com/product/B0GP992TYC' },
    asin: 'B0GP992TYC',
    frame: { side: 0.4, bottom: 0.6, color: '#212224' },
    pros: ['Samsung reliability with coverage at Costco', '144Hz on all three HDMI ports'],
    cons: [
      'No local dimming, so blacks look washed out, per RTINGS',
      'Glossy screen next to a window',
      'No Dolby Vision',
      'Rose from $999.99 during the December 28 check'
    ]
  },
  {
    id: 'frame85',
    brand: 'Samsung',
    model: 'The Frame (LS03HE)',
    size: 85,
    hz: 144,
    dimming: 0,
    glare: 0.02,
    panel: 'QLED, matte, no local dimming',
    hdmi21: '4',
    os: 'Tizen',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: {
      price: 2499.99,
      until: 'Jan 10',
      url: 'https://www.costco.com/p/-/samsung-85-class---the-frame-series---qled-4k---art-mode-vision-ai-smart-tv---allstate-3-year-protection-plan-bundle-included-for-5-years-of-total-coverage/4201007853'
    },
    bestBuy: 2499.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/samsung-85-class-ls03h-series-the-frame-4k-uhd-samsungvision-ai-smart-tizen-tv-2026/JJGRF3HJ8Y',
    frame: { side: 0.5, bottom: 0.5, color: '#1c1d1f' },
    pros: [
      'Matte screen removes most glare, per RTINGS',
      'Shows art when off and sits close to the wall',
      'Costco price includes a slim wall mount, a custom bezel and five years of coverage',
      'Four full-speed HDMI 2.1 ports'
    ],
    cons: [
      'No local dimming, so blacks look gray in a dark room, per RTINGS',
      'Dim HDR, per RTINGS',
      'Costs $500 more than the QN90H, and tax takes it past your $2,500 ceiling',
      'No Dolby Vision',
      '2.7 stars from 11 Costco reviews'
    ]
  },
  {
    id: 'qm7l98',
    brand: 'TCL',
    model: 'QM7L / QM7L Pro',
    size: 98,
    hz: 144,
    dimming: 3,
    glare: 0.1,
    panel: 'SQD Mini-LED, anti-reflective',
    hdmi21: '4 on the Pro, 2 on the standard',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: { price: 2499.99, url: 'https://www.costco.com/p/-/4201023220' },
    bestBuy: 2499.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/tcl-98-class-qm7l-series-4k-uhd-hdr-sqd-mini-led-smart-tv-with-google-tv-with-gemini-2026/J36QYTH8GG',
    frame: { side: 0.2, bottom: 0.6, color: '#1d1f22', tab: true },
    pros: [
      'The QM7L Pro’s picture and gaming hardware at 98 inches',
      'Deep, even blacks, per RTINGS’ 65-inch test',
      'Costco price includes five years of coverage'
    ],
    cons: [
      'Tax takes it past your $2,500 ceiling',
      'Picture fades quickly from the sides, per RTINGS',
      'TCL scores 56/100 for reliability'
    ]
  },
  {
    id: 'qm6k98',
    brand: 'TCL',
    model: 'QM6K / QM6K Pro',
    size: 98,
    hz: 144,
    dimming: 1,
    glare: 0.2,
    panel: 'QD Mini-LED, anti-reflective',
    hdmi21: '4 on the Pro, 2 on the standard',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: { price: 2199.99, url: 'https://www.costco.com/p/-/4000362946' },
    bestBuy: 2199.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/tcl-98-class-qm6k-series-4k-uhd-hdr-qd-mini-led-smart-tv-with-google-tv-with-gemini-2025/J36QYTQ5JG',
    frame: { side: 0.3, bottom: 0.6, color: '#202226', tab: true },
    pros: [
      '98-inch Mini-LED with real local dimming',
      'Anti-reflective screen at this size, per RTINGS',
      'Five years of coverage at Costco'
    ],
    cons: ['Dim HDR, per RTINGS', 'Costs $700 more than the 98-inch M97L', 'TCL scores 56/100 for reliability']
  },
  {
    id: 'qn80h',
    brand: 'Samsung',
    model: 'QN80H',
    size: 85,
    hz: 144,
    dimming: 2,
    glare: 0.5,
    panel: 'Neo QLED Mini-LED, glossy',
    hdmi21: '4',
    os: 'Tizen',
    dolbyVision: 'No',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: { price: 2199.99, until: 'Jan 10', url: 'https://www.costco.com/p/-/4201005051' },
    bestBuy: 2199.99,
    bestBuyUrl:
      'https://www.bestbuy.com/product/samsung-85-class-qn80h-series-neo-qled-mini-led-4k-uhd-samsungvision-ai-smart-tizen-tv-2026/JJGRF3QXZV',
    frame: { side: 0.35, bottom: 0.6, color: '#1c1d1f' },
    pros: [
      'Great peak brightness and good contrast, per RTINGS',
      'Four HDMI 2.1 ports',
      'Samsung reliability with coverage at Costco'
    ],
    cons: [
      'Costs $200 more than the better QN90H',
      'Glossy screen does little for glare, per RTINGS',
      'Motion is blurry, per RTINGS',
      'No Dolby Vision'
    ]
  },
  {
    id: 'qd7100',
    brand: 'Hisense',
    model: 'QD7',
    size: 100,
    hz: 144,
    dimming: 0,
    glare: 0.3,
    panel: 'Hi-QLED, no local dimming confirmed',
    hdmi21: '2, per Costco',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    costco: { price: 1599.99, until: 'Jan 24', url: 'https://www.costco.com/p/-/4201013747' },
    frame: { side: 0.15, bottom: 1.1, color: '#1b1a1b', tab: true },
    pros: [
      '100 inches for $400 less than the Hisense U6',
      'Native 144Hz with two HDMI 2.1 ports',
      'Five years of coverage at Costco'
    ],
    cons: [
      'Buyers report gray blacks in a dark room',
      'No lab review of this Costco model yet',
      'Hisense scores 57/100 for reliability'
    ]
  },
  {
    id: 'q77k98',
    brand: 'TCL',
    model: 'Q77K',
    size: 98,
    hz: 144,
    dimming: 0,
    glare: 0.1,
    panel: 'QLED, matte, no local dimming',
    hdmi21: '4 ports, 4K/144Hz on at least 2',
    os: 'Google TV',
    dolbyVision: 'Yes',
    freeSync: 'FreeSync Premium Pro',
    gSync: true,
    costco: { price: 1299.99, url: 'https://www.costco.com/p/-/4000364015' },
    frame: { side: 0.3, bottom: 0.6, color: '#202226', tab: true },
    pros: ['98 inches with five years of coverage for $1,300', 'Matte screen, per Costco', '144Hz with low input lag'],
    cons: [
      'No local dimming, so weak in a dark room, per RTINGS',
      'Blurry motion at 60Hz, per RTINGS',
      'TCL scores 56/100 for reliability'
    ]
  },
  {
    id: 'nu87',
    brand: 'LG',
    model: 'NU87',
    size: 85,
    hz: 120,
    dimming: 0,
    glare: 0.5,
    panel: 'NanoCell LED, no local dimming confirmed',
    hdmi21: '3',
    os: 'webOS',
    dolbyVision: 'Not confirmed',
    freeSync: 'FreeSync Premium',
    costco: { price: 699.99, until: 'Dec 31', url: 'https://www.costco.com/p/-/4201018723' },
    frame: { side: 0.4, bottom: 0.55, color: '#444547' },
    pros: ['The most reliable brand, with five years of coverage, for $700', '120Hz with HDMI 2.1, per LG'],
    cons: ['No professional review yet', 'No local dimming or Dolby Vision listed']
  },
  {
    id: 'q77l',
    brand: 'TCL',
    model: 'Q77L',
    size: 85,
    hz: 144,
    dimming: 0,
    glare: 0.5,
    panel: 'QLED, no local dimming confirmed',
    hdmi21: '4 ports, 4K/144Hz on 3',
    os: 'Fire TV',
    dolbyVision: 'Yes',
    costco: { price: 599.99, until: 'Dec 31', url: 'https://www.costco.com/p/-/4201046245' },
    frame: { side: 0.3, bottom: 0.6, color: '#202226', tab: true },
    pros: ['The cheapest set here, with five years of coverage', 'Native 144Hz on three ports'],
    cons: ['No independent review yet', 'No local dimming listed', 'TCL scores 56/100 for reliability']
  }
];

// Refresh rate and ports per TechRadar, zones per CNET's test of the 65-inch
export const CURRENT_TV: OwnedTv = {
  id: 'current',
  owned: true,
  brand: 'Roku',
  model: 'Pro Series',
  size: 65,
  hz: 120,
  dimming: 2,
  glare: 0.4,
  panel: 'QLED Mini-LED, 720 zones',
  hdmi21: '2',
  os: 'Roku',
  dolbyVision: 'Yes',
  freeSync: 'FreeSync Premium Pro',
  gSync: true,
  frame: { side: 0.3, bottom: 0.6, color: '#1c1d1f' },
  pros: [],
  cons: []
};

export const TV_BRAND_REPORTS: TvBrandReport[] = [
  {
    brand: 'LG',
    verdict: 'The safest long-term bet, but not the strongest gaming LCD.',
    reliability: TV_BRAND_RELIABILITY.LG,
    longevity: '24 tested, 1 failed outright, 8 partly',
    pros: [
      'Highest reliability score of 16 brands',
      'Only one outright failure in RTINGS’ longevity test',
      'webOS is well liked for gaming features'
    ],
    cons: [
      'The LG LCDs on your list are 120Hz, not 144Hz',
      'Its best TVs are OLEDs, which cost far more at this size',
      'Many partial LED failures in the longevity test'
    ],
    advice: 'Choose LG if you would trade refresh rate and contrast for the lowest chance of trouble.'
  },
  {
    brand: 'Samsung',
    verdict: 'The best mix of reliability and gaming, at a price.',
    reliability: TV_BRAND_RELIABILITY.Samsung,
    longevity: '23 tested, 4 failed outright, 6 partly',
    pros: [
      'Tied for second among these five, at 86',
      '144Hz and full HDMI 2.1 on several sets',
      'Glare-free finish on the QN90H suits a bright room'
    ],
    cons: [
      'No Dolby Vision on any model',
      'TechRadar finds the home screen distracting, with ads',
      '“Mini LED” on the M70H and M80H comes without local dimming, per RTINGS'
    ],
    advice: 'Choose Samsung if the QN90H fits your budget. The M80H costs less but has no local dimming.'
  },
  {
    brand: 'Sony',
    verdict: 'The best picture processing, with a change of owner coming.',
    reliability: TV_BRAND_RELIABILITY.Sony,
    longevity: '18 tested, 4 failed outright, 3 partly',
    pros: ['Best motion handling and upscaling', 'Dolby Vision and PS5 tone mapping', 'Reliability score of 86'],
    cons: [
      '120Hz on both Sony sets here',
      'Least hardware for the money',
      'TCL takes 51% of Sony’s TV business, expected April 2027, including customer service'
    ],
    advice: 'Choose Sony if you play mostly on PS5 and watch a lot of film and sport.',
    source: {
      label: 'Sony and TCL deal',
      url: 'https://9to5google.com/2026/03/31/sony-tcl-new-strategic-partnership-joint-venture/'
    }
  },
  {
    brand: 'TCL',
    verdict: 'The most screen and dimming for your money. Buy the coverage.',
    reliability: TV_BRAND_RELIABILITY.TCL,
    longevity: '10 tested, 1 failed outright, 0 partly',
    pros: [
      'Top Mini-LED hardware at $1,500',
      'Did well in RTINGS’ longevity test, though on ten TVs',
      'Costco versions include five years of coverage'
    ],
    cons: [
      'Reliability score of 56, the lowest of these five',
      'Processing and motion trail Sony and Samsung',
      'Faces a class action over its QLED claims, with no settlement found'
    ],
    advice: 'Choose TCL from Costco. The included coverage answers the brand’s main weakness.'
  },
  {
    brand: 'Hisense',
    verdict: 'The fastest and least reflective for the price, with the most risk.',
    reliability: TV_BRAND_RELIABILITY.Hisense,
    longevity: '13 tested, 5 failed outright, 3 partly',
    pros: [
      '165Hz on the U7',
      'Excellent reflection handling on matte models',
      'Two-year warranty reported on its ULED sets'
    ],
    cons: [
      'Reliability score of 57',
      'Most outright failures of the five in RTINGS’ test, mostly backlights',
      'QLED class action allowed to proceed in July 2026, plus a pending Texas privacy case'
    ],
    advice: 'Choose Hisense if 165Hz matters most, and price in a protection plan.',
    source: { label: 'QLED case', url: 'https://settlementinsight.com/hisense-lawsuit' }
  }
];
