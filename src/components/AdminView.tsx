import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  Upload,
  MessageCircle,
  Download,
  ExternalLink,
  PackageCheck,
  BellRing,
  Send,
  RefreshCw
} from 'lucide-react';
import {
  NotificationScheduleConfig,
  NotificationTargetAction,
  OrderActivity,
  ProductSlot,
  StoreSettings
} from '../types';
import { THEME_PRESETS } from '../config/store';
import { formatMoney, formatRelativeTime } from '../utils/format';
import { formatTime12, getNextScheduledLabel } from '../utils/notifications';

interface AdminViewProps {
  products: ProductSlot[];
  settings: StoreSettings;
  orders: OrderActivity[];
  notificationConfig: NotificationScheduleConfig;
  notificationsGranted: boolean;
  phonePreview: boolean;
  initialSlot?: number;
  onUpdateSlot: (slotNumber: number, updated: Partial<ProductSlot>) => void;
  onResetSlots: () => void;
  onUpdateSettings: (updated: Partial<StoreSettings>) => void;
  onUpdateNotificationConfig: (updated: Partial<NotificationScheduleConfig>) => void;
  onEnableNotifications: () => Promise<void>;
  onTestPushNow: () => Promise<boolean>;
  onPublishLiveSync: () => Promise<boolean>;
}

