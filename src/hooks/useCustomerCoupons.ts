import { useEffect, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import type { CustomerCoupon } from '../models';
import { useApp } from './useApp';

/** Müşterinin kullanabileceği kuponlar; misafirde yalnızca herkese açık olanlar. Yüklenene kadar `null`. */
export function useCustomerCoupons(): { coupons: CustomerCoupon[] | null; error: string } {
  const { services } = useRuntime();
  const { user } = useApp();
  const [coupons, setCoupons] = useState<CustomerCoupon[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    setCoupons(null); setError('');
    let current = true;
    services.coupons.list()
      .then((items) => { if (current) setCoupons(items); })
      .catch((caught) => { if (current) setError(caught instanceof Error ? caught.message : 'Kuponlar yüklenemedi.'); });
    return () => { current = false; };
  }, [services, user]);
  return { coupons, error };
}
