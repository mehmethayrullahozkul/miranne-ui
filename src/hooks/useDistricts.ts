import { useEffect, useState } from 'react';

/** İl adına göre ilçeler. */
export type Districts = Record<string, string[]>;

/** 81 ilin ilçeleri; yalnızca adres formu açılınca iner. `failed` ise şehir ve ilçe elle yazılır. */
export function useDistricts(): { districts: Districts | null; failed: boolean } {
  const [districts, setDistricts] = useState<Districts | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    import('../data/districts.json').then((module) => { if (active) setDistricts(module.default); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  return { districts, failed };
}
