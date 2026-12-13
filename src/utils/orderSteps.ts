import { orderStatusLabel } from '../constants/app';
import type { Order } from '../models';

export interface OrderStep {
  status: string;
  label: string;
  state: 'done' | 'current' | 'upcoming';
  /** Bu adıma gelinen an; bilinmiyorsa boştur. */
  at?: string;
  note?: string;
}

/** Sorunsuz ilerleyen siparişin adımları. Adım adı, tamamlanan işi söyler. */
const FLOW = [
  { status: 'PENDING_APPROVAL', label: 'Sipariş alındı' },
  { status: 'APPROVED', label: 'Ödeme onaylandı' },
  { status: 'PREPARING', label: 'Hazırlanıyor' },
  { status: 'SHIPPED', label: 'Kargoya verildi' },
  { status: 'DELIVERED', label: 'Teslim edildi' },
];
const flowIndex = (status?: string) => FLOW.findIndex((step) => step.status === status);

/** İptal ve iadede sipariş ulaştığı adıma kadar gösterilir, kalan adımların yerini iptal/iade alır. */
export function orderSteps({ status, statusHistory, createdAt }: Order): OrderStep[] {
  const detail = (step: string) => {
    const change = statusHistory.filter((item) => item.toStatus === step).at(-1);
    return { at: change?.changedAt ?? (step === FLOW[0].status ? createdAt : undefined), note: change?.note };
  };
  const current = flowIndex(status);
  if (current >= 0) {
    return FLOW.map((step, index) => ({ ...step, state: index < current ? 'done' : index === current ? 'current' : 'upcoming', ...(index <= current ? detail(step.status) : {}) }));
  }
  const reached = Math.max(0, ...statusHistory.flatMap((item) => [flowIndex(item.fromStatus), flowIndex(item.toStatus)]));
  const ending = status === 'REFUNDED' ? ['REFUND_REQUESTED', 'REFUNDED'] : [status];
  return [
    ...FLOW.slice(0, reached + 1).map((step): OrderStep => ({ ...step, state: 'done', ...detail(step.status) })),
    ...ending.map((step): OrderStep => ({ status: step, label: orderStatusLabel(step), state: step === status ? 'current' : 'done', ...detail(step) })),
    ...(status === 'REFUND_REQUESTED' ? [{ status: 'REFUNDED', label: orderStatusLabel('REFUNDED'), state: 'upcoming' } as const] : []),
  ];
}
