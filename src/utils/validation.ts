import { content } from '../content/storefrontContent';
import { isValidPhone } from './phone';

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;
export type Rule = (value: string) => string | undefined;

/** Sınırlar backend'deki istek DTO'larıyla aynıdır. */
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 100;

export function isValidEmail(value: string): boolean {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value);
}

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export const optionalText = (max: number): Rule => (value) => (value.length > max ? `En fazla ${max} karakter girebilirsiniz.` : undefined);
export const requiredText = (max = Infinity): Rule => (value) => (isNonEmpty(value) ? optionalText(max)(value) : content.auth.requiredField);
export const email: Rule = (value) => {
  if (!isNonEmpty(value)) return content.auth.requiredField;
  return isValidEmail(value) ? undefined : content.auth.invalidEmail;
};
const phone: Rule = (value) => {
  if (!isNonEmpty(value)) return content.auth.requiredField;
  return isValidPhone(value) ? undefined : 'Telefon numarasını eksiksiz girin: 0 (5XX) XXX XX XX';
};
const password: Rule = (value) => {
  if (!isNonEmpty(value)) return content.auth.requiredField;
  return value.length < PASSWORD_MIN || value.length > PASSWORD_MAX ? `Şifre ${PASSWORD_MIN} ile ${PASSWORD_MAX} karakter arasında olmalıdır.` : undefined;
};

const addressRules = {
  phone, city: requiredText(100), district: requiredText(100),
  neighborhood: optionalText(100), addressLine: requiredText(), postalCode: optionalText(10),
};

export const registerRules = { firstName: requiredText(100), lastName: requiredText(100), email, phone, password };
export const passwordRules = { password };
export const changePasswordRules = { current: requiredText(), password };
export const profileRules = { firstName: requiredText(100), lastName: requiredText(100), phone };
export const savedAddressRules = { ...addressRules, title: requiredText(100), fullName: requiredText(200) };
export const guestCheckoutRules = { ...addressRules, firstName: requiredText(100), lastName: requiredText(100), email };

export const MAX_REVIEW_LENGTH = 1000;
export const reviewRules = { rating: ((value) => (value ? undefined : content.reviews.chooseRating)) as Rule, comment: requiredText(MAX_REVIEW_LENGTH) };

/** Yalnızca hatalı alanları içerir; boş nesne formun geçerli olduğu anlamına gelir. */
export function validate<K extends string>(values: Record<NoInfer<K>, string>, rules: Record<K, Rule>): FieldErrors<K> {
  const errors: FieldErrors<K> = {};
  (Object.keys(rules) as K[]).forEach((key) => { const message = rules[key](values[key] ?? ''); if (message) errors[key] = message; });
  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
