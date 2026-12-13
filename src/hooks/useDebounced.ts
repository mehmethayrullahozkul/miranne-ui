import { useEffect, useState } from 'react';

const TYPING_DELAY_MS = 250;

/** Yazmaya kısa süre ara verilince değişen değer; her tuşta istek atılmasını önler. */
export function useDebounced(value: string): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), TYPING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [value]);
  return settled;
}
