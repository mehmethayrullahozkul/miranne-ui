import { ORDER_STATUS_LABELS } from '../../constants/app';
import type { Category, Coupon, OrderEmail } from '../../models';
import { MAX_SLUG_LENGTH } from '../../utils/slug';
import { email, optionalText, requiredText, type Rule } from '../../utils/validation';

/** Sayı alanı. Boş bırakılabilirse `required` verilmez. */
const number = ({ min, max, required = false, whole = false }: { min: number; max?: number; required?: boolean; whole?: boolean }): Rule => (value) => {
  if (!value.trim()) return required ? 'Bu alan zorunludur.' : undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || (whole && !Number.isInteger(parsed))) return whole ? 'Tam sayı girin.' : 'Sayı girin.';
  if (parsed < min) return `En az ${min.toLocaleString('tr-TR')} girin.`;
  return max !== undefined && parsed > max ? `En fazla ${max.toLocaleString('tr-TR')} girin.` : undefined;
};

const matching = (pattern: RegExp, message: string): Rule => (value) => (pattern.test(value.trim()) ? undefined : message);
const slug: Rule = (value) => requiredText(MAX_SLUG_LENGTH)(value) ?? matching(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Yalnızca küçük harf (a-z), rakam ve aralarında tek tire kullanın.')(value);

/** Boş bırakılırsa backend'e 0 gider; 0 yazmak "aynı gün" sanılmasın diye kabul edilmez. */
const preparationDays = number({ min: 1, max: 20, whole: true });

/** Sınırlar backend'deki istek DTO'larıyla aynıdır. */
export const productRules = { name: requiredText(255), slug, sku: requiredText(100), price: number({ min: 0.01, required: true }), discountPercentage: number({ min: 0, max: 99.99 }), categoryId: requiredText(), description: optionalText(5000), material: optionalText(200), careInstructions: optionalText(1000), preparationDays };
export const stockRule = number({ min: 0, required: true, whole: true });
export const categoryRules = { name: requiredText(255), slug, description: optionalText(300), displayOrder: number({ min: 0, required: true, whole: true }) };
export const sizeGroupRules = { name: requiredText(100) };
export const couponRules = {
  code: requiredText(50), description: optionalText(500), discountValue: number({ min: 0.01, required: true }), maxDiscountAmount: number({ min: 0.01 }),
  validFrom: requiredText(), validUntil: requiredText(), maxUsage: number({ min: 1, whole: true }), maxUsagePerUser: number({ min: 1, required: true, whole: true }),
  minAmount: number({ min: 0.01 }), minProductCount: number({ min: 1, whole: true }),
};
export const shippingRules = { fee: number({ min: 0, max: 100000, required: true }), freeThreshold: number({ min: 0.01, max: 100000 }), notice: optionalText(200) };
const link: Rule = (value) => requiredText(500)(value) ?? (/^https?:\/\/\S+$/.test(value.trim()) ? undefined : 'Bağlantı http:// veya https:// ile başlamalı.');
export const cargoRules = { cargoCompany: requiredText(100), trackingLink: link };

const whenFilled = (rule: Rule): Rule => (value) => (value.trim() ? rule(value) : undefined);
export const storeInfoRules = {
  email: whenFilled(email), orderNotificationEmail: whenFilled(email), phone: whenFilled(matching(/^[0-9+() ]{10,20}$/, 'Telefonu 0 (555) 123 45 67 gibi yazın.')),
  workingHours: optionalText(200), legalName: optionalText(200), address: optionalText(500), taxOffice: optionalText(100), taxNumber: optionalText(20),
  etbisUrl: whenFilled(matching(/^https:\/\/[^\s"'<>]+$/, 'Bağlantı https:// ile başlamalı.')),
  preparationDays,
};
export const altTextRules = { altText: requiredText(200) };
export const legalTextRules = { body: requiredText(50000) };

type Tone = 'low' | 'primary' | 'success' | undefined;
export const ORDER_STATUS_TONES: Record<string, Tone> = { PENDING_APPROVAL: 'low', APPROVED: 'primary', PREPARING: 'primary', SHIPPED: 'primary', DELIVERED: 'success', REFUND_REQUESTED: 'low' };
export const ORDER_STATUS_OPTIONS: Array<[string, string]> = [['', 'Tüm durumlar'], ...Object.entries(ORDER_STATUS_LABELS)];

/** Müşteriye henüz ulaşmamış e-posta siparişi bekletir. */
export const emailUndelivered = (email?: OrderEmail): boolean => email?.status === 'PENDING' || email?.status === 'FAILED';
/** En az bir kez denenmiş ama gönderilememiş e-posta. */
export const emailNeedsAttention = (email?: OrderEmail): boolean => emailUndelivered(email) && (email?.attemptCount ?? 0) > 0;

/** Kategori seçeneklerinde alt kategori üst kategorisiyle birlikte yazılır: "Kolye / Altın Kolye". */
export function categoryPath(category: Category, categories: Category[]): string {
  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? `${parent.label} / ${category.label}` : category.label;
}

export const couponUsage = ({ currentUsageCount, maxTotalUsage }: Coupon): string => (maxTotalUsage ? `${currentUsageCount} / ${maxTotalUsage}` : `${currentUsageCount}, sınırsız`);

/** Kuponun müşteride şu an çalışıp çalışmadığı; `active` tek başına bunu söylemez. */
export function couponState({ active, validFrom, validUntil, currentUsageCount, maxTotalUsage }: Coupon, now = Date.now()): { label: string; tone: Tone } {
  if (!active) return { label: 'Kapalı', tone: undefined };
  if (validUntil && now > Date.parse(validUntil)) return { label: 'Süresi doldu', tone: undefined };
  if (maxTotalUsage && currentUsageCount >= maxTotalUsage) return { label: 'Hakkı doldu', tone: undefined };
  if (validFrom && now < Date.parse(validFrom)) return { label: 'Henüz başlamadı', tone: 'low' };
  return { label: 'Geçerli', tone: 'success' };
}
