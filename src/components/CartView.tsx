import React, { useMemo, useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  ShoppingBag,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  Eye,
  BellRing,
  Send,
  PackageCheck,
  Settings2,
  ChevronDown,
  ChevronUp,
  Gift
} from 'lucide-react';
import {
  AppTab,
  CartItem,
  CurrencyCode,
  CustomerCheckoutInfo,
  NotificationScheduleConfig,
  NotificationTargetAction,
  OrderActivity,
  StoreSettings
} from '../types';
import { formatMoney, formatRelativeTime } from '../utils/format';
import { formatTime12, getNextScheduledLabel } from '../utils/notifications';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp';

interface CartViewProps {
  items: CartItem[];
  currency: CurrencyCode;
  settings: StoreSettings;
  orders: OrderActivity[];
  notificationConfig: NotificationScheduleConfig;
  notificationsGranted: boolean;
  phonePreview: boolean;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceWhatsAppOrder: (order: OrderActivity) => void;
  onUpdateSettings: (updated: Partial<StoreSettings>) => void;
  onUpdateNotificationConfig: (updated: Partial<NotificationScheduleConfig>) => void;
  onEnableNotifications: () => Promise<void>;
  onTestPushNow: () => Promise<boolean>;
  onNavigate: (tab: AppTab) => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  currency,
  settings,
  orders,
  notificationConfig,
  notificationsGranted,
  phonePreview,
  onUpdateQty,
  onRemoveItem,
  onPlaceWhatsAppOrder,
  onUpdateSettings,
  onUpdateNotificationConfig,
  onEnableNotifications,
  onTestPushNow,
  onNavigate
}) => {
  const [customer, setCustomer] = useState<CustomerCheckoutInfo>({
    name: '',
    phone: '',
    address: '',
    notes: ''
  });
  const [validationError, setValidationError] = useState('');
  const [showMessagePreview, setShowMessagePreview] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderActivity | null>(null);
  const [copied, setCopied] = useState(false);

  // Important controls moved from the former Admin section
  const [showWhatsAppConfig, setShowWhatsAppConfig] = useState(false);
  const [whatsappInput, setWhatsappInput] = useState(settings.adminWhatsApp);
  const [notifExpanded, setNotifExpanded] = useState(false);
  const [notifTitle, setNotifTitle] = useState(notificationConfig.title);
  const [notifBody, setNotifBody] = useState(notificationConfig.body);
  const [notifTime, setNotifTime] = useState(notificationConfig.time24);
  const [notifTarget, setNotifTarget] = useState<NotificationTargetAction>(
    notificationConfig.targetAction
  );
  const [notifEnabled, setNotifEnabled] = useState(notificationConfig.enabled);
  const [savedToast, setSavedToast] = useState('');

  const flashToast = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(''), 2200);
  };

  const totalINR = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPriceINR * i.quantity, 0),
    [items]
  );
  const totalUSD = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPriceUSD * i.quantity, 0),
    [items]
  );

  const draftPreview = useMemo(() => {
    return buildWhatsAppOrderMessage({
      orderId: '#GLW-PREVIEW',
      brandName: settings.brandName,
      items,
      currency,
      customer
    }).message;
  }, [settings.brandName, items, currency, customer]);

  const handleBuyNow = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!customer.name.trim() || !customer.address.trim()) {
      setValidationError('Please enter your name and delivery address before placing the order.');
      return;
    }

    setValidationError('');
    const orderId = `#GLW-${Math.floor(1000 + Math.random() * 9000)}`;
    const { message, totalINR: sumINR, totalUSD: sumUSD } = buildWhatsAppOrderMessage({
      orderId,
      brandName: settings.brandName,
      items,
      currency,
      customer
    });
    const whatsappUrl = buildWhatsAppUrl(settings.adminWhatsApp, message);

    const newOrder: OrderActivity = {
      id: orderId,
      customerName: customer.name.trim(),
      customerPhone: customer.phone.trim(),
      customerAddress: customer.address.trim(),
      notes: customer.notes.trim(),
      items: [...items],
      totalINR: sumINR,
      totalUSD: sumUSD,
      currency,
      createdAt: new Date().toISOString(),
      whatsappUrl,
      messagePreview: message
    };

    onPlaceWhatsAppOrder(newOrder);
    setCompletedOrder(newOrder);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSaveWhatsAppNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = whatsappInput.replace(/\D/g, '');
    onUpdateSettings({
      adminWhatsApp: cleaned || '919876543210',
      whatsappConfigured: cleaned.length >= 10
    });
    flashToast('WhatsApp order number updated!');
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
            Direct WhatsApp Checkout
          </span>
          <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#111312]">
            Your Cart &amp; Orders
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              <Check className="h-3.5 w-3.5" />
              <span>{savedToast}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowWhatsAppConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs font-bold text-[#111312] shadow-sm transition hover:bg-[#F8F9F8]"
          >
            <Settings2 className="h-3.5 w-3.5 text-[#153D2A]" />
            <span>WhatsApp Settings</span>
          </button>
        </div>
      </div>

      {/* Collapsible WhatsApp Target Config (Important setting moved from Admin) */}
      {showWhatsAppConfig && (
        <form
          onSubmit={handleSaveWhatsAppNumber}
          className="rounded-[26px] border border-black/5 bg-white p-4 shadow-soft sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#111312]">
                Receiving WhatsApp Number
              </h3>
              <p className="text-[11px] text-[#6E7370]">
                All &ldquo;Buy Now&rdquo; orders go directly to this WhatsApp chat (include country code, e.g. 919876543210).
              </p>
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

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
              placeholder="e.g. 919876543210"
              className="min-w-[200px] flex-1 rounded-full border border-black/10 bg-[#F4F5F4] px-4 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
            />
            <button
              type="submit"
              className="rounded-full bg-[#111312] px-5 py-2 text-xs font-extrabold text-white transition hover:bg-black"
            >
              Save Number
            </button>
          </div>
        </form>
      )}

      {!settings.whatsappConfigured && !showWhatsAppConfig && (
        <div className="flex items-start gap-2.5 rounded-[22px] border border-amber-300/70 bg-amber-50 p-3.5 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
            <p>
              <strong>Demo WhatsApp active (+{settings.adminWhatsApp}):</strong> Update your own WhatsApp number in{' '}
              <button
                type="button"
                onClick={() => setShowWhatsAppConfig(true)}
                className="font-extrabold text-[#153D2A] underline"
              >
                WhatsApp Settings
              </button>{' '}
              before sharing with customers.
            </p>
          </div>
        </div>
      )}

      <div className={phonePreview ? 'space-y-5' : 'grid grid-cols-1 gap-6 lg:grid-cols-12'}>
        {/* Left Column: Active Cart Items + WhatsApp Checkout */}
        <div className={`space-y-4 ${phonePreview ? '' : 'lg:col-span-7'}`}>
          {completedOrder ? (
            <div className="space-y-4">
              <div className="rounded-[28px] bg-[#153D2A] p-5 text-white shadow-card sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                      Order {completedOrder.id} Logged
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold uppercase">
                      Send to Admin WhatsApp
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompletedOrder(null)}
                    className="rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/25"
                  >
                    New Order
                  </button>
                </div>

                <p className="mt-1.5 text-xs text-white/80">
                  WhatsApp was launched with your complete cart summary. If it did not open automatically, tap below.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={completedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-extrabold text-[#111312] shadow-md transition hover:bg-[#F4F5F4]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#153D2A]" />
                    <span>Open WhatsApp Now</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyText(completedOrder.messagePreview)}
                    className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3.5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-300" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    <span>{copied ? 'Order Text Copied!' : 'Copy WhatsApp Message'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-[26px] bg-white p-4 shadow-soft">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                  Formatted Order Sent
                </p>
                <pre className="whitespace-pre-wrap rounded-2xl bg-[#F4F5F4] p-3 font-sans text-xs leading-relaxed text-[#111312]">
                  {completedOrder.messagePreview}
                </pre>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[28px] bg-white px-6 py-12 text-center shadow-soft">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F5F4] text-[#6E7370]">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-extrabold uppercase text-[#111312]">
                Your Cart is Empty
              </h3>
              <p className="mt-1 max-w-xs text-xs text-[#6E7370]">
                Add any of the 5 products or build a discounted snack bundle to order via WhatsApp.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="rounded-full bg-[#111312] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Browse 5 Products
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('bundle')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F4F5F4] px-5 py-2.5 text-xs font-bold text-[#111312]"
                >
                  <Gift className="h-3.5 w-3.5 text-[#153D2A]" />
                  <span>Create Bundle</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBuyNow} className="space-y-4">
              {/* Item List */}
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-[24px] bg-white p-3.5 shadow-soft"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#111312]">{item.title}</p>
                      <p className="truncate text-[11px] text-[#6E7370]">
                        {item.slotNumber ? `Slot 0${item.slotNumber} • ` : ''}
                        {item.subtitle}
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-[#153D2A] tabular-nums">
                        {formatMoney(
                          item.unitPriceINR * item.quantity,
                          item.unitPriceUSD * item.quantity,
                          currency
                        )}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => onRemoveItem(item.id)}
                        className="text-[#6E7370] transition hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center gap-1.5 rounded-full bg-[#F4F5F4] p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#111312] shadow-sm"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-4 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111312] text-white shadow-sm"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Details & Buy Now CTA */}
              <div className="space-y-3 rounded-[28px] bg-white p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                    Delivery Details for WhatsApp Order
                  </h3>
                  <span className="font-display text-2xl font-extrabold text-[#111312] tabular-nums">
                    {formatMoney(totalINR, totalUSD, currency)}
                  </span>
                </div>

                <div className={`grid gap-2.5 ${phonePreview ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                  <input
                    type="text"
                    placeholder="Your Full Name *"
                    value={customer.name}
                    onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  />
                  <input
                    type="tel"
                    placeholder="Your Mobile / WhatsApp Number"
                    value={customer.phone}
                    onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Delivery Address, Landmark & Pincode *"
                  value={customer.address}
                  onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                  className="w-full resize-none rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />

                <input
                  type="text"
                  placeholder="Optional Note (e.g. Call before delivery)"
                  value={customer.notes}
                  onChange={(e) => setCustomer((c) => ({ ...c, notes: e.target.value }))}
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2.5 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />

                {validationError && (
                  <p className="text-xs font-semibold text-red-600">{validationError}</p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowMessagePreview((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#153D2A] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{showMessagePreview ? 'Hide' : 'Preview'} WhatsApp message</span>
                  </button>
                  <span className="text-[11px] font-semibold text-[#6E7370]">
                    {items.reduce((s, i) => s + i.quantity, 0)} items
                  </span>
                </div>

                {showMessagePreview && (
                  <pre className="whitespace-pre-wrap rounded-2xl bg-[#F4F5F4] p-3 font-sans text-[11px] leading-relaxed text-[#111312]">
                    {draftPreview}
                  </pre>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#153D2A] py-3.5 text-xs font-extrabold text-white shadow-card transition hover:bg-[#0E2B1D] active:scale-[0.99]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Buy Now • Send Order to Admin WhatsApp</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Important Features Moved From Admin (Recent Orders + 10:00 AM Reminders) */}
        <div className={`space-y-4 ${phonePreview ? '' : 'lg:col-span-5'}`}>
          {/* Recent WhatsApp Orders */}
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

          {/* Daily 10:00 AM Buy Reminder (Moved from Admin) */}
          <div className="rounded-[28px] bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#A93C11] text-white">
                  <BellRing className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#111312]">
                    Daily {formatTime12(notifTime || '10:00')} Buy Reminder
                  </h3>
                  <p className="text-[11px] text-[#6E7370]">
                    Next: {getNextScheduledLabel(notifTime || '10:00')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNotifExpanded((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F4] px-3 py-1.5 text-[11px] font-bold text-[#111312]"
              >
                <span>{notifExpanded ? 'Hide' : 'Customize'}</span>
                {notifExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onEnableNotifications();
                  flashToast('10:00 AM buy reminders enabled!');
                }}
                className="flex-1 rounded-full bg-[#111312] py-2.5 text-xs font-extrabold text-white transition hover:bg-black"
              >
                {notificationsGranted && notificationConfig.enabled
                  ? '10:00 AM Active ✓'
                  : 'Enable 10 AM Alert'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const sent = await onTestPushNow();
                  flashToast(
                    sent
                      ? 'Test notification pushed!'
                      : 'Allow browser notifications when prompted'
                  );
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#153D2A] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#0D2B1D]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Test Push</span>
              </button>
            </div>

            {notifExpanded && (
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
                  flashToast(`Daily ${formatTime12(notifTime || '10:00')} alert saved!`);
                }}
                className="mt-4 space-y-2.5 border-t border-black/5 pt-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E7370]">
                    Auto Daily Push
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifEnabled((v) => !v)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      notifEnabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#F4F5F4] text-[#6E7370]'
                    }`}
                  >
                    {notifEnabled ? 'Auto ON' : 'Paused'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    value={notifTime}
                    onChange={(e) => setNotifTime(e.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white tabular-nums"
                  />
                  <select
                    value={notifTarget}
                    onChange={(e) => setNotifTarget(e.target.value as NotificationTargetAction)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                  >
                    <option value="cart">Open Cart / Buy Now</option>
                    <option value="bundle">Open Create Bundle</option>
                    <option value="home">Open Home</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="Notification Title"
                  className="w-full rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2 text-xs font-bold text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />

                <textarea
                  rows={2}
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  placeholder="Buy Reminder Message"
                  className="w-full resize-none rounded-2xl border border-black/10 bg-[#F4F5F4] px-3.5 py-2 text-xs font-medium text-[#111312] outline-none focus:border-[#153D2A] focus:bg-white"
                />

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#111312] py-2.5 text-xs font-extrabold text-white transition hover:bg-black"
                >
                  Save Schedule
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
