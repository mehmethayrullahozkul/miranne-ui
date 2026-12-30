import { BeadString } from './BeadString';
import { PrimaryButton, PrimaryLink } from './PrimaryButton';

/** Düğme `actionRoute` verilirse sayfa açan bir bağlantı, verilmezse `onAction` işlemidir. */
interface EmptyStateProps { title: string; text?: string; actionLabel?: string; actionRoute?: string; onAction?: () => void }

export function EmptyState({ title, text, actionLabel, actionRoute, onAction }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <span aria-hidden="true"><BeadString text="" before={4} after={3} /></span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {actionLabel && (actionRoute
        ? <PrimaryLink fullWidth={false} to={actionRoute}>{actionLabel}</PrimaryLink>
        : <PrimaryButton type="button" fullWidth={false} onClick={onAction}>{actionLabel}</PrimaryButton>)}
    </section>
  );
}
