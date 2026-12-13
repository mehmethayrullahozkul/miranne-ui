import { useEffect, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import type { StoreInfo } from '../models';

/** Mağazanın iletişim bilgileri. Yüklenirken ikisi de boştur; hata olursa `error` dolar. */
export function useStoreInfo(): { info: StoreInfo | null; error: string } {
  const { services } = useRuntime();
  const [info, setInfo] = useState<StoreInfo | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    services.store.getInfo()
      .then((result) => { if (active) setInfo(result); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'İletişim bilgileri yüklenemedi.'); });
    return () => { active = false; };
  }, [services.store]);

  return { info, error };
}
