import React from 'react';
import { Home, Package, Layers, ShoppingBag } from 'lucide-react';
import { AppTab } from '../types';

interface BottomDockProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  cartCount?: number;
  insidePhoneFrame?: boolean;
}

const DOCK_ITEMS: { id: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'products', label: 'Details', icon: Package },
  { id: 'bundle', label: 'Bundle', icon: Layers },
  { id: 'cart', label: 'Cart', icon: ShoppingBag }
];

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  onTabChange,
  cartCount = 0,
  insidePhoneFrame = false
}) => {
  return (
    <div
      className={
        insidePhoneFrame
          ? 'sticky bottom-3 z-30 mx-auto mt-6 w-full px-3'
          : 'fixed bottom-4 left-1/2 z-30 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 md:hidden'
      }
    >
      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-4 items-center gap-1 rounded-[28px] border border-black/5 bg-white/95 p-1.5 shadow-dock backdrop-blur-md"
      >
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-[22px] py-2 text-[11px] font-semibold transition ${
                active
                  ? 'bg-[#111312] text-white shadow-sm'
                  : 'text-[#6E7370] hover:bg-[#F4F5F4] hover:text-[#111312]'
              }`}
            >
              <div className="relative">
                <Icon className="h-4 w-4" />
                {item.id === 'cart' && cartCount > 0 && (
                  <span
                    className={`absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-extrabold tabular-nums ${
                      active ? 'bg-white text-[#111312]' : 'bg-[#153D2A] text-white'
                    }`}
                  >
                    {cartCount}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
