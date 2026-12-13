import { useState, type KeyboardEvent } from 'react';
import type { CouponState } from '../hooks/useCoupon';
import { useApp } from '../hooks/useApp';
import { CouponOffers } from './CouponOffers';
import { FormField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

/** Sipariş formunun içinde de kullanıldığı için kendi `<form>`'u yoktur. */
export function CouponField({ coupon }: { coupon: CouponState }) {
  const { data } = useApp();
  const [code, setCode] = useState('');
  if (!data) return null;
  const copy = data.content.coupon;

  if (coupon.applied) {
    return (
      <div className="coupon-applied">
        <p role="status"><strong>{coupon.applied.code}</strong> {copy.applied}</p>
        <button className="text-link" type="button" aria-label={copy.removeLabel} onClick={() => { setCode(''); coupon.remove(); }}>{copy.remove}</button>
      </div>
    );
  }

  const apply = () => { if (code.trim() && !coupon.checking) void coupon.apply(code.trim()); };
  const applyOnEnter = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    apply();
  };
  return (
    <>
      <div className="coupon-field" onKeyDown={applyOnEnter}>
        <FormField id="coupon-code" label={copy.label} maxLength={50} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={code} error={coupon.error} onChange={(event) => setCode(event.target.value)} />
        <PrimaryButton type="button" variant="secondary" fullWidth={false} disabled={!code.trim() || coupon.checking} onClick={apply}>{copy.apply}</PrimaryButton>
      </div>
      <CouponOffers coupon={coupon} />
    </>
  );
}
