export type MinimarketCategoryId = 'all' | 'minuman' | 'snack' | 'roti_kopi' | 'kebutuhan';

export interface MinimarketProduct {
  id: string;
  name: string;
  category: Exclude<MinimarketCategoryId, 'all'>;
  categoryLabel: string;
  unit: string;
  price: number;
  stock: number;
  description: string;
  accentHex: string;
  packStyle: 'cup' | 'bottle' | 'pouch' | 'box' | 'bread' | 'cone' | 'battery';
}

export const MINIMARKET_CATEGORIES: Array<{ id: MinimarketCategoryId; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'minuman', label: 'Minuman' },
  { id: 'snack', label: 'Snack & Mie' },
  { id: 'roti_kopi', label: 'Roti & Kopi' },
  { id: 'kebutuhan', label: 'Kebutuhan' },
];

export const MINIMARKET_PRODUCTS: MinimarketProduct[] = [
  {
    id: 'kopi_gula_aren',
    name: 'Es Kopi Susu Gula Aren',
    category: 'roti_kopi',
    categoryLabel: 'Roti & Kopi',
    unit: 'Cup 250 ml',
    price: 14000,
    stock: 12,
    description: 'Seduhan arabika dingin dengan gula aren murni, teman troubleshooting server.',
    accentHex: '#b45309',
    packStyle: 'cup',
  },
  {
    id: 'roti_cokelat_keju',
    name: 'Roti Sobek Cokelat Keju',
    category: 'roti_kopi',
    categoryLabel: 'Roti & Kopi',
    unit: '180 g',
    price: 13000,
    stock: 8,
    description: 'Dipanggang hangat pagi ini dari etalase depan kasir.',
    accentHex: '#d97706',
    packStyle: 'bread',
  },
  {
    id: 'air_mineral',
    name: 'Air Mineral Pegunungan',
    category: 'minuman',
    categoryLabel: 'Minuman',
    unit: 'Botol 600 ml',
    price: 4000,
    stock: 24,
    description: 'Dingin langsung dari chiller belakang rak.',
    accentHex: '#0284c7',
    packStyle: 'bottle',
  },
  {
    id: 'teh_melati',
    name: 'Teh Melati Solo Dingin',
    category: 'minuman',
    categoryLabel: 'Minuman',
    unit: 'Botol 350 ml',
    price: 5500,
    stock: 18,
    description: 'Seduhan teh melati wangi khas Surakarta tanpa pemanis buatan.',
    accentHex: '#15803d',
    packStyle: 'bottle',
  },
  {
    id: 'mie_cup_ayam',
    name: 'Mie Instan Cup Ayam Bawang',
    category: 'snack',
    categoryLabel: 'Snack & Mie',
    unit: 'Cup 75 g',
    price: 6500,
    stock: 16,
    description: 'Praktis diseduh air panas di pantry kantor.',
    accentHex: '#dc2626',
    packStyle: 'box',
  },
  {
    id: 'keripik_kentang',
    name: 'Keripik Kentang Sapi Panggang',
    category: 'snack',
    categoryLabel: 'Snack & Mie',
    unit: 'Bungkus 68 g',
    price: 11500,
    stock: 14,
    description: 'Potongan kentang tipis renyah bumbu panggang gurih.',
    accentHex: '#ea580c',
    packStyle: 'pouch',
  },
  {
    id: 'eskrim_matcha',
    name: 'Es Krim Matcha Cone',
    category: 'snack',
    categoryLabel: 'Snack & Mie',
    unit: 'Cone 110 ml',
    price: 9000,
    stock: 10,
    description: 'Diambil dari chest freezer sebelah rak minuman.',
    accentHex: '#059669',
    packStyle: 'cone',
  },
  {
    id: 'baterai_aa',
    name: 'Baterai AA Alkaline (Isi 2)',
    category: 'kebutuhan',
    categoryLabel: 'Kebutuhan',
    unit: 'Pak 2 pcs',
    price: 16000,
    stock: 9,
    description: 'Cadangan daya cepat untuk mouse nirkabel & tester LAN.',
    accentHex: '#4f46e5',
    packStyle: 'battery',
  },
];

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}
