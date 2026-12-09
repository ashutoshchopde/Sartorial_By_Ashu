/**
 * Wardrobe and styling engine data types for Sartorial
 */

export type GenderType = 'male' | 'female';

export interface UserProfile {
  id: string;
  name: string;
  gender: GenderType;
  avatarColor: string;
  partnerId?: string;
  createdAt: number;
}

export type GarmentCategory = 'top' | 'bottom' | 'footwear' | 'accessory';

export type GarmentSubCategory =
  | 'formal_shirt'
  | 'tshirt'
  | 'polo'
  | 'blouse'
  | 'kurta'
  | 'nehru_jacket'
  | 'sherwani'
  | 'saree_lehenga'
  | 'blazer'
  | 'dress'
  | 'trousers'
  | 'chinos'
  | 'jeans'
  | 'skirt'
  | 'pyjama_dhoti'
  | 'dress_shoes'
  | 'loafers'
  | 'heels'
  | 'flats'
  | 'sneakers'
  | 'traditional_footwear'
  | 'boots'
  | 'belt'
  | 'watch'
  | 'socks';

export const SUBCATEGORY_TO_CATEGORY: Record<GarmentSubCategory, GarmentCategory> = {
  formal_shirt: 'top',
  tshirt: 'top',
  polo: 'top',
  blouse: 'top',
  kurta: 'top',
  nehru_jacket: 'top',
  sherwani: 'top',
  saree_lehenga: 'top',
  blazer: 'top',
  dress: 'top',
  trousers: 'bottom',
  chinos: 'bottom',
  jeans: 'bottom',
  skirt: 'bottom',
  pyjama_dhoti: 'bottom',
  dress_shoes: 'footwear',
  loafers: 'footwear',
  heels: 'footwear',
  flats: 'footwear',
  sneakers: 'footwear',
  traditional_footwear: 'footwear',
  boots: 'footwear',
  belt: 'accessory',
  watch: 'accessory',
  socks: 'accessory',
};

export function isValidCategory(value: unknown): value is GarmentCategory {
  return value === 'top' || value === 'bottom' || value === 'footwear' || value === 'accessory';
}

export function isValidSubCategory(value: unknown): value is GarmentSubCategory {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SUBCATEGORY_TO_CATEGORY, value);
}

export function inferCategoryFromSubCategory(subCategory: GarmentSubCategory): GarmentCategory {
  return SUBCATEGORY_TO_CATEGORY[subCategory];
}

export type FormalityLevel = 'formal' | 'smart_casual' | 'casual';

export type OccasionType =
  | 'business_formal'
  | 'traditional'
  | 'casual'
  | 'party'
  | 'smart_casual'
  | 'date_night';

export const OCCASION_META: Record<
  OccasionType,
  { label: string; description: string; badge: string; icon: string }
> = {
  business_formal: {
    label: 'Business Formal',
    description: 'Crisp formal collared shirts or blouses, tailored trousers or skirts, dress shoes, and matching leather accessories.',
    badge: 'Formal',
    icon: '👔',
  },
  traditional: {
    label: 'Traditional',
    description: 'Ethnic kurtas/kurtis, sarees, lehengas, Nehru jackets, tailored churidar/chinos, and mojaris or classic leather footwear.',
    badge: 'Ethnic / Festive',
    icon: '🥻',
  },
  casual: {
    label: 'Casual',
    description: 'Comfortable relaxed tees, polos, chinos or denim jeans, and minimal sneakers or flats.',
    badge: 'Relaxed',
    icon: '👕',
  },
  party: {
    label: 'Party',
    description: 'Statement dark or jewel-toned shirts, dresses, blazers, sharp dark pants, and sleek party footwear.',
    badge: 'Celebration / Evening',
    icon: '✨',
  },
  smart_casual: {
    label: 'Smart Casual',
    description: 'Polos, oxford shirts, blouses, tailored chinos or skirts, and clean loafers, flats, or leather sneakers.',
    badge: 'Versatile',
    icon: '👞',
  },
  date_night: {
    label: 'Date Night',
    description: 'Refined dark or monochromatic styling with tailored chinos, dresses, and polished footwear.',
    badge: 'Evening Dinner',
    icon: '🍷',
  },
};

export type PatternType = 'solid' | 'striped' | 'checked' | 'textured' | 'graphic';

export interface WardrobeItem {
  id: string;
  userId?: string; // Scoped to user profile
  imageData: string; // Base64 data URL stored in IndexedDB
  fileName?: string;
  category: GarmentCategory;
  subCategory: GarmentSubCategory;
  colorName: string;
  colorHex: string;
  secondaryColorHex?: string;
  formality: FormalityLevel;
  occasion?: OccasionType;
  preferredDay?: number; // 0=Sunday, 1=Monday, ..., 6=Saturday, -1 or undefined = Any Day
  pattern: PatternType;
  fabric?: string;
  fitTag?: string;
  notes?: string;
  wearCount: number;
  lastWornAt?: number; // epoch timestamp
  createdAt: number;
}

export interface AnalysisResult {
  category: GarmentCategory;
  subCategory: GarmentSubCategory;
  colorName: string;
  colorHex: string;
  secondaryColorHex?: string;
  formality: FormalityLevel;
  occasion: OccasionType;
  pattern: PatternType;
  fabric?: string;
  confidence: number;
  aspectRatio: number;
  dominantHsl: { h: number; s: number; l: number };
  engineUsed?: 'on_device_ml';
  reason?: string;
}

export interface DressCode {
  id: string;
  name: string;
  occasionType: OccasionType;
  description: string;
  targetFormality: FormalityLevel;
  allowedTops: GarmentSubCategory[];
  allowedBottoms: GarmentSubCategory[];
  allowedFootwear: GarmentSubCategory[];
  requireBeltMatch: boolean;
  recommendedVibe: string;
}

export interface DaySchedule {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  userId?: string;
  dayName: string;
  shortName: string;
  dressCodeId: string;
  selectedOccasion?: OccasionType;
  customOutfit?: {
    topId?: string;
    bottomId?: string;
    footwearId?: string;
    beltId?: string;
    watchId?: string;
    socksId?: string;
    accessoryId?: string;
  };
  isLocked?: boolean;
}

export interface OutfitRecommendation {
  top: WardrobeItem | null;
  bottom: WardrobeItem | null;
  footwear: WardrobeItem | null;
  belt: WardrobeItem | null;
  watch?: WardrobeItem | null;
  socks?: WardrobeItem | null;
  accessory?: WardrobeItem | null;
  matchScore: number;
  styleNotes: string[];
  missingElements: string[];
}

export interface CoupleOutfitRecommendation {
  maleUserId?: string;
  femaleUserId?: string;
  maleOutfit: OutfitRecommendation;
  femaleOutfit: OutfitRecommendation;
  coupleScore: number; // Strictly 0-100
  strategy: string;
  coordinationNotes: string[];
  sharedPalette: { label: string; hex: string }[];
}
