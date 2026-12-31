import { CurrencyCode } from '../types';

export function formatMoney(amountINR: number, amountUSD: number, currency: CurrencyCode): string {
  if (currency === 'INR') {
    return `₹${Math.round(amountINR).toLocaleString('en-IN')}`;
  }
  return `$${amountUSD.toFixed(2)}`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
