import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

const forms = new Set<() => boolean>();
const listeners = new Set<() => void>();
let pendingLeave: (() => void) | null = null;

export const hasUnsavedChanges = (): boolean => [...forms].some((isDirty) => isDirty());

function setPendingLeave(leave: (() => void) | null): void {
  pendingLeave = leave;
  listeners.forEach((listener) => listener());
}

/** Kaydedilmemiş değişiklik yoksa hemen çıkar; varsa AdminShell sorar ve onaylanırsa çıkar. */
export function leaveWithConfirmation(leave: () => void): void {
  if (hasUnsavedChanges()) setPendingLeave(leave); else leave();
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** Onay bekleyen çıkış; yoksa null. */
export function usePendingLeave() {
  const leave = useSyncExternalStore(subscribe, () => pendingLeave);
  // Sekmeyi kapatırken ve sayfayı yenilerken tarayıcı kendi uyarısını gösterir.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (hasUnsavedChanges()) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);
  return { leave, cancel: useCallback(() => setPendingLeave(null), []) };
}

/**
 * Formu izler: `state` ilk hâlinden ya da son kayıttan farklıysa form kaydedilmemiş sayılır. Dönen fonksiyon kayıt
 * başlarken çağrılır; kayıt başarısız olursa onun döndürdüğü fonksiyon formu yeniden kaydedilmemiş sayar.
 */
export function useUnsavedChanges(state: unknown): () => () => void {
  const current = JSON.stringify(state);
  const latest = useRef(current);
  latest.current = current;
  const saved = useRef(current);
  useEffect(() => {
    const isDirty = () => latest.current !== saved.current;
    forms.add(isDirty);
    return () => { forms.delete(isDirty); };
  }, []);
  return useCallback(() => {
    const previous = saved.current;
    saved.current = latest.current;
    return () => { saved.current = previous; };
  }, []);
}
