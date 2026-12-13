import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { APP_CONFIG } from '../constants/app';

interface Toast { id: number; message: string; tone: 'info' | 'error'; actionLabel?: string; onAction?: () => void }
type ShowToast = (message: string, options?: Partial<Pick<Toast, 'tone' | 'actionLabel' | 'onAction'>>) => void;

const ToastContext = createContext<ShowToast | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [held, setHeld] = useState(false);
  const close = useCallback(() => { setToast(null); setHeld(false); }, []);
  const show = useCallback<ShowToast>((message, options) => setToast((current) => ({ id: (current?.id ?? 0) + 1, message, tone: 'info', ...options })), []);

  useEffect(() => {
    if (!toast || held) return;
    const timer = window.setTimeout(close, APP_CONFIG.toastDurationMs);
    return () => window.clearTimeout(timer);
  }, [close, held, toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" aria-live="polite" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        {toast && (
          <div className={`toast ${toast.tone}`} key={toast.id}>
            <span>{toast.message}</span>
            {toast.actionLabel && <button className="text-link" onClick={() => { toast.onAction?.(); close(); }}>{toast.actionLabel}</button>}
            <button className="icon-button" aria-label="Bildirimi kapat" onClick={close}><Icon name="close" size={18} /></button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast, ToastProvider içinde kullanılmalıdır.');
  return show;
}
