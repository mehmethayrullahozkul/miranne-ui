import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { Link } from '../components/Link';
import { APP_CONFIG } from '../constants/app';
import { focusPage } from '../utils/pageFocus';

interface Toast { id: number; message: string; tone: 'info' | 'error'; actionLabel?: string; onAction?: () => void; /** Düğme yerine sayfa açan bağlantı. */ actionRoute?: string; /** Açık sepet paneli aynı bilgiyi gösteriyorsa ekranda çıkmaz, yalnızca ekran okuyucu okur. */ shownInCartPanel?: boolean }
type ShowToast = (message: string, options?: Partial<Pick<Toast, 'tone' | 'actionLabel' | 'onAction' | 'actionRoute' | 'shownInCartPanel'>>) => void;

const ToastContext = createContext<ShowToast | undefined>(undefined);
const ToastRegionContext = createContext<ReactNode>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [held, setHeld] = useState(false);
  const close = useCallback(() => { setToast(null); setHeld(false); }, []);
  const show = useCallback<ShowToast>((message, options) => setToast((current) => ({ id: (current?.id ?? 0) + 1, message, tone: 'info', ...options })), []);

  useEffect(() => {
    // Hata, okunup kapatılana kadar durur.
    if (!toast || held || toast.tone === 'error') return;
    const timer = window.setTimeout(close, toast.actionLabel ? APP_CONFIG.actionToastDurationMs : APP_CONFIG.toastDurationMs);
    return () => window.clearTimeout(timer);
  }, [close, held, toast]);

  const region = (
    <div className="toast-region" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      {/* İki bölge de hep sayfadadır: ekran okuyucu yalnızca var olan bölgeye eklenen metni güvenle okur. */}
      <div role="status">{toast?.tone === 'info' && <ToastCard key={toast.id} toast={toast} onClose={close} />}</div>
      <div role="alert">{toast?.tone === 'error' && <ToastCard key={toast.id} toast={toast} onClose={close} />}</div>
    </div>
  );
  return <ToastContext.Provider value={show}><ToastRegionContext.Provider value={region}>{children}</ToastRegionContext.Provider></ToastContext.Provider>;
}

/** Bildirimin sayfadaki yeri. Klavyeyle ulaşılma sırasını belirler; ekranda her zaman altta görünür. */
export function ToastRegion() {
  return useContext(ToastRegionContext);
}

function ToastCard({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  // Basılan düğme bildirimle birlikte gider; odak sayfa başlığına geçer.
  const dismiss = () => { onClose(); focusPage(); };
  return (
    <div className={`toast ${toast.tone} ${toast.shownInCartPanel ? 'shown-in-cart-panel' : ''}`}>
      <span>{toast.message}</span>
      {toast.actionRoute && <Link className="text-link" to={toast.actionRoute} onClick={onClose}>{toast.actionLabel}</Link>}
      {toast.actionLabel && !toast.actionRoute && <button className="text-link" onClick={() => { toast.onAction?.(); dismiss(); }}>{toast.actionLabel}</button>}
      <button className="icon-button" aria-label="Bildirimi kapat" onClick={dismiss}><Icon name="close" size={18} /></button>
    </div>
  );
}

export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast, ToastProvider içinde kullanılmalıdır.');
  return show;
}
