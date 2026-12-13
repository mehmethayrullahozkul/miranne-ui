import type { Order } from '../models';
import { formatDateTime } from '../utils/formatters';
import { orderSteps } from '../utils/orderSteps';

const STATE_TEXT = { done: 'tamamlandı', current: 'şu anki durum', upcoming: 'bekliyor' };

/** Siparişin adımları ipe dizilir: geçilen adım renkli, sıradaki adım boş boncuktur. */
export function OrderProgress({ order, detailed = false }: { order: Order; detailed?: boolean }) {
  return (
    <ol className={detailed ? 'order-progress detailed' : 'order-progress'}>
      {orderSteps(order).map((step) => (
        <li key={step.status} className={step.state} aria-current={step.state === 'current' ? 'step' : undefined}>
          <span className="progress-bead" aria-hidden="true" />
          <div>
            <b>{step.label}<span className="visually-hidden">, {STATE_TEXT[step.state]}</span></b>
            {detailed && step.at && <small>{formatDateTime(step.at)}</small>}
            {detailed && step.note && <p>{step.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