export const AdminView: React.FC<AdminViewProps> = ({
  products,
  settings,
  orders,
  notificationConfig,
  notificationsGranted,
  phonePreview,
  initialSlot = 1,
  onUpdateSlot,
  onResetSlots,
  onUpdateSettings,
  onUpdateNotificationConfig,
  onEnableNotifications,
  onTestPushNow,
  onPublishLiveSync
}) => {
  const [selectedSlotNum, setSelectedSlotNum] = useState<number>(initialSlot);
  const [whatsappInput, setWhatsappInput] = useState(settings.adminWhatsApp);
  const [brandInput, setBrandInput] = useState(settings.brandName);
  const [notifTitle, setNotifTitle] = useState(notificationConfig.title);
  const [notifBody, setNotifBody] = useState(notificationConfig.body);
  const [notifTime, setNotifTime] = useState(notificationConfig.time24);
  const [notifTarget, setNotifTarget] = useState<NotificationTargetAction>(
    notificationConfig.targetAction
  );
  const [notifEnabled, setNotifEnabled] = useState(notificationConfig.enabled);
  const [savedNotice, setSavedNotice] = useState('');

  const activeSlot =
    products.find((p) => p.slotNumber === selectedSlotNum) ?? products[0];

  const flashNotice = (text: string) => {
    setSavedNotice(text);
    window.setTimeout(() => setSavedNotice(''), 2000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = whatsappInput.replace(/\D/g, '');
    onUpdateSettings({
      adminWhatsApp: cleaned || '919876543210',
      whatsappConfigured: cleaned.length >= 10,
      brandName: brandInput.trim() || 'Glowrays'
    });
    flashNotice('Admin WhatsApp & store settings saved!');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSlot) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSlot(activeSlot.slotNumber, { image: reader.result });
        flashNotice(`Slot 0${activeSlot.slotNumber} photo updated!`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ settings, products }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'glowrays-5-slots.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
            Merchant Console
          </span>
          <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#111312]">
            5 Product Slots & WhatsApp Admin
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              <Check className="h-3.5 w-3.5" />
              <span>{savedNotice}</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs font-bold text-[#111312] shadow-sm hover:bg-[#F8F9F8]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetSlots();
              flashNotice('Restored all 5 reference products');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs font-bold text-[#111312] shadow-sm hover:bg-[#F8F9F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Reference</span>
          </button>
        </div>
      </div>

      <div className={phonePreview ? 'space-y-5' : 'grid grid-cols-1 gap-6 lg:grid-cols-12'}>
        {/* Left: WhatsApp & Store Config + Recent Orders */}
        <div className={`space-y-5 ${phonePreview ? '' : 'lg:col-span-5'}`}>
          {/* WhatsApp Settings */}
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-[28px] bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#153D2A] text-white">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#111312]">Admin WhatsApp Setup</h3>
                  <p className="text-[11px] text-[#6E7370]">
                    All &ldquo;Buy Now&rdquo; orders go directly here
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  settings.whatsappConfigured
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {settings.whatsappConfigured ? 'Configured' : 'Demo Number'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Admin WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="e.g. 919876543210"
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-sm font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
                />
                <p className="mt-1 text-[11px] text-[#6E7370]">
                  Example for India: <code className="font-bold">91</code> + 10-digit number (no + or spaces).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Store Name
                  </label>
                  <input
                    type="text"
                    value={brandInput}
                    onChange={(e) => setBrandInput(e.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Default Currency
                  </label>
                  <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#F4F5F4] p-1">
                    {(['INR', 'USD'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onUpdateSettings({ currency: code })}
                        className={`rounded-xl py-1.5 text-xs font-bold transition ${
                          settings.currency === code
                            ? 'bg-[#111312] text-white'
                            : 'text-[#6E7370]'
                        }`}
                      >
                        {code === 'INR' ? '₹ INR' : '$ USD'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#111312] py-3 text-xs font-extrabold text-white transition hover:bg-black"
            >
              Save WhatsApp & Store Settings
            </button>
          </form>

          {/* Daily 10:00 AM Buy Push Notification Studio */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              onUpdateNotificationConfig({
                enabled: notifEnabled,
                time24: notifTime || '10:00',
                title: notifTitle.trim() || 'Glowrays 10 AM Fresh Drop! ☀️',
                body: notifBody.trim() || 'Tap to Buy Now & grab your Glowrays favorites!',
                targetAction: notifTarget
              });
              if (notifEnabled && !notificationsGranted) {
                await onEnableNotifications();
              }
              flashNotice(`Daily ${formatTime12(notifTime || '10:00')} buy notification saved!`);
            }}
            className="space-y-4 rounded-[28px] bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#A93C11] text-white">
                  <BellRing className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#111312]">
                    Daily {formatTime12(notifTime || '10:00')} Auto Push
                  </h3>
                  <p className="text-[11px] text-[#6E7370]">
                    Next: {getNextScheduledLabel(notifTime || '10:00')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNotifEnabled((v) => !v)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  notifEnabled
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-[#F4F5F4] text-[#6E7370]'
                }`}
              >
                {notifEnabled ? 'Auto ON' : 'Paused'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Daily Push Time
                </label>
                <input
                  type="time"
                  value={notifTime}
                  onChange={(e) => setNotifTime(e.target.value)}
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  On Tap Open
                </label>
                <select
                  value={notifTarget}
                  onChange={(e) => setNotifTarget(e.target.value as NotificationTargetAction)}
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                >
                  <option value="bundle">Create Bundle</option>
                  <option value="cart">Cart / Buy Now</option>
                  <option value="home">Home Storefront</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Notification Title
                </label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Buy Reminder Message
                </label>
                <textarea
                  rows={2}
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  className="w-full resize-none rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="submit"
                className="rounded-full bg-[#111312] py-2.5 text-xs font-extrabold text-white transition hover:bg-black"
              >
                Save Schedule
              </button>
              <button
                type="button"
                onClick={async () => {
                  onUpdateNotificationConfig({
                    enabled: notifEnabled,
                    time24: notifTime || '10:00',
                    title: notifTitle.trim() || 'Glowrays 10 AM Fresh Drop! ☀️',
                    body: notifBody.trim() || 'Tap to Buy Now & grab your Glowrays favorites!',
                    targetAction: notifTarget
                  });
                  const sent = await onTestPushNow();
                  flashNotice(
                    sent
                      ? 'Test notification pushed!'
                      : 'Allow browser notifications when prompted'
                  );
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#153D2A] py-2.5 text-xs font-extrabold text-white transition hover:bg-[#0D2B1D]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Test Push Now</span>
              </button>
            </div>

            <p className="rounded-2xl bg-[#F4F5F4] p-3 text-[11px] leading-relaxed text-[#555A57]">
              <strong>Auto Delivery:</strong> Android app uses native 10:00 AM daily alarms; open web/PWA tabs trigger automatically at {formatTime12(notifTime || '10:00')}; deployed Netlify sites use the 10:00 AM IST Web Push cron (<code className="font-bold">daily-10am-push.mts</code>).
            </p>
          </form>

          {/* Auto-Update & Cloud Sync Card */}
          <div className="space-y-3 rounded-[28px] bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111312] text-white">
                  <RefreshCw className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#111312]">
                    Live App Auto-Sync
                  </h3>
                  <p className="text-[11px] text-[#6E7370]">
                    Auto-updates PWA &amp; Android on code push
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                PWA Ready
              </span>
            </div>

            <p className="rounded-2xl bg-[#F4F5F4] p-3 text-[11px] leading-relaxed text-[#555A57]">
              Deploy Glowrays on Netlify &amp; set{' '}
              <code className="font-bold">GLOWRAYS_APP_URL</code> in{' '}
              <code className="font-bold">capacitor.config.ts</code> once — every code push will auto-update Website, PWA &amp; Android app together.
            </p>

            <button
              type="button"
              onClick={async () => {
                const ok = await onPublishLiveSync();
                flashNotice(
                  ok
                    ? 'Synced 5 slots & settings to live cloud!'
                    : 'Saved locally (cloud sync activates once deployed to Netlify)'
                );
              }}
              className="w-full rounded-full border border-black/10 bg-[#F4F5F4] py-2.5 text-xs font-extrabold text-[#111312] transition hover:bg-[#153D2A] hover:text-white"
            >
              Sync 5 Slots to Live App Cloud
            </button>
          </div>

          {/* Orders Log */}
          <div className="rounded-[28px] bg-white p-5 shadow-soft">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-[#153D2A]" />
                <h3 className="text-sm font-extrabold text-[#111312]">Recent WhatsApp Orders</h3>
              </div>
              <span className="rounded-full bg-[#F4F5F4] px-2.5 py-0.5 text-[11px] font-bold text-[#6E7370]">
                {orders.length}
              </span>
            </div>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-black/5 bg-[#F4F5F4] p-3 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-[#111312]">
                    <span>
                      {order.id} • {order.customerName}
                    </span>
                    <span className="tabular-nums text-[#153D2A]">
                      {formatMoney(order.totalINR, order.totalUSD, order.currency)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#6E7370]">
                    {order.items.map((i) => `${i.quantity}x ${i.title}`).join(', ')}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#6E7370]">
                    <span>{formatRelativeTime(order.createdAt)}</span>
                    {order.whatsappUrl && (
                      <a
                        href={order.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#153D2A] hover:underline"
                      >
                        <span>Re-open WhatsApp</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: 5 Product Slot Editor */}
        <div className={`rounded-[28px] bg-white p-5 shadow-soft ${phonePreview ? '' : 'lg:col-span-7'}`}>
          <div className="mb-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
              Replace Reference Products Anytime
            </p>
            <h3 className="font-display text-2xl font-extrabold uppercase text-[#111312]">
              Select Slot to Edit (1 – 5)
            </h3>
          </div>

          {/* 5 Slot Selector Pills */}
          <div className="mb-5 grid grid-cols-5 gap-2">
            {products.map((slot) => {
              const selected = slot.slotNumber === activeSlot.slotNumber;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotNum(slot.slotNumber)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2 text-center transition ${
                    selected
                      ? 'border-[#111312] bg-[#111312] text-white shadow-sm'
                      : 'border-black/10 bg-[#F4F5F4] text-[#111312] hover:bg-white'
                  }`}
                >
                  <img
                    src={slot.image}
                    alt={slot.name}
                    className="h-10 w-10 rounded-xl object-cover"
                  />
                  <span className="text-[11px] font-extrabold">Slot 0{slot.slotNumber}</span>
                </button>
              );
            })}
          </div>

          {/* Slot Form */}
          {activeSlot && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#F4F5F4] p-3.5">
                <img
                  src={activeSlot.image}
                  alt={activeSlot.name}
                  className="h-16 w-16 rounded-2xl object-cover shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#6E7370]">
                    Editing Slot 0{activeSlot.slotNumber}
                  </p>
                  <p className="truncate font-display text-2xl font-extrabold uppercase text-[#111312]">
                    {activeSlot.name}
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111312] px-4 py-2 text-xs font-bold text-white hover:bg-black">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={activeSlot.name}
                    onChange={(e) =>
                      onUpdateSlot(activeSlot.slotNumber, {
                        name: e.target.value,
                        watermarkText: e.target.value.toUpperCase()
                      })
                    }
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Weight / Variant
                  </label>
                  <input
                    type="text"
                    value={activeSlot.weight}
                    onChange={(e) => onUpdateSlot(activeSlot.slotNumber, { weight: e.target.value })}
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={activeSlot.priceINR}
                    onChange={(e) =>
                      onUpdateSlot(activeSlot.slotNumber, {
                        priceINR: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Price ($ USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.25"
                    value={activeSlot.priceUSD}
                    onChange={(e) =>
                      onUpdateSlot(activeSlot.slotNumber, {
                        priceUSD: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Category
                  </label>
                  <input
                    type="text"
                    value={activeSlot.category}
                    onChange={(e) =>
                      onUpdateSlot(activeSlot.slotNumber, { category: e.target.value })
                    }
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={activeSlot.stock}
                    onChange={(e) =>
                      onUpdateSlot(activeSlot.slotNumber, {
                        stock: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Tagline
                </label>
                <input
                  type="text"
                  value={activeSlot.tagline}
                  onChange={(e) => onUpdateSlot(activeSlot.slotNumber, { tagline: e.target.value })}
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={activeSlot.description}
                  onChange={(e) =>
                    onUpdateSlot(activeSlot.slotNumber, { description: e.target.value })
                  }
                  className="w-full resize-none rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                  Card Theme Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = activeSlot.themeBg === preset.bg;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          onUpdateSlot(activeSlot.slotNumber, {
                            themeBg: preset.bg,
                            themeBgDeep: preset.deep
                          })
                        }
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                          isSelected
                            ? 'border-[#111312] bg-[#111312] text-white'
                            : 'border-black/10 bg-[#F4F5F4] text-[#111312]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: preset.bg }}
                        />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
