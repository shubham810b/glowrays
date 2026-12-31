import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { NotificationScheduleConfig } from '../types';

const ANDROID_DAILY_NOTIFICATION_ID = 1000;

export function parseTime24(time24: string): { hour: number; minute: number } {
  const [hStr, mStr] = time24.split(':');
  const hour = Math.min(23, Math.max(0, Number.parseInt(hStr || '10', 10) || 0));
  const minute = Math.min(59, Math.max(0, Number.parseInt(mStr || '0', 10) || 0));
  return { hour, minute };
}

export function formatTime12(time24: string): string {
  const { hour, minute } = parseTime24(time24);
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextScheduledLabel(time24: string): string {
  const { hour, minute } = parseTime24(time24);
  const now = new Date();
  const todayTarget = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0
  );
  const dayLabel = now.getTime() < todayTarget.getTime() ? 'Today' : 'Tomorrow';
  return `${dayLabel} at ${formatTime12(time24)}`;
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function syncRemotePushConfig(
  config: NotificationScheduleConfig,
  subscription?: PushSubscription | null
): Promise<void> {
  if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) {
    return;
  }
  try {
    await fetch('/api/push-subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: subscription ? subscription.toJSON() : undefined,
        config: {
          enabled: config.enabled,
          time24: config.time24,
          title: config.title,
          body: config.body,
          targetAction: config.targetAction
        }
      })
    });
  } catch {
    // Expected when running static vite dev without Netlify Functions
  }
}

export async function scheduleNativeAndroidDailyNotification(
  config: NotificationScheduleConfig
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const perm = await LocalNotifications.checkPermissions();
    const granted =
      perm.display === 'granted' ||
      (await LocalNotifications.requestPermissions()).display === 'granted';
    if (!granted) return false;

    await LocalNotifications.cancel({
      notifications: [{ id: ANDROID_DAILY_NOTIFICATION_ID }]
    });

    if (!config.enabled) return true;

    const { hour, minute } = parseTime24(config.time24);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: ANDROID_DAILY_NOTIFICATION_ID,
          title: config.title,
          body: config.body,
          schedule: {
            on: { hour, minute },
            allowWhileIdle: true
          },
          isExactNotification: false,
          autoCancel: true,
          extra: { targetAction: config.targetAction }
        }
      ]
    });
    return true;
  } catch {
    return false;
  }
}

export async function enableNotificationsAndSubscribe(
  config: NotificationScheduleConfig
): Promise<{ granted: boolean; mode: 'android' | 'web-push' | 'web-local' | 'denied' }> {
  if (Capacitor.isNativePlatform()) {
    const ok = await scheduleNativeAndroidDailyNotification(config);
    return { granted: ok, mode: ok ? 'android' : 'denied' };
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { granted: false, mode: 'denied' };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    return { granted: false, mode: 'denied' };
  }

  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;
  if (vapidPublicKey && 'serviceWorker' in navigator && 'PushManager' in window) {
    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      const subscription =
        existing ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
        }));
      await syncRemotePushConfig(config, subscription);
      return { granted: true, mode: 'web-push' };
    } catch {
      // Fallback to local service worker notification
    }
  }

  return { granted: true, mode: 'web-local' };
}

export async function showNotificationNow(
  config: NotificationScheduleConfig,
  onNavigateTarget?: (target: NotificationScheduleConfig['targetAction']) => void
): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 100000),
            title: config.title,
            body: config.body,
            extra: { targetAction: config.targetAction }
          }
        ]
      });
      return true;
    } catch {
      return false;
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) return false;

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') return false;

  const targetUrl = `./?action=${config.targetAction}`;

  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(config.title, {
        body: config.body,
        icon: './icon.svg',
        badge: './icon.svg',
        tag: 'glowrays-daily-10am',
        data: { url: targetUrl }
      });
      return true;
    } catch {
      // Fall through to window.Notification
    }
  }

  const notif = new Notification(config.title, {
    body: config.body,
    icon: './icon.svg',
    tag: 'glowrays-daily-10am'
  });
  notif.onclick = () => {
    window.focus();
    onNavigateTarget?.(config.targetAction);
    notif.close();
  };
  return true;
}
