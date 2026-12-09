import {
  BedroomWallColorId,
  HomeDecorId,
  HomeUpgradeState,
  ScooterColorId,
} from '../types/game';

export interface HomeDecorItemMeta {
  id: HomeDecorId;
  name: string;
  zone: string;
  description: string;
  priceRp: number;
  accentHex: string;
}

export interface BedroomWallColorMeta {
  id: BedroomWallColorId;
  name: string;
  priceRp: number;
  swatchHex: string;
  upperHex: number;
  wainscotHex: number;
}

export interface ScooterColorMeta {
  id: ScooterColorId;
  name: string;
  priceRp: number;
  swatchHex: string;
  bodyHex: number;
}

export const HOME_DECOR_ITEMS: HomeDecorItemMeta[] = [
  {
    id: 'monstera_plants',
    name: 'Set Tanaman Hias Monstera',
    zone: 'Ruang Tamu & Kamar',
    description: '3 pot keramik fluted berisi monstera rimbun & palem mini untuk suasana rumah yang segar.',
    priceRp: 45_000,
    accentHex: '#34d399',
  },
  {
    id: 'aesthetic_lamps',
    name: 'Lampu Estetik & Fairy Lights',
    zone: 'Ruang Tamu & Kamar',
    description: 'Lampu lantai lengkung kuningan di dekat sofa dan lampu string hangat di dinding kamar tidur.',
    priceRp: 65_000,
    accentHex: '#fbbf24',
  },
  {
    id: 'wall_gallery',
    name: 'Galeri Bingkai Seni Dinding',
    zone: 'Ruang Tamu & Kamar',
    description: 'Susunan 3 bingkai lukisan minimalis estetik beserta rak ambalan kayu & vas kecil.',
    priceRp: 55_000,
    accentHex: '#f472b6',
  },
  {
    id: 'sofa_cat',
    name: 'Kucing Oyen Tidur di Sofa',
    zone: 'Sofa Ruang Tamu',
    description: 'Peliharaan kucing gemas yang tidur meringkuk di sofa sambil bernapas lembut & mengibas ekor.',
    priceRp: 110_000,
    accentHex: '#fb923c',
  },
];

export const BEDROOM_WALL_COLORS: BedroomWallColorMeta[] = [
  {
    id: 'cream',
    name: 'Krem Hangat',
    priceRp: 0,
    swatchHex: '#efe5d9',
    upperHex: 0xefe5d9,
    wainscotHex: 0xe3d5c5,
  },
  {
    id: 'sage',
    name: 'Sage Minimalis',
    priceRp: 35_000,
    swatchHex: '#cfe0d4',
    upperHex: 0xd5e4d9,
    wainscotHex: 0xb9cfbf,
  },
  {
    id: 'dusty_rose',
    name: 'Dusty Rose',
    priceRp: 40_000,
    swatchHex: '#ebd4d9',
    upperHex: 0xf0dce0,
    wainscotHex: 0xdcbdc4,
  },
  {
    id: 'pastel_blue',
    name: 'Biru Langit Lembut',
    priceRp: 40_000,
    swatchHex: '#d3e4f2',
    upperHex: 0xd8e8f5,
    wainscotHex: 0xbcd3e6,
  },
  {
    id: 'terracotta',
    name: 'Terracotta Muda',
    priceRp: 45_000,
    swatchHex: '#e8cfc2',
    upperHex: 0xedd7cb,
    wainscotHex: 0xd6b5a5,
  },
];

export const SCOOTER_COLORS: ScooterColorMeta[] = [
  {
    id: 'sky_teal',
    name: 'Biru Langit (Standar)',
    priceRp: 0,
    swatchHex: '#38bdf8',
    bodyHex: 0x38bdf8,
  },
  {
    id: 'champagne',
    name: 'Krem Sampanye',
    priceRp: 30_000,
    swatchHex: '#e6d5bc',
    bodyHex: 0xe6d5bc,
  },
  {
    id: 'mint_pastel',
    name: 'Mint Pastel',
    priceRp: 35_000,
    swatchHex: '#5eead4',
    bodyHex: 0x5eead4,
  },
  {
    id: 'sakura_pink',
    name: 'Pink Sakura',
    priceRp: 40_000,
    swatchHex: '#f472b6',
    bodyHex: 0xf472b6,
  },
  {
    id: 'retro_red',
    name: 'Merah Retro',
    priceRp: 45_000,
    swatchHex: '#e11d48',
    bodyHex: 0xe11d48,
  },
  {
    id: 'midnight_navy',
    name: 'Navy Eksekutif',
    priceRp: 45_000,
    swatchHex: '#1e3a8a',
    bodyHex: 0x1e3a8a,
  },
];

