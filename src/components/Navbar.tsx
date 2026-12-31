import React from 'react';
import { Monitor, ShoppingBag, Smartphone, Download, BellRing, Bell } from 'lucide-react';
import { AppTab } from '../types';
import { formatTime12 } from '../utils/notifications';

interface NavbarProps {
  brandName: string;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  cartCount: number;
  onOpenCart: () => void;
  phonePreview: boolean;
  onTogglePhonePreview: () => void;
  onInstallApp: () => void;
  dailyAlertEnabled: boolean;
  dailyAlertTime24: string;
  notificationsGranted: boolean;
  onEnableNotifications: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: '5 Products' },
  { id: 'bundle', label: 'Create Bundle' },
  { id: 'admin', label: 'Admin Slots' }
];

export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  activeTab,
  onTabChange,
  cartCount,
  onOpenCart,
  phonePreview,
  onTogglePhonePreview,
  onInstallApp,
  dailyAlertEnabled,
  dailyAlertTime24,
  notificationsGranted,
  onEnableNotifications
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-[#F4F5F4]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 px-3 py-3 sm:gap-2 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('home')}
          className="flex shrink-0 items-center gap-2 text-left sm:gap-2.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#153D2A] text-white shadow-sm sm:h-10 sm:w-10 sm:rounded-2xl">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <circle cx="16" cy="16" r="5" fill="currentColor" stroke="none" />
              <line x1="16" y1="3" x2="16" y2="7" />
              <line x1="16" y1="25" x2="16" y2="29" />
              <line x1="3" y1="16" x2="7" y2="16" />
              <line x1="25" y1="16" x2="29" y2="16" />
              <line x1="6.8" y1="6.8" x2="9.6" y2="9.6" />
              <line x1="22.4" y1="22.4" x2="25.2" y2="25.2" />
              <line x1="25.2" y1="6.8" x2="22.4" y2="9.6" />
              <line x1="9.6" y1="22.4" x2="6.8" y2="25.2" />
            </svg>
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-extrabold uppercase tracking-tight text-[#111312] sm:text-2xl">
                {brandName}
              </span>
              <span className="hidden rounded-full bg-[#153D2A]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#153D2A] xl:inline-block">
                5 Slots
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-[#6E7370] sm:block">
              Storefront &amp; App
            </p>
          </div>
        </button>

        {/* Desktop Nav Pills */}
        <nav className="hidden shrink-0 items-center gap-1 rounded-full bg-white p-1 shadow-soft md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#111312] text-white shadow-sm'
                    : 'text-[#555A57] hover:bg-[#F4F5F4] hover:text-[#111312]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onEnableNotifications}
            title={`Daily ${formatTime12(dailyAlertTime24)} Buy Reminder`}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-2 text-xs font-bold shadow-sm transition sm:px-3 ${
              notificationsGranted && dailyAlertEnabled
                ? 'border-emerald-600/20 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-black/10 bg-white text-[#111312] hover:bg-[#F8F9F8]'
            }`}
          >
            {notificationsGranted && dailyAlertEnabled ? (
              <BellRing className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
            ) : (
              <Bell className="h-3.5 w-3.5 shrink-0 text-[#A93C11]" />
            )}
            <span className="hidden lg:inline">
              {dailyAlertTime24 === '10:00' ? '10 AM' : formatTime12(dailyAlertTime24)}
            </span>
          </button>

          <button
            type="button"
            onClick={onInstallApp}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#153D2A]/20 bg-[#153D2A]/10 px-2.5 py-2 text-xs font-bold text-[#153D2A] shadow-sm transition hover:bg-[#153D2A] hover:text-white sm:gap-1.5 sm:px-3"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>
              Install<span className="hidden sm:inline"> App</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onTogglePhonePreview}
            title={phonePreview ? 'Switch to Full Website View' : 'Preview Mobile App Mode'}
            className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold shadow-sm transition lg:inline-flex ${
              phonePreview
                ? 'border-[#153D2A] bg-[#153D2A] text-white'
                : 'border-black/10 bg-white text-[#111312] hover:bg-[#F8F9F8]'
            }`}
          >
            {phonePreview ? <Monitor className="h-3.5 w-3.5 shrink-0" /> : <Smartphone className="h-3.5 w-3.5 shrink-0" />}
            <span>{phonePreview ? 'Website' : 'App View'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            data-testid="open-cart-btn"
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#111312] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#222624] active:scale-[0.98] sm:gap-2 sm:px-4"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span>Cart</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-extrabold text-[#111312] tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
