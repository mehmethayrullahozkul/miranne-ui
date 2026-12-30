import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { Pagination } from '../../components/Pagination';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ListSkeleton } from '../../components/Skeleton';
import type { PageResult } from '../../models';
import { errorText } from './adminHooks';
import { listHref, updateParams, type AdminRoute, type AdminSection } from './adminRoute';
import { leaveWithConfirmation } from './unsavedChanges';

const SEARCH_DELAY_MS = 300;

/** Sayfa başlığı. `back` verilirse üstünde listeye dönüş bağlantısı durur. */
export function AdminHeader({ title, note, back, children }: { title: ReactNode; note?: ReactNode; back?: { section: AdminSection; label: string }; children?: ReactNode }) {
  return (
    <header className="admin-header">
      <div>
        {back && <a className="admin-back" href={listHref(back.section)}><Icon name="back" size={16} />{back.label}</a>}
        <h1>{title}</h1>
        {note && <p>{note}</p>}
      </div>
      {children && <div className="admin-header-actions">{children}</div>}
    </header>
  );
}

export function Loaded<T>({ data, error, reload, children }: { data?: T; error: string; reload: () => Promise<void>; children: (data: T) => ReactNode }) {
  if (data !== undefined) return <>{error && <p className="page-error" role="alert">{error}</p>}{children(data)}</>;
  if (error) return <div className="admin-panel admin-failed" role="alert"><p>{error}</p><PrimaryButton fullWidth={false} variant="secondary" onClick={() => void reload()}>Tekrar dene</PrimaryButton></div>;
  return <ListSkeleton label="Yükleniyor" />;
}

export function Panel({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`admin-panel ${className}`}>
      {title && <div className="admin-panel-title"><h2>{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

/** Yazmayı bıraktıktan kısa süre sonra aramayı adrese yazar. */
export function SearchBox({ route, label }: { route: AdminRoute; label: string }) {
  const applied = route.params.get('ara') ?? '';
  const [value, setValue] = useState(applied);
  const typed = useRef(applied);
  useEffect(() => { if (applied !== typed.current) { typed.current = applied; setValue(applied); } }, [applied]);
  useEffect(() => {
    if (value.trim() === typed.current) return;
    const timer = window.setTimeout(() => { typed.current = value.trim(); updateParams(route, { ara: typed.current }); }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [route, value]);
  return <label className="admin-search"><Icon name="search" size={18} /><input type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => setValue(event.target.value)} /></label>;
}

export function FilterSelect({ route, name, label, options }: { route: AdminRoute; name: string; label: string; options: Array<[value: string, label: string]> }) {
  return (
    <select className="admin-filter" aria-label={label} value={route.params.get(name) ?? ''} onChange={(event) => updateParams(route, { [name]: event.target.value })}>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );
}

/** Sayfalı liste: boş durum, tablo ve sayfa düğmeleri. */
export function PagedList<T>({ route, result, empty, children }: { route: AdminRoute; result: PageResult<T>; empty: string; children: ReactNode }) {
  const filtered = [...route.params.keys()].length > 0;
  if (!result.content.length) {
    return filtered
      ? <EmptyState title="Sonuç bulunamadı" text="Aramayı veya süzgeci değiştirin." actionLabel="Süzgeci temizle" onAction={() => updateParams(route, Object.fromEntries([...route.params.keys()].map((key) => [key, ''])))} />
      : <EmptyState title={empty} />;
  }
  const open = (next: number) => { updateParams(route, { sayfa: next ? String(next + 1) : '' }); window.scrollTo({ top: 0 }); };
  return (
    <>
      {children}
      <Pagination page={result.page} totalPages={result.totalPages} onOpen={open} />
    </>
  );
}

/** `asksBeforeClosing`: içindeki formda kaydedilmemiş değişiklik varsa pencere sormadan kapanmaz. */
interface AdminDialogProps { title: string; asksBeforeClosing?: boolean; onClose: () => void; children: (close: () => void) => ReactNode }

/** Tarayıcının kendi penceresi: odağı içeride tutar, Esc ile kapanır, kapanınca odağı geri verir. */
export function AdminDialog({ title, asksBeforeClosing = false, onClose, children }: AdminDialogProps) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  const close = () => {
    const closeNow = () => dialog.current?.close();
    if (asksBeforeClosing) leaveWithConfirmation(closeNow); else closeNow();
  };
  // Tarayıcı art arda ikinci Esc'te `cancel` olayını sormadan geçer; tuş bu yüzden ayrıca yakalanır.
  const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); close(); } };
  return (
    <dialog className="admin-dialog" ref={dialog} aria-labelledby={titleId} onKeyDown={closeOnEscape} onCancel={(event) => { if (event.target === event.currentTarget) { event.preventDefault(); close(); } }} onClose={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <h2 id={titleId}>{title}</h2>
      {children(close)}
    </dialog>
  );
}

export interface ConfirmRequest { title: string; text?: ReactNode; actionLabel: string; danger?: boolean; noteLabel?: string; noteRequired?: boolean; onConfirm: (note?: string) => Promise<void> }

/** Geri alınamayan işlemden önce sorar. Hata pencerenin içinde gösterilir. */
export function ConfirmDialog({ request, onClose }: { request: ConfirmRequest; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const confirm = async (close: () => void) => {
    setBusy(true); setError('');
    try { await request.onConfirm(note.trim() || undefined); close(); }
    catch (caught) { setError(errorText(caught)); setBusy(false); }
  };
  return (
    <AdminDialog title={request.title} onClose={onClose}>
      {(close) => (
        <>
          {request.text && <p>{request.text}</p>}
          {request.noteLabel && <div className="form-field"><label htmlFor="confirm-note">{request.noteLabel}</label><textarea id="confirm-note" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></div>}
          {error && <p className="page-error" role="alert">{error}</p>}
          <div className="admin-dialog-actions">
            <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={close}>Vazgeç</PrimaryButton>
            <PrimaryButton type="button" className={request.danger ? 'danger-button' : ''} fullWidth={false} disabled={busy || (request.noteRequired && !note.trim())} onClick={() => void confirm(close)}>{request.actionLabel}</PrimaryButton>
          </div>
        </>
      )}
    </AdminDialog>
  );
}
