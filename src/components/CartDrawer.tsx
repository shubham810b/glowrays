import React, { useMemo, useState } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  ShoppingBag,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  Eye
} from 'lucide-react';
import {
  CartItem,
  CurrencyCode,
  CustomerCheckoutInfo,
  OrderActivity,
  StoreSettings
} from '../types';
import { formatMoney } from '../utils/format';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  settings: StoreSettings;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceWhatsAppOrder: (order: OrderActivity) => void;
  onOpenAdminSettings: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  currency,
  settings,
  onUpdateQty,
  onRemoveItem,
  onPlaceWhatsAppOrder,
  onOpenAdminSettings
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

  const totalINR = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPriceINR * i.quantity, 0),
    [items]
  );
  const totalUSD = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPriceUSD * i.quantity, 0),
    [items]
  );

  const draftPreview = useMemo(() => {
    const orderId = '#GLW-PREVIEW';
    return buildWhatsAppOrderMessage({
      orderId,
      brandName: settings.brandName,
      items,
      currency,
      customer
    }).message;
  }, [settings.brandName, items, currency, customer]);

  if (!isOpen) return null;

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

    // Trigger WhatsApp window/deep link
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback ignored
    }
  };

  const resetAndClose = () => {
    setCompletedOrder(null);
    setValidationError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-[#F4F5F4] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#153D2A] text-white">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase leading-none text-[#111312]">
                {completedOrder ? 'Order Ready' : 'Your Cart'}
              </h2>
              <p className="text-[11px] font-medium text-[#6E7370]">
                Direct WhatsApp Checkout • {settings.brandName}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close cart"
            onClick={resetAndClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F5F4] text-[#111312] transition hover:bg-black/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {!settings.whatsappConfigured && (
            <div className="flex items-start gap-2.5 rounded-[22px] border border-amber-300/70 bg-amber-50 p-3.5 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="flex-1">
                <p className="font-bold">Admin WhatsApp is using demo placeholder (+{settings.adminWhatsApp})</p>
                <p className="mt-0.5 text-[11px] text-amber-800">
                  Update your real admin WhatsApp number in Admin Slots so customer orders go directly to your chat.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetAndClose();
                    onOpenAdminSettings();
                  }}
                  className="mt-1.5 font-bold text-[#153D2A] underline"
                >
                  Set Admin WhatsApp Number →
                </button>
              </div>
            </div>
          )}

          {completedOrder ? (
            /* Post-checkout Receipt Screen */
            <div className="space-y-4">
              <div className="rounded-[28px] bg-[#153D2A] p-5 text-white shadow-card">
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                  Order {completedOrder.id} Logged
                </p>
                <h3 className="mt-1 font-display text-3xl font-extrabold uppercase">
                  Send to Admin WhatsApp
                </h3>
                <p className="mt-1.5 text-xs text-white/80">
                  WhatsApp was launched with your complete cart summary. If it did not open automatically, tap the button below.
                </p>

                <div className="mt-4 space-y-2.5">
                  <a
                    href={completedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-extrabold text-[#111312] shadow-md transition hover:bg-[#F4F5F4]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#153D2A]" />
                    <span>Open WhatsApp Now</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyText(completedOrder.messagePreview)}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? 'Order Text Copied!' : 'Copy WhatsApp Message'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-[24px] bg-white p-4 shadow-soft">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                  Formatted Order Sent
                </p>
                <pre className="whitespace-pre-wrap rounded-2xl bg-[#F4F5F4] p-3 font-sans text-xs leading-relaxed text-[#111312]">
                  {completedOrder.messagePreview}
                </pre>
              </div>
            </div>
          ) : items.length === 0 ? (
            /* Empty Cart */
            <div className="flex flex-col items-center justify-center rounded-[28px] bg-white px-6 py-12 text-center shadow-soft">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F5F4] text-[#6E7370]">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-extrabold uppercase text-[#111312]">
                Your Cart is Empty
              </h3>
              <p className="mt-1 text-xs text-[#6E7370]">
                Add any of the 5 product slots or build a custom discounted bundle to order via WhatsApp.
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-5 rounded-full bg-[#111312] px-6 py-2.5 text-xs font-bold text-white"
              >
                Browse Products
              </button>
            </div>
          ) : (
            /* Active Cart Items + Checkout Form */
            <form id="whatsapp-checkout-form" onSubmit={handleBuyNow} className="space-y-4">
              {/* Item List */}
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-[24px] bg-white p-3 shadow-soft"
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

              {/* Customer Details for WhatsApp Dispatch */}
              <div className="space-y-3 rounded-[26px] bg-white p-4 shadow-soft">
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                  Delivery Details for WhatsApp Order
                </h3>

                <div className="space-y-2.5">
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
                </div>

                {validationError && (
                  <p className="text-xs font-semibold text-red-600">{validationError}</p>
                )}

                <button
                  type="button"
                  onClick={() => setShowMessagePreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#153D2A] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{showMessagePreview ? 'Hide' : 'Preview'} WhatsApp message</span>
                </button>

                {showMessagePreview && (
                  <pre className="whitespace-pre-wrap rounded-2xl bg-[#F4F5F4] p-3 font-sans text-[11px] leading-relaxed text-[#111312]">
                    {draftPreview}
                  </pre>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Sticky Footer Total & Buy Now CTA */}
        {!completedOrder && items.length > 0 && (
          <div className="border-t border-black/5 bg-white p-4 shadow-soft sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6E7370]">
                Total ({items.reduce((s, i) => s + i.quantity, 0)} items)
              </span>
              <span className="font-display text-3xl font-extrabold text-[#111312] tabular-nums">
                {formatMoney(totalINR, totalUSD, currency)}
              </span>
            </div>

            <button
              type="submit"
              form="whatsapp-checkout-form"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#153D2A] py-3.5 text-xs font-extrabold text-white shadow-card transition hover:bg-[#0E2B1D] active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Buy Now • Send Order to Admin WhatsApp</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
