import type { ShippingSettings } from '../models';
import { formatCurrency } from './formatters';

const cents = (amount: number): number => Math.round(amount * 100);

/**
 * Sepetin kargo ücreti; kupon sonucu değiştirmez. Backend'deki ShippingSettings.costFor ile aynı kuraldır:
 * farklı bir tutar gönderilirse sipariş kabul edilmez. Ondalık toplama hatası sınırı kaydırmasın diye kuruşlar karşılaştırılır.
 */
export function shippingCost({ fee, freeThreshold }: ShippingSettings, productsTotal: number): number {
  return freeThreshold > 0 && cents(productsTotal) >= cents(freeThreshold) ? 0 : fee;
}

/** Kargonun ücretsiz olmasına kalan tutar; kupon öncesi toplama bakılır. Sınır yoksa ya da kargo zaten ücretsizse null. */
export function freeShippingGap({ fee, freeThreshold }: ShippingSettings, productsTotal: number): number | null {
  if (fee === 0 || freeThreshold <= 0) return null;
  return Math.max(0, cents(freeThreshold) - cents(productsTotal)) / 100;
}

/** Admin'in yazdığı kargo yazısı; boşsa ücret ve sınırdan: `Kargo ücreti ₺80, ₺1.000 ve üzeri alışverişlerde ücretsiz` */
export function shippingText({ fee, freeThreshold, notice }: ShippingSettings): string {
  if (notice.trim()) return notice.trim();
  if (fee === 0) return 'Kargo ücretsiz';
  const feeText = `Kargo ücreti ${formatCurrency(fee)}`;
  return freeThreshold > 0 ? `${feeText}, ${formatCurrency(freeThreshold)} ve üzeri alışverişlerde ücretsiz` : feeText;
}
