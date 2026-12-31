import React, { useState } from 'react';
import {
  Plus,
  Check,
  ArrowUpRight,
  X,
  ArrowLeft,
  Pencil,
  Minus,
  MessageCircle,
  ShoppingBag
} from 'lucide-react';
import { CurrencyCode, ProductSlot } from '../types';
import { formatMoney } from '../utils/format';

interface ProductsViewProps {
  products: ProductSlot[];
  currency: CurrencyCode;
  cartQuantities: Record<string, number>;
  selectedProduct: ProductSlot | null;
  onSelectProduct: (product: ProductSlot | null) => void;
  onAddToCart: (product: ProductSlot, qty?: number) => void;
  onBuyNowSingle: (product: ProductSlot, qty?: number) => void;
  onEditInAdmin: (slotNumber: number) => void;
  phonePreview: boolean;
}

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_LABELS = ['1 Dec', '2 Dec', '3 Dec', '4 Dec', '5 Dec', '6 Dec', '7 Dec', '8 Dec', '9 Dec'];

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  currency,
  cartQuantities,
  selectedProduct,
  onSelectProduct,
  onAddToCart,
  onBuyNowSingle,
  onEditInAdmin,
  phonePreview
}) => {
  const [addedId, setAddedId] = useState<string | null>(null);
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});
  const [detailQty, setDetailQty] = useState(1);
  const [chartRange, setChartRange] = useState<'week' | 'month'>('month');
  const [activeBarIdx, setActiveBarIdx] = useState<number>(6);

  const getCardQty = (id: string) => cardQuantities[id] ?? 1;

  const adjustCardQty = (id: string, delta: number) => {
    setCardQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] ?? 1) + delta)
    }));
  };

  const handleAdd = (product: ProductSlot, qty = 1) => {
    onAddToCart(product, qty);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId((c) => (c === product.id ? null : c)), 1100);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
            Glowrays Catalog
          </span>
          <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#111312]">
            5 Product Slots
          </h2>
        </div>
        <p className="text-xs font-medium text-[#6E7370]">
          Tap any product to view its full-theme card, sales analytics & instant buy.
        </p>
      </div>

      {/* 5-Slot Product Grid */}
      <div
        className={`grid gap-4 ${
          phonePreview ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {products.map((product) => {
          const isAdded = addedId === product.id;
          const cardQty = getCardQty(product.id);
          const inCartQty = cartQuantities[product.id] ?? 0;
          return (
            <article
              key={product.id}
              className="group flex flex-col justify-between overflow-hidden rounded-[28px] bg-white p-3.5 shadow-soft transition hover:shadow-card"
            >
              {/* Colored Visual Stage */}
              <div
                onClick={() => {
                  setDetailQty(cardQty);
                  setActiveBarIdx(chartRange === 'month' ? 6 : 4);
                  onSelectProduct(product);
                }}
                className="relative cursor-pointer overflow-hidden rounded-[22px] p-4 text-white"
                style={{
                  background: `linear-gradient(155deg, ${product.themeBg} 0%, ${product.themeBgDeep} 100%)`
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                    Slot 0{product.slotNumber}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#111312]">
                    {product.badge}
                  </span>
                </div>

                <div className="my-3 flex justify-center">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-44 w-44 rounded-2xl object-cover shadow-xl transition duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#111312] tabular-nums">
                    {formatMoney(product.priceINR, product.priceUSD, currency)}
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition group-hover:bg-white group-hover:text-[#111312]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="mt-3.5 flex flex-1 flex-col justify-between px-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-extrabold uppercase leading-tight text-[#111312]">
                      {product.name}
                    </h3>
                    <span className="shrink-0 text-xs font-semibold text-[#6E7370]">
                      {product.weight}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="line-clamp-2 text-xs text-[#6E7370]">{product.tagline}</p>
                    {inCartQty > 0 && (
                      <span className="shrink-0 rounded-full bg-[#153D2A]/10 px-2 py-0.5 text-[10px] font-bold text-[#153D2A] tabular-nums">
                        In Cart: {inCartQty}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {/* Minus (-) on left, Add to Cart in center, Plus (+) on right */}
                  <div className="flex items-center gap-1.5 rounded-full bg-[#111312] p-1 text-white shadow-soft">
                    <button
                      type="button"
                      aria-label={`Decrease quantity for ${product.name}`}
                      onClick={() => adjustCardQty(product.id, -1)}
                      disabled={cardQty <= 1}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAdd(product, cardQty)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-bold transition active:scale-95 ${
                        isAdded ? 'bg-emerald-600 text-white' : 'text-white hover:bg-white/10'
                      }`}
                    >
                      {isAdded ? (
                        <Check className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="whitespace-nowrap">
                        {isAdded ? `Added ${cardQty}!` : `Add (${cardQty})`}
                      </span>
                      <span
                        className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                          inCartQty > 0
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'bg-white/10 text-white/70'
                        }`}
                      >
                        {inCartQty} in cart
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Increase quantity for ${product.name}`}
                      onClick={() => adjustCardQty(product.id, 1)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#111312] transition hover:bg-white/90"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBuyNowSingle(product, cardQty)}
                    className="w-full rounded-full border border-black/10 bg-[#F4F5F4] py-2.5 text-xs font-bold text-[#111312] transition hover:bg-[#153D2A] hover:text-white"
                  >
                    Buy Now ({cardQty}) • WhatsApp
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Screen 2 Full-Color Product Detail Modal (faithful to Mango Chili Gummies screen in reel) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => onSelectProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[34px] p-5 text-white shadow-2xl"
            style={{
              background: `linear-gradient(170deg, ${selectedProduct.themeBg} 0%, ${selectedProduct.themeBgDeep} 100%)`
            }}
          >
            {/* Top Bar */}
            <div className="relative z-10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectProduct(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm">
                Slot 0{selectedProduct.slotNumber} • {selectedProduct.category}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Edit this slot in Admin"
                  onClick={() => {
                    const slotNum = selectedProduct.slotNumber;
                    onSelectProduct(null);
                    onEditInAdmin(slotNum);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Giant Background Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-display text-[70px] font-extrabold uppercase leading-[0.84] text-white/12"
            >
              {selectedProduct.watermarkText}
            </div>

            {/* Product Hero */}
            <div className="relative z-10 mt-3 flex flex-col items-center text-center">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="h-48 w-48 rounded-[26px] border border-white/15 object-cover shadow-2xl"
              />
              <h3 className="mt-4 font-display text-3xl font-extrabold uppercase leading-none">
                {selectedProduct.name}, {selectedProduct.weight}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/80">
                {selectedProduct.description}
              </p>
            </div>

            {/* Dual White Pills: Price & Stock (direct Screen 2 match!) */}
            <div className="relative z-10 mt-4 grid grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between rounded-full bg-white px-4 py-2.5 text-[#111312] shadow-md">
                <span className="text-[11px] font-medium text-[#6E7370]">
                  Price, {currency}
                </span>
                <span className="text-base font-extrabold tabular-nums">
                  {formatMoney(selectedProduct.priceINR, selectedProduct.priceUSD, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-full bg-white px-4 py-2.5 text-[#111312] shadow-md">
                <span className="text-[11px] font-medium text-[#6E7370]">Stock, packs</span>
                <span className="text-base font-extrabold tabular-nums">
                  {selectedProduct.stock}
                </span>
              </div>
            </div>

            {/* Order Action Controls: Minus on left, Add to Cart in center, Plus on right */}
            <div className="relative z-10 mt-3.5 space-y-2">
              <div className="flex items-center gap-1.5 rounded-full bg-[#111312] p-1 shadow-md">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  disabled={detailQty <= 1}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleAdd(selectedProduct, detailQty);
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-xs font-bold text-white transition ${
                    addedId === selectedProduct.id ? 'bg-emerald-600' : 'hover:bg-white/10'
                  }`}
                >
                  {addedId === selectedProduct.id ? (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="whitespace-nowrap">
                    {addedId === selectedProduct.id
                      ? `Added ${detailQty}!`
                      : `Add (${detailQty})`}
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                      (cartQuantities[selectedProduct.id] ?? 0) > 0
                        ? 'bg-emerald-500/25 text-emerald-200'
                        : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {cartQuantities[selectedProduct.id] ?? 0} in cart
                  </span>
                </button>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111312] transition hover:bg-white/90"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNowSingle(selectedProduct, detailQty)}
                className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-3 text-xs font-extrabold text-[#111312] shadow-md transition hover:bg-white/90"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#153D2A]" />
                <span>Buy Now ({detailQty}) • WhatsApp</span>
              </button>
            </div>

            {/* PERFORMANCE Interactive Bar Chart (faithful to Screen 2 in the reel) */}
            <div className="relative z-10 mt-4 rounded-[26px] border border-white/15 bg-black/20 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-extrabold uppercase tracking-wider text-white/90">
                  Performance
                </span>

                <div className="inline-flex rounded-full bg-white/15 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setChartRange('week');
                      setActiveBarIdx(4);
                    }}
                    className={`rounded-full px-3 py-1 transition ${
                      chartRange === 'week' ? 'bg-white text-[#111312]' : 'text-white/80'
                    }`}
                  >
                    Week
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChartRange('month');
                      setActiveBarIdx(6);
                    }}
                    className={`rounded-full px-3 py-1 transition ${
                      chartRange === 'month' ? 'bg-white text-[#111312]' : 'text-white/80'
                    }`}
                  >
                    Month
                  </button>
                </div>
              </div>

              {(() => {
                const values =
                  chartRange === 'week'
                    ? selectedProduct.weeklySales
                    : selectedProduct.monthlySales;
                const labels = chartRange === 'week' ? WEEK_LABELS : MONTH_LABELS;
                const maxVal = Math.max(...values, 30);

                return (
                  <div className="mt-5">
                    <div className="flex h-36 items-end justify-between gap-2 px-1">
                      {values.map((val, idx) => {
                        const isSelected = idx === activeBarIdx % values.length;
                        const heightPct = Math.max(18, Math.round((val / maxVal) * 100));
                        return (
                          <button
                            key={labels[idx] || idx}
                            type="button"
                            onClick={() => setActiveBarIdx(idx)}
                            className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                          >
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums transition ${
                                isSelected
                                  ? 'bg-white text-[#111312] opacity-100 shadow-sm'
                                  : 'text-white/70 opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              {val}
                            </span>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full max-w-[22px] rounded-t-xl rounded-b-md transition-all duration-300 ${
                                isSelected
                                  ? 'bg-white shadow-lg'
                                  : 'bg-white/25 group-hover:bg-white/45'
                              }`}
                            />
                            <span className="text-[9px] font-medium text-white/70">
                              {labels[idx]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
