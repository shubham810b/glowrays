import React, { useMemo, useState } from 'react';
import { Minus, Plus, Gift, MessageCircle, Check } from 'lucide-react';
import { ProductSlot } from '../types';
import { formatINR } from '../utils/format';

interface BundleViewProps {
  products: ProductSlot[];
  cartQuantities: Record<string, number>;
  cartCount: number;
  phonePreview: boolean;
  onAddBundleToCart: (params: {
    items: { product: ProductSlot; qty: number }[];
    discountPct: number;
    finalINR: number;
  }) => void;
  onBuyBundleNow: (params: {
    items: { product: ProductSlot; qty: number }[];
    discountPct: number;
    finalINR: number;
  }) => void;
}

const DISCOUNT_OPTIONS = [0, 10, 15, 20] as const;

export const BundleView: React.FC<BundleViewProps> = ({
  products,
  cartQuantities,
  cartCount,
  phonePreview,
  onAddBundleToCart,
  onBuyBundleNow
}) => {
  const [quantities, setQuantities] = useState<Record<string, number>>(() => ({
    [products[0]?.id ?? 'slot-1']: 1,
    [products[1]?.id ?? 'slot-2']: 1
  }));
  const [discountPct, setDiscountPct] = useState<number>(10);
  const [justAdded, setJustAdded] = useState(false);

  const selectedItems = useMemo(
    () =>
      products
        .map((product) => ({ product, qty: quantities[product.id] ?? 0 }))
        .filter((entry) => entry.qty > 0),
    [products, quantities]
  );

  const totalCount = selectedItems.reduce((sum, entry) => sum + entry.qty, 0);
  const rawINR = selectedItems.reduce(
    (sum, entry) => sum + entry.product.priceINR * entry.qty,
    0
  );
  const finalINR = Math.round(rawINR * (1 - discountPct / 100));
  const savedINR = Math.max(0, rawINR - finalINR);

  const bundleHeadline =
    selectedItems.length === 0
      ? 'PICK SNACKS FOR YOUR BOX'
      : selectedItems.map((e) => e.product.name.split(' ').slice(0, 2).join(' ')).join(' + ');

  const adjustQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta)
    }));
  };

  const handleAdd = () => {
    if (totalCount === 0) return;
    onAddBundleToCart({
      items: selectedItems,
      discountPct,
      finalINR
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuyNow = () => {
    if (totalCount === 0) return;
    onBuyBundleNow({
      items: selectedItems,
      discountPct,
      finalINR
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 rounded-[32px] bg-white p-5 shadow-soft sm:p-7">
      {/* Header matching Screen 3 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
            Create Bundle
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold uppercase leading-none text-[#111312] sm:text-4xl">
            {bundleHeadline}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#F4F5F4] px-3.5 py-1.5 text-xs font-bold text-[#111312] tabular-nums">
            In Cart: {cartCount}
          </span>
          {Object.values(cartQuantities).some((q) => q > 0) && (
            <button
              type="button"
              onClick={() => setQuantities({ ...cartQuantities })}
              className="rounded-full bg-[#153D2A] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#0D2B1D]"
            >
              Use Cart Items
            </button>
          )}
        </div>
      </div>

      {/* Product Selector Cards (matching side-by-side cards with - / + steppers in Screen 3) */}
      <div
        className={`grid gap-3 ${
          phonePreview ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
        }`}
      >
        {products.map((product) => {
          const qty = quantities[product.id] ?? 0;
          const inCartQty = cartQuantities[product.id] ?? 0;
          return (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-[24px] p-3 text-white shadow-soft transition"
              style={{
                background: `linear-gradient(165deg, ${product.themeBg} 0%, ${product.themeBgDeep} 100%)`
              }}
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white/75">
                  <span>Slot 0{product.slotNumber}</span>
                  <span>{product.weight}</span>
                </div>
                <div className="my-2.5 flex justify-center">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-24 rounded-2xl object-cover shadow-lg"
                  />
                </div>
                <p className="line-clamp-1 text-xs font-bold text-white">{product.name}</p>
                <div className="mt-0.5 flex items-center justify-between gap-1">
                  <p className="text-[11px] font-semibold text-white/80 tabular-nums">
                    {formatINR(product.priceINR)}
                  </p>
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                      inCartQty > 0
                        ? 'bg-emerald-500/25 text-emerald-200'
                        : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {inCartQty} in cart
                  </span>
                </div>
              </div>

              {/* Quantity Stepper matching Screen 3 */}
              <div className="mt-3 flex items-center justify-between rounded-full bg-black/25 p-1 backdrop-blur-sm">
                <button
                  type="button"
                  aria-label={`Decrease ${product.name}`}
                  onClick={() => adjustQty(product.id, -1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-extrabold tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label={`Increase ${product.name}`}
                  onClick={() => adjustQty(product.id, 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111312] transition hover:bg-white/90"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Discount Selector Pills (None, 10%, 15%, 20% — matching Screen 3) */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
          Discount
        </p>
        <div className="grid grid-cols-4 gap-2 sm:max-w-md">
          {DISCOUNT_OPTIONS.map((pct) => {
            const active = discountPct === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => setDiscountPct(pct)}
                className={`rounded-full py-2.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#111312] text-white shadow-sm'
                    : 'border border-black/10 bg-[#F4F5F4] text-[#111312] hover:bg-white'
                }`}
              >
                {pct === 0 ? 'None' : `${pct}%`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ticket-Notched Forest Green Bundle Card (exact Screen 3 signature!) */}
      <div
        className="ticket-card overflow-hidden rounded-[28px] p-5 text-white shadow-card sm:p-6"
        style={{
          background: 'linear-gradient(155deg, #194731 0%, #0E2B1D 100%)'
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div>
            <p className="text-xs font-medium text-white/75">Bundle price</p>
            <p className="text-sm font-bold text-white">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
              {discountPct > 0 && totalCount > 0 ? ` • ${discountPct}% off` : ''}
            </p>
            {discountPct > 0 && totalCount > 0 && (
              <p className="mt-1 inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                You save {formatINR(savedINR)}
              </p>
            )}
          </div>

          <div className="text-right">
            {discountPct > 0 && totalCount > 0 && (
              <p className="text-xs font-semibold text-white/55 line-through tabular-nums">
                {formatINR(rawINR)}
              </p>
            )}
            <p className="font-display text-5xl font-extrabold tracking-tight text-white tabular-nums">
              {formatINR(finalINR)}
            </p>
          </div>
        </div>

        <div className="border-t border-dashed border-white/20 pt-4">
          <div className={`grid gap-2.5 ${phonePreview ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
            <button
              type="button"
              disabled={totalCount === 0}
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-xs font-extrabold text-[#111312] shadow-md transition hover:bg-[#F4F5F4] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Bundle Added to Cart!</span>
                </>
              ) : (
                <>
                  <Gift className="h-4 w-4 text-[#153D2A]" />
                  <span>Add Bundle to Cart</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={totalCount === 0}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111312] px-5 py-3.5 text-xs font-bold text-white shadow-md transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              <span>Buy Bundle via WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
