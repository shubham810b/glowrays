import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Plus,
  Gift,
  ShoppingBag,
  Star,
  Sparkles,
  Check,
  MessageCircle,
  BellRing
} from 'lucide-react';
import { AppTab, CurrencyCode, NotificationScheduleConfig, OrderActivity, ProductSlot } from '../types';
import { formatMoney, formatRelativeTime } from '../utils/format';
import { formatTime12 } from '../utils/notifications';

interface HomeViewProps {
  brandName: string;
  clubTag: string;
  products: ProductSlot[];
  currency: CurrencyCode;
  cartCount: number;
  cartQuantities: Record<string, number>;
  orders: OrderActivity[];
  notificationConfig: NotificationScheduleConfig;
  notificationsGranted: boolean;
  onEnableNotifications: () => void;
  onAddToCart: (product: ProductSlot) => void;
  onSelectProduct: (product: ProductSlot) => void;
  onNavigate: (tab: AppTab) => void;
  onOpenCart: () => void;
  phonePreview: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  brandName,
  clubTag,
  products,
  currency,
  cartCount,
  cartQuantities,
  orders,
  notificationConfig,
  notificationsGranted,
  onEnableNotifications,
  onAddToCart,
  onSelectProduct,
  onNavigate,
  onOpenCart,
  phonePreview
}) => {
  const activeProducts = products.filter((p) => p.isActive);
  const heroPool = activeProducts.length > 0 ? activeProducts : products;
  const [heroIdx, setHeroIdx] = useState(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const safeIdx = heroIdx % heroPool.length;
  const heroProduct = heroPool[safeIdx];
  const heroInCart = cartQuantities[heroProduct.id] ?? 0;
  const latestOrder = orders[0];

  const handleQuickAdd = (product: ProductSlot) => {
    onAddToCart(product);
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId((cur) => (cur === product.id ? null : cur)), 1100);
  };

  return (
    <div className={phonePreview ? 'space-y-4' : 'grid grid-cols-1 gap-6 lg:grid-cols-12'}>
      {/* Left / Primary Hero Column (mirrors Screen 1 of the reel) */}
      <section className={phonePreview ? '' : 'lg:col-span-6'}>
        <div
          className="relative overflow-hidden rounded-[32px] p-6 text-white shadow-card transition-all duration-300"
          style={{
            background: `linear-gradient(165deg, ${heroProduct.themeBg} 0%, ${heroProduct.themeBgDeep} 100%)`
          }}
        >
          {/* Top bar inside Hero */}
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-widest text-white/70">
                {clubTag}
              </p>
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
                {brandName}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                <span>See all 5</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Giant background watermark text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-14 select-none text-center font-display text-[68px] font-extrabold uppercase leading-[0.86] text-white/10 sm:text-[82px]"
          >
            {heroProduct.watermarkText}
          </div>

          {/* Studio Product Image */}
          <div className="relative z-10 mx-auto my-4 flex flex-col items-center">
            <div
              onClick={() => onSelectProduct(heroProduct)}
              className="group relative cursor-pointer overflow-hidden rounded-[26px] border border-white/15 bg-black/15 shadow-2xl transition duration-300 hover:scale-[1.02]"
            >
              <img
                src={heroProduct.image}
                alt={heroProduct.name}
                className="h-52 w-52 object-cover sm:h-60 sm:w-60"
              />
              <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                Slot 0{heroProduct.slotNumber}
              </span>
            </div>

            <h2 className="mt-4 text-center font-display text-3xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-4xl">
              {heroProduct.name}, {heroProduct.weight}
            </h2>
            <p className="mt-1.5 max-w-xs text-center text-xs text-white/75">{heroProduct.tagline}</p>

            {/* Floating White Price Pill + Quick Add */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <span className="rounded-full bg-white px-5 py-2 text-sm font-extrabold text-[#111312] shadow-md tabular-nums">
                {formatMoney(heroProduct.priceINR, heroProduct.priceUSD, currency)}
              </span>

              <button
                type="button"
                onClick={() => handleQuickAdd(heroProduct)}
                className="inline-flex items-center gap-2 rounded-full bg-[#111312] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-black active:scale-95"
              >
                {justAddedId === heroProduct.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add to Cart</span>
                  </>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    heroInCart > 0
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : 'bg-white/15 text-white/75'
                  }`}
                >
                  {heroInCart} in cart
                </span>
              </button>
            </div>
          </div>

          {/* Hero Slot Switcher Dots */}
          <div className="relative z-10 mt-3 flex items-center justify-between pt-2">
            <button
              type="button"
              aria-label="Previous featured slot"
              onClick={() => setHeroIdx((i) => (i - 1 + heroPool.length) % heroPool.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {heroPool.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`View Slot ${p.slotNumber}`}
                  onClick={() => setHeroIdx(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === safeIdx ? 'w-6 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next featured slot"
              onClick={() => setHeroIdx((i) => (i + 1) % heroPool.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Right / Store Slots, Dual Action Pills & Last Activity Column */}
      <section className={`space-y-4 ${phonePreview ? '' : 'lg:col-span-6'}`}>
        {/* 5 Product Slots Quick Pills (matching the white pill row below the hero in Screen 1) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
              5 Reference Product Slots
            </span>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-semibold text-[#153D2A] hover:underline"
            >
              Edit slots
            </button>
          </div>

          <div className="space-y-2">
            {products.map((product) => {
              const added = justAddedId === product.id;
              const inCartQty = cartQuantities[product.id] ?? 0;
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-[24px] bg-white p-2.5 pr-3 shadow-soft transition hover:shadow-card"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-black/5">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[#F4F5F4] px-1.5 py-0.5 text-[10px] font-bold text-[#6E7370]">
                          S{product.slotNumber}
                        </span>
                        <p className="truncate text-sm font-semibold text-[#111312]">
                          {product.name}, {product.weight}
                        </p>
                      </div>
                      <p className="truncate text-[11px] text-[#6E7370]">{product.category}</p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-bold text-[#111312] tabular-nums">
                      {formatMoney(product.priceINR, product.priceUSD, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition active:scale-95 tabular-nums ${
                        added
                          ? 'bg-emerald-600 text-white'
                          : inCartQty > 0
                            ? 'bg-[#153D2A] text-white hover:bg-[#0D2B1D]'
                            : 'bg-[#F4F5F4] text-[#111312] hover:bg-[#153D2A] hover:text-white'
                      }`}
                    >
                      {added
                        ? `Added (${inCartQty})`
                        : inCartQty > 0
                          ? `+ Cart (${inCartQty})`
                          : '+ Cart'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Open ${product.name}`}
                      onClick={() => onSelectProduct(product)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111312] text-white transition hover:bg-[#2a2e2c]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dual Pill Action Row (Screen 1 signature: black pill + white pill) */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={cartCount > 0 ? onOpenCart : () => handleQuickAdd(heroProduct)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111312] px-4 py-3.5 text-xs font-bold text-white shadow-soft transition hover:bg-[#252826] active:scale-[0.99]"
          >
            {cartCount > 0 ? (
              <>
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <span>Buy Now ({cartCount})</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('bundle')}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-4 py-3.5 text-xs font-bold text-[#111312] shadow-soft transition hover:bg-[#F8F9F8] active:scale-[0.99]"
          >
            <Gift className="h-4 w-4 text-[#153D2A]" />
            <span>Create bundle</span>
          </button>
        </div>

        {/* Daily 10 AM Buy Alert Banner */}
        <div className="flex items-center justify-between gap-3 rounded-[24px] border border-black/5 bg-white px-4 py-3 shadow-soft">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                notificationsGranted && notificationConfig.enabled
                  ? 'bg-emerald-100 text-[#153D2A]'
                  : 'bg-amber-100 text-[#A93C11]'
              }`}
            >
              <BellRing className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-[#111312]">
                Daily {formatTime12(notificationConfig.time24)} Buy Reminder
              </p>
              <p className="truncate text-[11px] text-[#6E7370]">
                {notificationsGranted && notificationConfig.enabled
                  ? 'Auto push active — tap Admin to customize or test'
                  : 'Enable automatic morning Buy Now push alerts'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={
              notificationsGranted && notificationConfig.enabled
                ? () => onNavigate('admin')
                : onEnableNotifications
            }
            className="shrink-0 rounded-full bg-[#153D2A] px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-[#0D2B1D]"
          >
            {notificationsGranted && notificationConfig.enabled ? 'Settings' : 'Enable'}
          </button>
        </div>

        {/* LAST ACTIVITY 2-Column Section (faithful to Screen 1) */}
        <div className="pt-1">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-wide text-[#111312]">
              Last Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-semibold text-[#6E7370] hover:text-[#111312]"
            >
              See all
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Left Activity Card: Latest WhatsApp Order */}
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="flex flex-col justify-between rounded-[26px] bg-white p-4 text-left shadow-soft transition hover:shadow-card"
            >
              <div className="flex w-full items-start justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#153D2A] text-white">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-medium text-[#6E7370]">
                  {latestOrder ? formatRelativeTime(latestOrder.createdAt) : 'Just now'}
                </span>
              </div>

              <div className="my-3">
                <p className="text-sm font-bold text-[#111312]">New order</p>
                <p className="text-xs text-[#6E7370]">
                  {latestOrder
                    ? `${latestOrder.items.reduce((s, i) => s + i.quantity, 0)} items • WhatsApp`
                    : '2 items • Paid'}
                </p>
              </div>

              <div className="w-full rounded-full bg-[#F4F5F4] py-2 text-center text-sm font-extrabold text-[#111312] tabular-nums">
                {latestOrder
                  ? formatMoney(latestOrder.totalINR, latestOrder.totalUSD, currency)
                  : formatMoney(848, 10.5, currency)}
              </div>
            </button>

            {/* Right Activity Card: Latest Review */}
            <button
              type="button"
              onClick={() => onSelectProduct(products[1] || heroProduct)}
              className="flex flex-col justify-between rounded-[26px] bg-white p-4 text-left shadow-soft transition hover:shadow-card"
            >
              <div className="flex w-full items-start justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#A93C11] text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-medium text-[#6E7370]">35 min ago</span>
              </div>

              <div className="my-3">
                <p className="text-sm font-bold text-[#111312]">New review</p>
                <p className="truncate text-xs text-[#6E7370]">
                  {products[1]?.name ?? 'Mango Chili Gummies'}
                </p>
              </div>

              <div className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#F4F5F4] py-2 text-sm font-extrabold text-[#111312] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>5 / 5</span>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
