export const PHONE_MASK = '0 (___) ___ __ __';

const NATIONAL_LENGTH = 10;
const SLOTS = [...PHONE_MASK].flatMap((char, index) => (char === '_' ? [index] : []));

/** Maskeli, `0…`, `+90…` ya da yapıştırılmış bir metinden baştaki 0/+90 hariç en fazla 10 rakamı çıkarır. */
export function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '').replace(/^0+/, '');
  const national = digits.length === NATIONAL_LENGTH + 2 && digits.startsWith('90') ? digits.slice(2) : digits;
  return national.slice(0, NATIONAL_LENGTH);
}

export function maskPhone(digits: string): string {
  const mask = [...PHONE_MASK];
  [...digits].forEach((digit, index) => { mask[SLOTS[index]] = digit; });
  return mask.join('');
}

/** İlk `count` rakamdan sonra imlecin durması gereken yer. */
export function phoneCaret(count: number): number {
  return SLOTS[count] ?? PHONE_MASK.length;
}

export function isValidPhone(value: string): boolean {
  return phoneDigits(value).length === NATIONAL_LENGTH;
}

/** Telefon uygulamasında açılan bağlantı. */
export function phoneHref(value: string): string {
  return `tel:${value.replace(/[^\d+]/g, '')}`;
}

/** Backend'in kabul ettiği biçim: `05551234567`. Boş alan boş kalır. */
export function toApiPhone(value: string): string {
  const digits = phoneDigits(value);
  return digits ? `0${digits}` : '';
}
