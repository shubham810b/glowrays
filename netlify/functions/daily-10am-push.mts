import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import webpush from 'web-push';

interface StoredConfig {
  enabled: boolean;
  title: string;
  body: string;
  targetAction: 'home' | 'bundle' | 'cart';
}

const DEFAULT_PAYLOAD: StoredConfig = {
  enabled: true,
  title: 'Glowrays 10 AM Fresh Drop! ☀️',
  body: 'Morning snack time — tap to Buy Now & save up to 20% on custom bundles!',
  targetAction: 'bundle'
};

export default async () => {
  const publicKey = Netlify.env.get('VAPID_PUBLIC_KEY');
  const privateKey = Netlify.env.get('VAPID_PRIVATE_KEY');
  const contactEmail = Netlify.env.get('VAPID_CONTACT_EMAIL') || 'mailto:hello@glowrays.app';

  if (!publicKey || !privateKey) {
    console.log('Skipping 10 AM push: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY not configured.');
    return;
  }

  webpush.setVapidDetails(contactEmail, publicKey, privateKey);

  const configStore = getStore({ name: 'glowrays-push-config', consistency: 'strong' });
  const savedConfig =
    ((await configStore.get('daily-10am', { type: 'json' })) as StoredConfig | null) ??
    DEFAULT_PAYLOAD;

  if (!savedConfig.enabled) {
    console.log('Daily 10 AM push is currently paused by admin.');
    return;
  }

  const subsStore = getStore({ name: 'glowrays-push-subs', consistency: 'strong' });
  const { blobs } = await subsStore.list();

  const notificationPayload = JSON.stringify({
    title: savedConfig.title,
    body: savedConfig.body,
    url: `/?action=${savedConfig.targetAction}`
  });

  await Promise.all(
    blobs.map(async (blob) => {
      const subscription = (await subsStore.get(blob.key, { type: 'json' })) as
        | webpush.PushSubscription
        | null;
      if (!subscription) return;
      try {
        await webpush.sendNotification(subscription, notificationPayload);
      } catch (err: unknown) {
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await subsStore.delete(blob.key);
        }
      }
    })
  );
};

// 04:30 UTC == 10:00 AM IST (UTC+05:30) every day
export const config: Config = {
  schedule: '30 4 * * *'
};