export const DEFAULT_HOME_UPGRADES: HomeUpgradeState = {
  ownedDecor: [],
  enabledDecor: [],
  ownedWallColors: ['cream'],
  activeWallColor: 'cream',
  ownedScooterColors: ['sky_teal'],
  activeScooterColor: 'sky_teal',
};

const STORAGE_KEY = 'mbak_it_home_upgrades_v1';
const PROGRESS_KEY = 'mbak_it_life_progress_v1';

export function loadHomeUpgrades(): HomeUpgradeState {
  if (typeof window === 'undefined') return { ...DEFAULT_HOME_UPGRADES };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_HOME_UPGRADES };
    const parsed = JSON.parse(raw) as Partial<HomeUpgradeState>;
    const validDecor = new Set<HomeDecorId>(HOME_DECOR_ITEMS.map((i) => i.id));
    const validWall = new Set<BedroomWallColorId>(BEDROOM_WALL_COLORS.map((i) => i.id));
    const validScooter = new Set<ScooterColorId>(SCOOTER_COLORS.map((i) => i.id));
    const ownedDecor = Array.isArray(parsed.ownedDecor)
      ? parsed.ownedDecor.filter((id): id is HomeDecorId => validDecor.has(id))
      : [];
    const enabledDecor = Array.isArray(parsed.enabledDecor)
      ? parsed.enabledDecor.filter((id): id is HomeDecorId => ownedDecor.includes(id))
      : [];
    const ownedWallColors: BedroomWallColorId[] = Array.isArray(parsed.ownedWallColors)
      ? Array.from(
          new Set<BedroomWallColorId>([
            'cream',
            ...parsed.ownedWallColors.filter((id): id is BedroomWallColorId => validWall.has(id)),
          ])
        )
      : ['cream'];
    const activeWallColor: BedroomWallColorId =
      parsed.activeWallColor && ownedWallColors.includes(parsed.activeWallColor)
        ? parsed.activeWallColor
        : 'cream';
    const ownedScooterColors: ScooterColorId[] = Array.isArray(parsed.ownedScooterColors)
      ? Array.from(
          new Set<ScooterColorId>([
            'sky_teal',
            ...parsed.ownedScooterColors.filter((id): id is ScooterColorId => validScooter.has(id)),
          ])
        )
      : ['sky_teal'];
    const activeScooterColor: ScooterColorId =
      parsed.activeScooterColor && ownedScooterColors.includes(parsed.activeScooterColor)
        ? parsed.activeScooterColor
        : 'sky_teal';
    return {
      ownedDecor,
      enabledDecor,
      ownedWallColors,
      activeWallColor,
      ownedScooterColors,
      activeScooterColor,
    };
  } catch {
    return { ...DEFAULT_HOME_UPGRADES };
  }
}

export function saveHomeUpgrades(state: HomeUpgradeState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedWalletAndDay(): { wallet: number; dayNumber: number } {
  if (typeof window === 'undefined') return { wallet: 185_000, dayNumber: 1 };
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { wallet: 185_000, dayNumber: 1 };
    const parsed = JSON.parse(raw) as { wallet?: number; dayNumber?: number };
    return {
      wallet: typeof parsed.wallet === 'number' && Number.isFinite(parsed.wallet) ? Math.max(0, Math.round(parsed.wallet)) : 185_000,
      dayNumber: typeof parsed.dayNumber === 'number' && parsed.dayNumber >= 1 ? Math.floor(parsed.dayNumber) : 1,
    };
  } catch {
    return { wallet: 185_000, dayNumber: 1 };
  }
}

export function saveWalletAndDay(wallet: number, dayNumber: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ wallet: Math.max(0, Math.round(wallet)), dayNumber: Math.max(1, Math.floor(dayNumber)) })
    );
  } catch {
    // ignore
  }
}
