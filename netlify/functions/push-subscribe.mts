import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

interface PushSubscriptionBody {
  action?: 'subscribe' | 'save-config';
  subscription?: {
    endpoint: string;
    keys?: Record<string, string>;
  };
  config?: {
    enabled: boolean;
    time24: string;
    title: string;
    body: string;
    targetAction: 'home' | 'bundle' | 'cart';
  };
}

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  let payload: PushSubscriptionBody;
  try {
    payload = (await req.json()) as PushSubscriptionBody;
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const subsStore = getStore({ name: 'glowrays-push-subs', consistency: 'strong' });
  const configStore = getStore({ name: 'glowrays-push-config', consistency: 'strong' });

  if (payload.subscription?.endpoint) {
    const key = btoa(payload.subscription.endpoint)
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(-96);
    await subsStore.setJSON(key, payload.subscription);
  }

  if (payload.config) {
    await configStore.setJSON('daily-10am', payload.config);
  }

  return Response.json({ ok: true });
};

export const config: Config = {
  path: '/api/push-subscribe',
  method: ['POST']
};
