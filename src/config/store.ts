import { NotificationScheduleConfig, StoreSettings } from '../types';

/**
 * GLOWRAYS STORE CONFIGURATION
 * ----------------------------
 * Update `adminWhatsApp` below with your WhatsApp number (include country code,
 * no '+' or spaces — e.g. '919876543210' for India or '15551234567' for US).
 * You can also change this live inside the app's Admin tab!
 */
export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'Glowrays',
  clubTag: 'GLOWRAYS CLUB',
  adminWhatsApp: '919876543210',
  whatsappConfigured: false,
  currency: 'INR',
  supportNote: 'Fresh small-batch drops • Direct WhatsApp order dispatch'
};

export const DEFAULT_NOTIFICATION_CONFIG: NotificationScheduleConfig = {
  enabled: true,
  time24: '10:00',
  title: 'Glowrays 10 AM Fresh Drop! ☀️',
  body: 'Morning snack time — tap to Buy Now & save up to 20% on custom bundles!',
  targetAction: 'bundle',
  lastTriggeredDate: null
};

export const THEME_PRESETS = [
  { label: 'Matcha Forest', bg: '#153D2A', deep: '#0B2418' },
  { label: 'Mango Terracotta', bg: '#A93C11', deep: '#6E2005' },
  { label: 'Berry Plum', bg: '#4A1942', deep: '#270B22' },
  { label: 'Yuzu Amber', bg: '#9A5B13', deep: '#5A3206' },
  { label: 'Cacao Espresso', bg: '#281E1A', deep: '#120C0A' }
] as const;
