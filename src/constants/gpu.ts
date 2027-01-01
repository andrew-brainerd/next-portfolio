import type { GpuComputer, GpuFilters, GpuModel, GpuSort } from '@/types/gpu';

export const GPU_STORAGE_KEY = 'gpuFinder';
export const GPU_PRICE = { min: 0, max: 600, step: 10 } as const;
export const GPU_SEARCH_DELAY_MS = 500;
export const GPU_CASE_POLL_MS = 3000;
export const GPU_MAX_MODELS = 12;
export const GPU_PAGE_SIZE = 48;
export const GPU_SUPPLY_OPTIONS = [240, 300, 400, 450, 500, 550, 600, 650, 750, 850];
export const GPU_VRAM_OPTIONS = [0, 6, 8, 12];

const OLD_SLOT_NOTE = 'Loses speed in older computers with PCIe 3.0 slots';
const ARC_NOTE = 'Much slower in computers without Resizable BAR, which most older ones lack';

// Slowest first. Speeds and sizes are approximate: sizes cover the usual versions, not every one made.
export const GPU_MODELS: GpuModel[] = [
  {
    id: 'gtx-1650',
    name: 'GTX 1650',
    vram: 4,
    speed: 39,
    supplyWatts: 300,
    needsCable: false,
    length: [150, 245],
    slots: 2,
    hasLowProfile: true,
    note: 'Some versions do need a 6-pin power cable'
  },
  {
    id: 'rx-6400',
    name: 'RX 6400',
    vram: 4,
    speed: 41,
    supplyWatts: 350,
    needsCable: false,
    length: [165, 190],
    slots: 1,
    hasLowProfile: true,
    note: OLD_SLOT_NOTE
  },
  {
    id: 'rx-570',
    name: 'RX 570',
    vram: 4,
    speed: 43,
    supplyWatts: 450,
    needsCable: true,
    length: [170, 270],
    slots: 2,
    hasLowProfile: false,
    note: 'Often used for crypto mining'
  },
  {
    id: 'rx-580',
    name: 'RX 580',
    vram: 8,
    speed: 50,
    supplyWatts: 500,
    needsCable: true,
    length: [170, 270],
    slots: 2,
    hasLowProfile: false,
    note: 'Often used for crypto mining; some are sold with 4 GB'
  },
  {
    id: 'rx-6500-xt',
    name: 'RX 6500 XT',
    vram: 4,
    speed: 51,
    supplyWatts: 400,
    needsCable: true,
    length: [170, 245],
    slots: 2,
    hasLowProfile: false,
    note: OLD_SLOT_NOTE
  },
  {
    id: 'gtx-1060',
    name: 'GTX 1060',
    vram: 6,
    speed: 50,
    supplyWatts: 400,
    needsCable: true,
    length: [170, 300],
    slots: 2,
    hasLowProfile: false,
    note: 'Some are sold with 3 GB'
  },
  {
    id: 'rtx-3050-6gb',
    name: 'RTX 3050 6GB',
    vram: 6,
    speed: 58,
    supplyWatts: 300,
    needsCable: false,
    length: [165, 245],
    slots: 2,
    hasLowProfile: true
  },
  {
    id: 'gtx-1660',
    name: 'GTX 1660',
    vram: 6,
    speed: 62,
    supplyWatts: 450,
    needsCable: true,
    length: [165, 260],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'gtx-1070',
    name: 'GTX 1070',
    vram: 8,
    speed: 67,
    supplyWatts: 500,
    needsCable: true,
    length: [170, 310],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'gtx-1660-super',
    name: 'GTX 1660 Super',
    vram: 6,
    speed: 71,
    supplyWatts: 450,
    needsCable: true,
    length: [165, 260],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-3050',
    name: 'RTX 3050 8GB',
    vram: 8,
    speed: 73,
    supplyWatts: 550,
    needsCable: true,
    length: [170, 300],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-2060',
    name: 'RTX 2060',
    vram: 6,
    speed: 85,
    supplyWatts: 500,
    needsCable: true,
    length: [165, 300],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'gtx-1080',
    name: 'GTX 1080',
    vram: 8,
    speed: 84,
    supplyWatts: 500,
    needsCable: true,
    length: [210, 325],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rx-5600-xt',
    name: 'RX 5600 XT',
    vram: 6,
    speed: 90,
    supplyWatts: 550,
    needsCable: true,
    length: [205, 305],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-2060-super',
    name: 'RTX 2060 Super',
    vram: 8,
    speed: 96,
    supplyWatts: 550,
    needsCable: true,
    length: [170, 305],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rx-6600',
    name: 'RX 6600',
    vram: 8,
    speed: 98,
    supplyWatts: 450,
    needsCable: true,
    length: [175, 285],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-3060',
    name: 'RTX 3060',
    vram: 12,
    speed: 100,
    supplyWatts: 550,
    needsCable: true,
    length: [170, 325],
    slots: 2,
    hasLowProfile: false,
    note: 'A slower 8 GB version also exists'
  },
  {
    id: 'arc-a750',
    name: 'Arc A750',
    vram: 8,
    speed: 100,
    supplyWatts: 650,
    needsCable: true,
    length: [270, 305],
    slots: 2,
    hasLowProfile: false,
    note: ARC_NOTE
  },
  {
    id: 'rtx-2070',
    name: 'RTX 2070',
    vram: 8,
    speed: 101,
    supplyWatts: 550,
    needsCable: true,
    length: [170, 310],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'gtx-1080-ti',
    name: 'GTX 1080 Ti',
    vram: 11,
    speed: 108,
    supplyWatts: 600,
    needsCable: true,
    length: [210, 330],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rx-5700-xt',
    name: 'RX 5700 XT',
    vram: 8,
    speed: 112,
    supplyWatts: 600,
    needsCable: true,
    length: [240, 325],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-2070-super',
    name: 'RTX 2070 Super',
    vram: 8,
    speed: 114,
    supplyWatts: 650,
    needsCable: true,
    length: [250, 330],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rx-6600-xt',
    name: 'RX 6600 XT',
    vram: 8,
    speed: 115,
    supplyWatts: 500,
    needsCable: true,
    length: [180, 325],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rx-6650-xt',
    name: 'RX 6650 XT',
    vram: 8,
    speed: 118,
    supplyWatts: 500,
    needsCable: true,
    length: [180, 325],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-2080',
    name: 'RTX 2080',
    vram: 8,
    speed: 121,
    supplyWatts: 650,
    needsCable: true,
    length: [265, 330],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rtx-3060-ti',
    name: 'RTX 3060 Ti',
    vram: 8,
    speed: 130,
    supplyWatts: 600,
    needsCable: true,
    length: [200, 325],
    slots: 2,
    hasLowProfile: false
  },
  {
    id: 'rx-6700-xt',
    name: 'RX 6700 XT',
    vram: 12,
    speed: 138,
    supplyWatts: 650,
    needsCable: true,
    length: [230, 340],
    slots: 3,
    hasLowProfile: false
  },
  {
    id: 'rtx-3070',
    name: 'RTX 3070',
    vram: 8,
    speed: 149,
    supplyWatts: 650,
    needsCable: true,
    length: [230, 335],
    slots: 3,
    hasLowProfile: false
  }
];

export const GPU_FASTEST = Math.max(...GPU_MODELS.map(({ speed }) => speed));

export const DEFAULT_GPU_FILTERS: GpuFilters = {
  modelIds: ['gtx-1660-super', 'rtx-2060', 'rtx-2060-super', 'rx-6600', 'rtx-3060', 'rx-6600-xt'],
  text: '',
  minPrice: 50,
  maxPrice: 250,
  minVram: 0,
  condition: 'used',
  buying: 'any',
  returnsOnly: false,
  fit: 'possible',
  sort: 'value',
  zip: ''
};

export const UNKNOWN_COMPUTER: GpuComputer = {
  maxLengthMm: null,
  slots: null,
  lowProfileOnly: false,
  supplyWatts: null,
  hasCable: null
};

export const GPU_SORTS: { id: GpuSort; label: string }[] = [
  { id: 'value', label: 'Most speed for the money' },
  { id: 'price', label: 'Lowest total price' },
  { id: 'speed', label: 'Fastest card' },
  { id: 'ending', label: 'Auctions ending soonest' }
];
