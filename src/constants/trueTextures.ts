import type { BarTexture, ItemQuality, TextureStar } from '@/types/textures';

export const TRUE_TEXTURES_URL = 'https://www.curseforge.com/wow/addons/true-textures-forever';
export const TEXTURE_PATH = '/addons/true-textures';

// Same points as ns.STARS in the addon's Motion.lua
const FROST_STARS: TextureStar[] = [
  { x: 0.6193, y: 0.368 },
  { x: 0.9039, y: 0.7712 },
  { x: 0.3719, y: 0.6631 },
  { x: 0.1756, y: 0.8184 },
  { x: 0.5226, y: 0.8112 },
  { x: 0.9396, y: 0.7997 },
  { x: 0.4525, y: 0.5814 },
  { x: 0.262, y: 0.5536 },
  { x: 0.1823, y: 0.1997 },
  { x: 0.2063, y: 0.7327 },
  { x: 0.1045, y: 0.2481 },
  { x: 0.3712, y: 0.7169 },
  { x: 0.2913, y: 0.7161 },
  { x: 0.9187, y: 0.5766 },
  { x: 0.6653, y: 0.5619 },
  { x: 0.6705, y: 0.2199 },
  { x: 0.9788, y: 0.1617 },
  { x: 0.5014, y: 0.7714 }
];

export const SPELL_TEXTURES: BarTexture[] = [
  { file: 'fire', name: 'Fire', flowSeconds: 14 },
  { file: 'frost', name: 'Frost', stars: FROST_STARS },
  { file: 'arcane', name: 'Arcane', flowSeconds: 29 },
  { file: 'shadow', name: 'Shadow', flowSeconds: 20 },
  { file: 'nature', name: 'Nature', flowSeconds: 50 },
  { file: 'holy', name: 'Holy', flowSeconds: 50 },
  { file: 'storm', name: 'Storm', note: 'Lightning Bolt, Hurricane', flowSeconds: 25 },
  { file: 'water', name: 'Water', note: 'Healing Wave, Chain Heal', flowSeconds: 17 },
  { file: 'venom', name: 'Venom', note: 'Poisons', flowSeconds: 33 },
  { file: 'solar', name: 'Solar', note: 'Wrath', flowSeconds: 33 },
  { file: 'fel', name: 'Fel', note: 'Demon summons', flowSeconds: 20 },
  { file: 'travel', name: 'Travel', note: 'Hearthstone, mounts', flowSeconds: 50 },
  { file: 'steel', name: 'Steel', note: "Slam, Aimed Shot, in your weapon's color" }
];

export const BUFF_TEXTURES: BarTexture[] = [
  { file: 'plate', name: 'Metal plate', note: 'Shield Block, Shield Wall, Last Stand, Redoubt, Defensive Stance' }
];

export const PROFESSION_TEXTURES: BarTexture[] = [
  { file: 'alchemy', name: 'Alchemy' },
  { file: 'blacksmithing', name: 'Blacksmithing' },
  { file: 'cooking', name: 'Cooking' },
  { file: 'enchanting', name: 'Enchanting' },
  { file: 'engineering', name: 'Engineering' },
  { file: 'first-aid', name: 'First Aid' },
  { file: 'leatherworking', name: 'Leatherworking' },
  { file: 'mining', name: 'Mining', note: 'Smelting' },
  { file: 'tailoring', name: 'Tailoring' }
];

export const GATHERING_TEXTURES: BarTexture[] = [
  { file: 'skinning', name: 'Skinning' },
  { file: 'herbalism', name: 'Herbalism' },
  { file: 'ore', name: 'Mining', note: 'Gathering' },
  { file: 'fishing', name: 'Fishing' },
  { file: 'opening', name: 'Opening', note: 'Chests' },
  { file: 'pick-lock', name: 'Pick Lock' },
  { file: 'collecting', name: 'Quest pickup', flowSeconds: 33 },
  { file: 'crate', name: 'Crates' },
  { file: 'harvest', name: 'Plants' },
  { file: 'relic', name: 'Relics' },
  { file: 'tome', name: 'Books' },
  { file: 'remains', name: 'Bones and eggs' }
];

// Same colors as ns.QUALITY_COLORS in True Colors
export const ITEM_QUALITIES: ItemQuality[] = [
  { name: 'Common', color: '#ffffff' },
  { name: 'Uncommon', color: '#1fff00' },
  { name: 'Rare', color: '#0070de' },
  { name: 'Epic', color: '#a336ed' }
];
