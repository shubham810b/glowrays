import { NotificationScheduleConfig, StoreSettings } from '../types';

/**
 * GLOWRAYS STORE CONFIGURATION
 * ----------------------------
 * Update `adminWhatsApp` below with your WhatsApp number (include country code,
 * no '+' or spaces — e.g. '919876543210' for India).
 * You can also change this inside the Cart tab -> WhatsApp Settings.
 */
export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'Glowrays',
  clubTag: 'GLOWRAYS CLUB',
  adminWhatsApp: '919876543210',
  whatsappConfigured: false
};

export const DEFAULT_NOTIFICATION_CONFIG: NotificationScheduleConfig = {
  enabled: true,
  time24: '10:00',
  title: 'Glowrays 10 AM Fresh Drop! ☀️',
  body: 'Morning snack time — tap to Buy Now & save up to 20% on custom bundles!',
  targetAction: 'bundle',
  lastTriggeredDate: null
};
