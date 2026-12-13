import { BeadString } from './BeadString';
import { PrimaryButton } from './PrimaryButton';

interface EmptyStateProps { title: string; text?: string; actionLabel?: string; onAction?: () => void }

export function EmptyState({ title, text, actionLabel, onAction }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <span aria-hidden="true"><BeadString text="" before={4} after={3} /></span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {actionLabel && <PrimaryButton type="button" fullWidth={false} onClick={onAction}>{actionLabel}</PrimaryButton>}
    </section>
  );
}
