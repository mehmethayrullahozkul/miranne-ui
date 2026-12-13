import { Icon } from './Icon';

interface QuantityControlProps {
  value: number;
  max: number;
  /** Adet 1 iken eksi düğmesi basılabilir mi; sepette ürünü kaldırır. */
  removable?: boolean;
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  onChange: (value: number) => void;
}

export function QuantityControl({ value, max, removable = false, label, decreaseLabel, increaseLabel, onChange }: QuantityControlProps) {
  return (
    <div className="quantity-control" role="group" aria-label={label}>
      <button className="icon-button" aria-label={decreaseLabel} disabled={value <= 1 && !removable} onClick={() => onChange(value - 1)}><Icon name="minus" size={16} /></button>
      <b aria-live="polite">{value}</b>
      <button className="icon-button" aria-label={increaseLabel} disabled={value >= max} onClick={() => onChange(value + 1)}><Icon name="plus" size={16} /></button>
    </div>
  );
}
