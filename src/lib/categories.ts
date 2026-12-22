// Daftar slug kategori template. Label tiap kategori tinggal di
// messages/id.json dan messages/en.json di bawah key "Categories".
export const CATEGORIES = [
  'company-profile',
  'marketplace',
  'ecommerce',
  'food',
  'beauty',
  'services',
  'health',
  'automotive',
  'education',
  'travel',
  'property',
  'portfolio',
  'fitness',
  'pet',
  'event',
  'dashboard',
  'rental',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const DEFAULT_CATEGORY: Category = 'company-profile';

// Label kategori untuk form admin (admin hanya berbahasa Indonesia).
export const CATEGORY_LABELS_ID: Record<Category, string> = {
  'company-profile': 'Profil Perusahaan',
  marketplace: 'Marketplace',
  ecommerce: 'Toko Online',
  food: 'Makanan & Minuman',
  beauty: 'Kecantikan & Spa',
  services: 'Jasa & Layanan',
  health: 'Kesehatan',
  automotive: 'Otomotif',
  education: 'Pendidikan',
  travel: 'Travel & Wisata',
  property: 'Properti',
  portfolio: 'Portofolio',
  fitness: 'Fitness & Gym',
  pet: 'Hewan Peliharaan',
  event: 'Event & Undangan',
  dashboard: 'Dashboard & Admin',
  rental: 'Rental & Sewa',
};

export function isCategory(value: string | undefined | null): value is Category {
  return !!value && (CATEGORIES as readonly string[]).includes(value);
}
