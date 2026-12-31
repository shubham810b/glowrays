# Glowrays — Storefront Website, Mobile PWA & Android App

A snack & lifestyle storefront and product management app inspired by modern D2C mobile commerce UI, featuring **5 reference product slots**, a **Product Detail** view (ingredients, nutrition, highlights & demand chart), a **Custom Bundle Builder** (`None`, `10%`, `15%`, `20%` discounts), **Cart -> Buy Now to Admin WhatsApp** checkout, **Daily 10:00 AM Buy Push Notifications**, an **Installable PWA**, and a **Capacitor Android** wrapper.

## 1. Run Locally
```bash
cd glowrays
npm install
npm run dev
```

## 2. Configure WhatsApp & 5 Products
- **WhatsApp Number:** Open the **Cart** tab -> **WhatsApp Settings** to update the receiving WhatsApp number (with country code, e.g. `919876543210`), or update `DEFAULT_STORE_SETTINGS` in `src/config/store.ts`.
- **5 Products & Info:** Update `REFERENCE_PRODUCT_SLOTS` in `src/data/products.ts` when your real catalog is ready.

## 3. Automatic Updates & Mobile App
- **GitHub Pages + PWA Auto-Reload:** Pushing to `main` deploys via `.github/workflows/deploy-pages.yml` and updates installed PWAs automatically (`public/sw.js` + `src/main.tsx`).
- **Android APK (`glowrays/android`):** Run `npm run cap:sync` (or pass `GLOWRAYS_APP_URL` to load directly from your live hosted URL) and build in Android Studio.

## 4. Daily 10:00 AM Automatic Buy Notifications
- **Active Browser / Open PWA:** Built-in daily timer triggers the Service Worker notification automatically at the configured time (`10:00` AM default).
- **Android APK:** Uses `@capacitor/local-notifications` for native daily `10:00 AM` alarms.
- **Deployed Netlify Web Push (Optional):** `netlify/functions/daily-10am-push.mts` runs at `30 4 * * *` UTC (**10:00 AM IST**) when `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VITE_VAPID_PUBLIC_KEY` are configured.
