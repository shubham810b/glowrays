import React, { useState } from 'react';
import {
  Star,
  Sparkles,
  Leaf,
  Clock,
  ShieldCheck,
  MapPin,
  Flame
} from 'lucide-react';
import { ProductSlot } from '../types';
import { formatINR } from '../utils/format';

interface ProductsViewProps {
  products: ProductSlot[];
  cartQuantities: Record<string, number>;
  selectedProduct: ProductSlot | null;
  onSelectProduct: (product: ProductSlot | null) => void;
  phonePreview: boolean;
}

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_LABELS = ['1 Dec', '2 Dec', '3 Dec', '4 Dec', '5 Dec', '6 Dec', '7 Dec', '8 Dec', '9 Dec'];

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  cartQuantities,
  selectedProduct,
  onSelectProduct,
  phonePreview
}) => {
  const [chartRange, setChartRange] = useState<'week' | 'month'>('month');
  const [activeBarIdx, setActiveBarIdx] = useState<number>(6);

  const activeProduct = selectedProduct ?? products[0];

  const chartValues =
    chartRange === 'week' ? activeProduct.weeklySales : activeProduct.monthlySales;
  const chartLabels = chartRange === 'week' ? WEEK_LABELS : MONTH_LABELS;
  const maxChartVal = Math.max(...chartValues, 30);

  return (
    <div className="space-y-6">
      {/* Header + 5-Slot Selector Pills */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
              Glowrays Catalog &amp; Specs
            </span>
            <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#111312]">
              Product Detail
            </h2>
          </div>
          <p className="text-xs font-medium text-[#6E7370]">
            Select any of the 5 products to view ingredients, nutrition &amp; order details.
          </p>
        </div>

        {/* 5 Product Switcher Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {products.map((slot) => {
            const isActive = slot.id === activeProduct.id;
            const slotInCart = cartQuantities[slot.id] ?? 0;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => {
                  onSelectProduct(slot);
                  setActiveBarIdx(chartRange === 'month' ? 6 : 4);
                }}
                className={`flex shrink-0 items-center gap-2.5 rounded-full border p-1.5 pr-3.5 text-left transition ${
                  isActive
                    ? 'border-[#111312] bg-[#111312] text-white shadow-sm'
                    : 'border-black/10 bg-white text-[#111312] hover:bg-[#F8F9F8]'
                }`}
              >
                <img
                  src={slot.image}
                  alt={slot.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div>
                  <p className="whitespace-nowrap text-xs font-bold leading-tight">
                    Slot 0{slot.slotNumber} • {slot.name.split(' ').slice(0, 2).join(' ')}
                  </p>
                  <p
                    className={`text-[10px] font-semibold tabular-nums ${
                      isActive ? 'text-white/75' : 'text-[#6E7370]'
                    }`}
                  >
                    {formatINR(slot.priceINR)}
                    {slotInCart > 0 ? ` • ${slotInCart} in cart` : ''}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Product Detail Showcase (Screen 2 Theme Card + Full Product Information) */}
      <div className={phonePreview ? 'space-y-5' : 'grid grid-cols-1 gap-6 lg:grid-cols-12'}>
        {/* Left: Full-Color Theme Hero & Order Controls */}
        <section className={phonePreview ? '' : 'lg:col-span-5'}>
          <div
            className="relative overflow-hidden rounded-[34px] p-5 text-white shadow-card sm:p-6"
            style={{
              background: `linear-gradient(170deg, ${activeProduct.themeBg} 0%, ${activeProduct.themeBgDeep} 100%)`
            }}
          >
            {/* Top Badges */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm">
                Slot 0{activeProduct.slotNumber} • {activeProduct.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#111312]">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span>
                  {activeProduct.rating.toFixed(1)} ({activeProduct.reviewCount})
                </span>
              </span>
            </div>

            {/* Giant Background Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-display text-[68px] font-extrabold uppercase leading-[0.84] text-white/12"
            >
              {activeProduct.watermarkText}
            </div>

            {/* Product Visual & Title */}
            <div className="relative z-10 mt-4 flex flex-col items-center text-center">
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="h-52 w-52 rounded-[26px] border border-white/15 object-cover shadow-2xl sm:h-56 sm:w-56"
              />
              <span className="mt-3 rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/90">
                {activeProduct.badge}
              </span>
              <h3 className="mt-2 font-display text-3xl font-extrabold uppercase leading-none sm:text-4xl">
                {activeProduct.name}, {activeProduct.weight}
              </h3>
              <p className="mt-1.5 text-xs text-white/80">{activeProduct.tagline}</p>
            </div>

            {/* Price & Stock Dual White Pills */}
            <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between rounded-full bg-white px-4 py-2.5 text-[#111312] shadow-md">
                <span className="text-[11px] font-medium text-[#6E7370]">Price</span>
                <span className="text-base font-extrabold tabular-nums">
                  {formatINR(activeProduct.priceINR)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-full bg-white px-4 py-2.5 text-[#111312] shadow-md">
                <span className="text-[11px] font-medium text-[#6E7370]">In Stock</span>
                <span className="text-base font-extrabold tabular-nums">
                  {activeProduct.stock} packs
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Detailed Product Information + Nutrition + Ingredients + Performance */}
        <section className={`space-y-4 ${phonePreview ? '' : 'lg:col-span-7'}`}>
          {/* About & Highlights */}
          <div className="rounded-[28px] bg-white p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-extrabold uppercase text-[#111312]">
                Product Information
              </h3>
              <span className="rounded-full bg-[#F4F5F4] px-3 py-1 text-[11px] font-bold text-[#153D2A]">
                Net Weight: {activeProduct.weight}
              </span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-[#454947]">
              {activeProduct.description}
            </p>

            {/* Key Highlights */}
            <div className="mt-4">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                <Sparkles className="h-3.5 w-3.5 text-[#153D2A]" />
                <span>Key Highlights</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProduct.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#153D2A]/15 bg-[#153D2A]/5 px-3 py-1 text-xs font-bold text-[#153D2A]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Meta Specs: Origin, Shelf Life, Storage */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#F4F5F4] p-3">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E7370]">
                  <MapPin className="h-3 w-3 text-[#153D2A]" />
                  <span>Origin</span>
                </p>
                <p className="mt-1 text-xs font-bold text-[#111312]">{activeProduct.origin}</p>
              </div>
              <div className="rounded-2xl bg-[#F4F5F4] p-3">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E7370]">
                  <Clock className="h-3 w-3 text-[#A93C11]" />
                  <span>Shelf Life</span>
                </p>
                <p className="mt-1 text-xs font-bold text-[#111312]">{activeProduct.shelfLife}</p>
              </div>
              <div className="rounded-2xl bg-[#F4F5F4] p-3">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E7370]">
                  <Leaf className="h-3 w-3 text-[#153D2A]" />
                  <span>Storage</span>
                </p>
                <p className="mt-1 text-xs font-bold text-[#111312]">{activeProduct.storageTip}</p>
              </div>
            </div>
          </div>

          {/* Ingredients & Nutrition Facts */}
          <div className={`grid gap-4 ${phonePreview ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {/* Ingredients Card */}
            <div className="rounded-[28px] bg-white p-5 shadow-soft">
              <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                <Leaf className="h-3.5 w-3.5 text-[#153D2A]" />
                <span>Ingredients</span>
              </p>
              <ul className="space-y-2">
                {activeProduct.ingredients.map((ing, i) => (
                  <li
                    key={ing}
                    className="flex items-center gap-2.5 rounded-2xl bg-[#F4F5F4] px-3 py-2 text-xs font-semibold text-[#111312]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111312] text-[10px] font-extrabold text-white tabular-nums">
                      {i + 1}
                    </span>
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nutrition Per Pack Card */}
            <div className="rounded-[28px] bg-white p-5 shadow-soft">
              <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6E7370]">
                <Flame className="h-3.5 w-3.5 text-[#A93C11]" />
                <span>Nutrition (Per {activeProduct.weight} Pack)</span>
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#F4F5F4] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#6E7370]">Energy</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#111312] tabular-nums">
                    {activeProduct.nutritionPerPack.energy}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F4F5F4] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#6E7370]">Protein</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#153D2A] tabular-nums">
                    {activeProduct.nutritionPerPack.protein}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F4F5F4] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#6E7370]">Net Carbs</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#111312] tabular-nums">
                    {activeProduct.nutritionPerPack.netCarbs}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F4F5F4] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#6E7370]">Dietary Fiber</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#A93C11] tabular-nums">
                    {activeProduct.nutritionPerPack.fiber}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PERFORMANCE Demand Bar Chart (faithful to Screen 2 of the reel) */}
          <div
            className="rounded-[28px] p-5 text-white shadow-soft"
            style={{
              background: `linear-gradient(155deg, ${activeProduct.themeBg} 0%, ${activeProduct.themeBgDeep} 100%)`
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-display text-lg font-extrabold uppercase tracking-wider text-white">
                  Popularity &amp; Demand
                </span>
                <p className="text-[11px] text-white/70">Packs ordered across recent days</p>
              </div>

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

            <div className="mt-4 flex h-32 items-end justify-between gap-2 px-1">
              {chartValues.map((val, idx) => {
                const isSelected = idx === activeBarIdx % chartValues.length;
                const heightPct = Math.max(18, Math.round((val / maxChartVal) * 100));
                return (
                  <button
                    key={chartLabels[idx] || idx}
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
                        isSelected ? 'bg-white shadow-lg' : 'bg-white/25 group-hover:bg-white/45'
                      }`}
                    />
                    <span className="text-[9px] font-medium text-white/70">{chartLabels[idx]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
