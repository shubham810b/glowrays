import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

interface CloudStorePayload {
  products?: unknown[];
  settings?: Record<string, unknown>;
  notificationConfig?: Record<string, unknown>;
  updatedAt?: string;
}

export default async (req: Request) => {
  const store = getStore({ name: 'glowrays-store-state', consistency: 'strong' });

  if (req.method === 'GET') {
    const data = (await store.get('live', { type: 'json' })) as CloudStorePayload | null;
    return Response.json(data ?? {});
  }

  if (req.method === 'POST') {
    let body: CloudStorePayload;
    try {
      body = (await req.json()) as CloudStorePayload;
    } catch {
      return Response.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const existing = ((await store.get('live', { type: 'json' })) as CloudStorePayload | null) ?? {};
    const merged: CloudStorePayload = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString()
    };
    await store.setJSON('live', merged);
    return Response.json({ ok: true, updatedAt: merged.updatedAt });
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

export const config: Config = {
  path: '/api/store-data',
  method: ['GET', 'POST']
};
