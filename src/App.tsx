import { useEffect, useState } from 'react';
import {
  AppTab,
  CartItem,
  NotificationScheduleConfig,
  OrderActivity,
  ProductSlot,
  StoreSettings
} from './types';
import { DEFAULT_NOTIFICATION_CONFIG, DEFAULT_STORE_SETTINGS } from './config/store';
import { INITIAL_ORDERS_ACTIVITY, REFERENCE_PRODUCT_SLOTS } from './data/products';
import {
  enableNotificationsAndSubscribe,
  getBrowserNotificationPermission,
  getTodayKey,
  parseTime24,
  scheduleNativeAndroidDailyNotification,
  showNotificationNow,
  syncRemotePushConfig
} from './utils/notifications';
import { Navbar } from './components/Navbar';
import { BottomDock } from './components/BottomDock';
import { HomeView } from './components/HomeView';
import { ProductsView } from './components/ProductsView';
import { BundleView } from './components/BundleView';
import { CartView } from './components/CartView';
import { InstallAppModal } from './components/InstallAppModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const STORAGE_KEYS = {
  settings: 'glowrays_settings_v1',
  cart: 'glowrays_cart_v1',
  orders: 'glowrays_orders_v1',
  notifications: 'glowrays_notifications_v1'
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const products = REFERENCE_PRODUCT_SLOTS;
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStored(STORAGE_KEYS.settings, DEFAULT_STORE_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStored(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderActivity[]>(() =>
    readStored(STORAGE_KEYS.orders, INITIAL_ORDERS_ACTIVITY)
  );
  const [notificationConfig, setNotificationConfig] = useState<NotificationScheduleConfig>(() =>
    readStored(STORAGE_KEYS.notifications, DEFAULT_NOTIFICATION_CONFIG)
  );
  const [notificationsGranted, setNotificationsGranted] = useState<boolean>(
    () => getBrowserNotificationPermission() === 'granted'
  );

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedProduct, setSelectedProduct] = useState<ProductSlot | null>(null);
  const [phonePreview, setPhonePreview] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notificationConfig));
    scheduleNativeAndroidDailyNotification(notificationConfig);
  }, [notificationConfig]);

  // Handle ?action=bundle|cart|home when user taps a push notification
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    if (action === 'bundle' || action === 'cart' || action === 'home') {
      setActiveTab(action);
    }
  }, []);

  // Reliable 10:00 AM daily check loop for active browser / PWA sessions
  useEffect(() => {
    if (!notificationConfig.enabled || !notificationsGranted) return;

    const checkAndFire = () => {
      const now = new Date();
      const { hour, minute } = parseTime24(notificationConfig.time24);
      const todayKey = getTodayKey(now);

      if (
        now.getHours() === hour &&
        now.getMinutes() === minute &&
        notificationConfig.lastTriggeredDate !== todayKey
      ) {
        setNotificationConfig((prev) => ({ ...prev, lastTriggeredDate: todayKey }));
        void showNotificationNow(notificationConfig, (target) => {
          setActiveTab(target);
        });
      }
    };

    checkAndFire();
    const timer = window.setInterval(checkAndFire, 20000);
    return () => window.clearInterval(timer);
  }, [notificationConfig, notificationsGranted]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartQuantities = cart.reduce<Record<string, number>>((acc, item) => {
    if (item.kind === 'product') {
      acc[item.id] = (acc[item.id] ?? 0) + item.quantity;
    }
    return acc;
  }, {});

  const addToCart = (product: ProductSlot, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          kind: 'product',
          title: product.name,
          subtitle: product.weight,
          unitPriceINR: product.priceINR,
          quantity: qty,
          image: product.image,
          themeBg: product.themeBg,
          slotNumber: product.slotNumber
        }
      ];
    });
  };

  const addBundleToCart = (params: {
    items: { product: ProductSlot; qty: number }[];
    discountPct: number;
    finalINR: number;
  }) => {
    const totalItems = params.items.reduce((s, e) => s + e.qty, 0);
    const title = params.items.map((e) => e.product.name.split(' ')[0]).join(' + ') + ' Bundle';
    const bundleItem: CartItem = {
      id: `bundle-${Date.now()}`,
      kind: 'bundle',
      title,
      subtitle: `${totalItems} snacks${params.discountPct ? ` • ${params.discountPct}% off` : ''}`,
      unitPriceINR: params.finalINR,
      quantity: 1,
      image: params.items[0]?.product.image ?? './products/slot-1-matcha.jpg',
      themeBg: '#153D2A',
      bundleItems: params.items.map((e) => ({
        name: e.product.name,
        weight: e.product.weight,
        qty: e.qty
      })),
      discountPct: params.discountPct
    };
    setCart((prev) => [...prev, bundleItem]);
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePlaceWhatsAppOrder = (order: OrderActivity) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleUpdateSettings = (updated: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...updated }));
  };

  const handleUpdateNotificationConfig = (updated: Partial<NotificationScheduleConfig>) => {
    setNotificationConfig((prev) => {
      const next = { ...prev, ...updated };
      void syncRemotePushConfig(next);
      return next;
    });
  };

  const handleEnableNotifications = async () => {
    const res = await enableNotificationsAndSubscribe(notificationConfig);
    setNotificationsGranted(res.granted);
    if (res.granted) {
      await showNotificationNow({
        ...notificationConfig,
        title: `10:00 AM Buy Alerts Active!`,
        body: `You will get daily Glowrays reminders at ${notificationConfig.time24}.`
      });
    }
  };

  const handleTestPushNow = async () => {
    const sent = await showNotificationNow(notificationConfig, (target) => {
      setActiveTab(target);
    });
    setNotificationsGranted(getBrowserNotificationPermission() === 'granted' || sent);
    return sent;
  };

  const handleSelectProduct = (product: ProductSlot) => {
    setSelectedProduct(product);
    setActiveTab('products');
  };

  const handleBuyNowSingle = (product: ProductSlot, qty = 1) => {
    addToCart(product, qty);
    setSelectedProduct(null);
    setActiveTab('cart');
  };

  const handleBuyBundleNow = (params: {
    items: { product: ProductSlot; qty: number }[];
    discountPct: number;
    finalINR: number;
  }) => {
    addBundleToCart(params);
    setActiveTab('cart');
  };

  const mainContent = (
    <>
      {activeTab === 'home' && (
        <HomeView
          brandName={settings.brandName}
          clubTag={settings.clubTag}
          products={products}
          cartCount={cartCount}
          cartQuantities={cartQuantities}
          orders={orders}
          notificationConfig={notificationConfig}
          notificationsGranted={notificationsGranted}
          onEnableNotifications={() => {
            void handleEnableNotifications();
          }}
          onAddToCart={(p) => addToCart(p, 1)}
          onSelectProduct={handleSelectProduct}
          onNavigate={setActiveTab}
          onOpenCart={() => setActiveTab('cart')}
          phonePreview={phonePreview}
        />
      )}

      {activeTab === 'products' && (
        <ProductsView
          products={products}
          cartQuantities={cartQuantities}
          selectedProduct={selectedProduct}
          onSelectProduct={setSelectedProduct}
          onAddToCart={addToCart}
          onBuyNowSingle={handleBuyNowSingle}
          phonePreview={phonePreview}
        />
      )}

      {activeTab === 'bundle' && (
        <BundleView
          products={products}
          phonePreview={phonePreview}
          onAddBundleToCart={addBundleToCart}
          onBuyBundleNow={handleBuyBundleNow}
        />
      )}

      {activeTab === 'cart' && (
        <CartView
          items={cart}
          settings={settings}
          orders={orders}
          notificationConfig={notificationConfig}
          notificationsGranted={notificationsGranted}
          phonePreview={phonePreview}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onPlaceWhatsAppOrder={handlePlaceWhatsAppOrder}
          onUpdateSettings={handleUpdateSettings}
          onUpdateNotificationConfig={handleUpdateNotificationConfig}
          onEnableNotifications={handleEnableNotifications}
          onTestPushNow={handleTestPushNow}
          onNavigate={setActiveTab}
        />
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F4] pb-24 text-[#111312] md:pb-12">
      <Navbar
        brandName={settings.brandName}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        cartCount={cartCount}
        onOpenCart={() => setActiveTab('cart')}
        phonePreview={phonePreview}
        onTogglePhonePreview={() => setPhonePreview((v) => !v)}
        onInstallApp={() => {
          if (installPrompt) {
            void installPrompt
              .prompt()
              .then(() => installPrompt.userChoice)
              .then(() => setInstallPrompt(null))
              .catch(() => setInstallModalOpen(true));
          } else {
            setInstallModalOpen(true);
          }
        }}
        dailyAlertEnabled={notificationConfig.enabled}
        dailyAlertTime24={notificationConfig.time24}
        notificationsGranted={notificationsGranted}
        onEnableNotifications={() => {
          if (notificationsGranted && notificationConfig.enabled) {
            setActiveTab('cart');
          } else {
            void handleEnableNotifications();
          }
        }}
      />

      {phonePreview ? (
        /* Optional Phone App Frame Preview on Desktop */
        <main className="mx-auto flex justify-center px-4 py-8">
          <div className="relative w-full max-w-[405px] overflow-hidden rounded-[46px] border-[8px] border-[#111312] bg-[#F4F5F4] shadow-2xl">
            <div className="flex items-center justify-center bg-[#F4F5F4] pt-2.5 pb-1">
              <span className="h-5 w-24 rounded-full bg-[#111312]" />
            </div>
            <div className="max-h-[760px] overflow-y-auto px-3.5 pb-2 pt-2">
              {mainContent}
              <BottomDock
                activeTab={activeTab}
                onTabChange={setActiveTab}
                cartCount={cartCount}
                insidePhoneFrame
              />
            </div>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{mainContent}</main>
      )}

      {!phonePreview && (
        <BottomDock activeTab={activeTab} onTabChange={setActiveTab} cartCount={cartCount} />
      )}

      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}

export default App;
