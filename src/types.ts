export type AppTab = 'home' | 'products' | 'bundle' | 'cart';

export interface NutritionPerPack {
  energy: string;
  protein: string;
  netCarbs: string;
  fiber: string;
}

export interface ProductSlot {
  slotNumber: 1 | 2 | 3 | 4 | 5;
  id: string;
  name: string;
  weight: string;
  tagline: string;
  description: string;
  ingredients: string[];
  highlights: string[];
  nutritionPerPack: NutritionPerPack;
  shelfLife: string;
  origin: string;
  storageTip: string;
  category: string;
  badge: string;
  priceINR: number;
  stock: number;
  image: string;
  themeBg: string;
  themeBgDeep: string;
  watermarkText: string;
  rating: number;
  reviewCount: number;
  weeklySales: number[];
  monthlySales: number[];
}

export interface CartItem {
  id: string;
  kind: 'product' | 'bundle';
  title: string;
  subtitle: string;
  unitPriceINR: number;
  quantity: number;
  image: string;
  themeBg: string;
  slotNumber?: number;
  bundleItems?: { name: string; weight: string; qty: number }[];
  discountPct?: number;
}

export interface OrderActivity {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes?: string;
  items: CartItem[];
  totalINR: number;
  createdAt: string;
  whatsappUrl: string;
  messagePreview: string;
}

export interface StoreSettings {
  brandName: string;
  clubTag: string;
  adminWhatsApp: string;
  whatsappConfigured: boolean;
}

export interface CustomerCheckoutInfo {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export type NotificationTargetAction = 'home' | 'bundle' | 'cart';

export interface NotificationScheduleConfig {
  enabled: boolean;
  time24: string;
  title: string;
  body: string;
  targetAction: NotificationTargetAction;
  lastTriggeredDate: string | null;
}
