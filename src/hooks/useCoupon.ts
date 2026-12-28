import { useCallback, useEffect, useRef, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { ApiError } from '../services/httpClient';
import { distinctProductCount } from '../utils/cart';
import { useApp } from './useApp';

const COUPON_KEY = 'miranne.coupon';
/** Adet art arda değişirken her tıklamada istek atılmaz. */
const RECHECK_DELAY_MS = 400;

interface AppliedCoupon { code: string; discount: number }
export interface CouponState {
  applied: AppliedCoupon | null;
  checking: boolean;
  error: string;
  apply: (code: string) => Promise<void>;
  remove: () => void;
}

/**
 * Sepetteki kupon. Kod sekme boyunca saklanır; sepet ya da hesap değişince indirim sunucudan yeniden hesaplanır.
 * Gösterilen indirim önizlemedir, kesin tutarı sipariş oluşturulurken sunucu belirler.
 */
export function useCoupon(): CouponState {
  const { services } = useRuntime();
  const { cartItems, cartTotal, user } = useApp();
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);
  const [checking, setChecking] = useState(() => sessionStorage.getItem(COUPON_KEY) !== null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const apply = useCallback(async (code: string) => {
    const request = ++latest.current;
    setChecking(true);
    setError('');
    try {
      const categoryIds = [...new Set(cartItems.map((item) => item.product.categoryId))];
      const result = await services.coupons.validate(code, cartTotal, distinctProductCount(cartItems), categoryIds);
      if (request !== latest.current) return;
      sessionStorage.setItem(COUPON_KEY, result.code);
      setApplied({ code: result.code, discount: result.discountAmount.amount });
    } catch (caught) {
      if (request !== latest.current) return;
      setApplied(null);
      setError(caught instanceof Error ? caught.message : 'Kupon uygulanamadı.');
      // Geçersiz kod unutulur; bağlantı hatasında sonraki denemede yeniden kullanılır.
      if (caught instanceof ApiError && (caught.status === 400 || caught.status === 404)) sessionStorage.removeItem(COUPON_KEY);
    } finally { if (request === latest.current) setChecking(false); }
  }, [cartItems, cartTotal, services.coupons]);

  const remove = useCallback(() => {
    latest.current += 1;
    sessionStorage.removeItem(COUPON_KEY);
    setApplied(null);
    setChecking(false);
    setError('');
  }, []);

  useEffect(() => {
    const code = sessionStorage.getItem(COUPON_KEY);
    if (!code || cartItems.length === 0) { setChecking(false); return; }
    latest.current += 1;
    setChecking(true);
    const timer = window.setTimeout(() => void apply(code), RECHECK_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [apply, cartItems.length, user]);

  return { applied, checking, error, apply, remove };
}
