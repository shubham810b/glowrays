import type { CapacitorConfig } from '@capacitor/cli';

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const liveAppUrl = env?.GLOWRAYS_APP_URL?.trim();

const config: CapacitorConfig = {
  appId: 'com.glowrays.store',
  appName: 'Glowrays',
  webDir: 'dist',
  server: liveAppUrl
    ? {
        url: liveAppUrl,
        cleartext: liveAppUrl.startsWith('http://'),
        androidScheme: 'https'
      }
    : {
        androidScheme: 'https'
      }
};

export default config;
