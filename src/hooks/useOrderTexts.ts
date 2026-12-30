import { useCallback, useEffect, useRef, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import type { LegalText } from '../models';

export interface OrderTexts { preInformation: LegalText; distanceSales: LegalText }

/** Sipariş verirken onaylanan metinlerin yürürlükteki sürümleri. */
export function useOrderTexts(): { texts: OrderTexts | null; failed: boolean; reload: () => Promise<void> } {
  const { services: { store } } = useRuntime();
  const [texts, setTexts] = useState<OrderTexts | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setTexts(null);
    setFailed(false);
    try {
      const [preInformation, distanceSales] = await Promise.all([store.getLegalText('PRE_INFORMATION'), store.getLegalText('DISTANCE_SALES')]);
      if (request === latest.current) setTexts({ preInformation, distanceSales });
    } catch { if (request === latest.current) setFailed(true); }
  }, [store]);
  useEffect(() => { void reload(); return () => { latest.current += 1; }; }, [reload]);

  return { texts, failed, reload };
}
