# Glowrays — Storefront Website, Mobile PWA & Android App

A snack & lifestyle storefront and product management app inspired by modern D2C mobile commerce UI, featuring **5 configurable product slots**, a **Custom Bundle Builder** (`None`, `10%`, `15%`, `20%` discounts), **Cart -> Buy Now to Admin WhatsApp** checkout, **Daily 10:00 AM Buy Push Notifications**, **Automatic App Updates (PWA + Live Android URL + Cloud Sync)**, and a **Capacitor Android** wrapper.

## 1. Run the Website & PWA Locally
```bash
cd glowrays
npm install
npm run dev
```

## 2. Configure Admin WhatsApp & 5 Product Slots
- **Live in Browser:** Open the **Admin Slots** tab inside the app to update:
  - Your **Admin WhatsApp Number** (with country code, e.g. `919876543210`)
  - Currency (`₹ INR` or `$ USD`)
  - Any of **Slot 01 – Slot 05** (name, weight, price, stock, description, color theme, and product photo upload)
  - **Daily 10:00 AM Auto Push** (time, title, buy message, tap target, and **Test Push Now**)
- **In Code:**
  - Store, WhatsApp & 10 AM notification defaults: `src/config/store.ts`
  - Reference 5 product slots: `src/data/products.ts`

## 3. Automatic Updates on Code Push (Website + PWA + Android App)
1. **PWA Auto-Reload (`public/sw.js` + `src/main.tsx`):** Installed web apps check for new builds automatically (`updateViaCache: 'none'`) and reload cleanly when you deploy new code.
2. **Android App Live Auto-Update (`capacitor.config.ts`):**
   - Deploy `glowrays` to an HTTPS URL (e.g., Netlify Git auto-deploy).
   - Run once with your live URL so the Android APK loads your live hosted app:
     ```powershell
     $env:GLOWRAYS_APP_URL="https://your-glowrays-site.netlify.app"
     npm run cap:sync
     ```
   - After building that APK once, every code push automatically updates Website, PWA, and the Android app!
3. **Cloud Slot Sync (`netlify/functions/store-data.mts`):** On deployed Netlify sites, **Sync 5 Slots to Live App Cloud** inside **Admin Slots** syncs product edits & WhatsApp settings across all users' browsers and apps via Netlify Blobs.

## 4. Daily 10:00 AM Automatic Buy Notifications
- **Active Browser / Open PWA:** Built-in daily timer triggers the Service Worker notification automatically at the configured time (`10:00` AM default).
- **Android APK (`glowrays/android`):** Uses `@capacitor/local-notifications` to schedule a native OS-level daily repeating alarm at `10:00 AM` local time even when closed.
- **Deployed Website Background Web Push (Netlify):** `netlify/functions/daily-10am-push.mts` runs at `30 4 * * *` UTC (**10:00 AM IST**) using `web-push`. Set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VITE_VAPID_PUBLIC_KEY`, and `VAPID_CONTACT_EMAIL` on Netlify.
