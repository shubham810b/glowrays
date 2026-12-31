import { CartItem, CurrencyCode, CustomerCheckoutInfo } from '../types';
import { formatMoney } from './format';

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildWhatsAppOrderMessage(params: {
  orderId: string;
  brandName: string;
  items: CartItem[];
  currency: CurrencyCode;
  customer: CustomerCheckoutInfo;
}): { message: string; totalINR: number; totalUSD: number } {
  const { orderId, brandName, items, currency, customer } = params;

  const totalINR = items.reduce((sum, item) => sum + item.unitPriceINR * item.quantity, 0);
  const totalUSD = items.reduce((sum, item) => sum + item.unitPriceUSD * item.quantity, 0);

  const lines: string[] = [
    `*NEW ORDER — ${brandName.toUpperCase()}*`,
    `Order ID: ${orderId}`,
    `Date: ${new Date().toLocaleString()}`,
    '',
    '*Order Items:*'
  ];

  items.forEach((item, index) => {
    const unit = formatMoney(item.unitPriceINR, item.unitPriceUSD, currency);
    const lineTotal = formatMoney(
      item.unitPriceINR * item.quantity,
      item.unitPriceUSD * item.quantity,
      currency
    );
    const slotPrefix = item.slotNumber ? `[Slot ${item.slotNumber}] ` : '';
    lines.push(`${index + 1}. ${slotPrefix}${item.title} (${item.subtitle})`);
    lines.push(`   Qty: ${item.quantity} x ${unit} = ${lineTotal}`);

    if (item.kind === 'bundle' && item.bundleItems?.length) {
      const inner = item.bundleItems.map((b) => `${b.qty}x ${b.name}`).join(', ');
      const discText = item.discountPct ? ` (${item.discountPct}% bundle discount applied)` : '';
      lines.push(`   Includes: ${inner}${discText}`);
    }
  });

  lines.push('');
  lines.push(`*Total Payable: ${formatMoney(totalINR, totalUSD, currency)}*`);
  lines.push('');
  lines.push('*Customer Details:*');
  lines.push(`Name: ${customer.name.trim() || 'Guest Customer'}`);
  if (customer.phone.trim()) {
    lines.push(`Phone: ${customer.phone.trim()}`);
  }
  lines.push(`Address: ${customer.address.trim() || 'Not specified'}`);
  if (customer.notes.trim()) {
    lines.push(`Note: ${customer.notes.trim()}`);
  }

  return {
    message: lines.join('\n'),
    totalINR,
    totalUSD
  };
}

export function buildWhatsAppUrl(adminWhatsApp: string, message: string): string {
  const digits = sanitizePhoneDigits(adminWhatsApp);
  const encoded = encodeURIComponent(message);
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}
