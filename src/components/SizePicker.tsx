import type { ProductSize } from '../models';
import { Icon } from './Icon';

interface SizePickerProps {
  sizes: ProductSize[];
  selectedId: string;
  label: string;
  soldOutLabel: string;
  error: string;
  onChange: (sizeOptionId: string) => void;
}

export function SizePicker({ sizes, selectedId, label, soldOutLabel, error, onChange }: SizePickerProps) {
  return (
    <fieldset className="size-picker" aria-describedby={error ? 'size-error' : undefined}>
      <legend>{label}</legend>
      <div className="size-options">
        {sizes.map(({ sizeOptionId, name, description, stockQuantity }) => (
          <label key={sizeOptionId}>
            <input type="radio" name="size" value={sizeOptionId} checked={sizeOptionId === selectedId} disabled={stockQuantity === 0} onChange={() => onChange(sizeOptionId)} />
            <b>{name}{sizeOptionId === selectedId && <Icon name="check" size={18} />}</b>
            {description && <small>{description}</small>}
            {stockQuantity === 0 && <small>{soldOutLabel}</small>}
          </label>
        ))}
      </div>
      {error && <p className="field-error" id="size-error" role="alert">{error}</p>}
    </fieldset>
  );
}
