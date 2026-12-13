import { useEffect, useState, type FormEvent } from 'react';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Product } from '../../models';
import { STOCK_STATUS_LABELS, stockStatusFor } from '../../utils/stock';
import { errorText } from './adminHooks';
import { stockRule } from './adminRules';

export function StockEditor({ product, onSaved }: { product: Product; onSaved: () => Promise<void> }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [value, setValue] = useState(String(product.stockQuantity));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => setValue(String(product.stockQuantity)), [product.stockQuantity]);

  const changed = value !== String(product.stockQuantity);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = stockRule(value) ?? '';
    setError(problem);
    if (problem || !changed) return;
    const quantity = Number(value);
    setSaving(true);
    try { await services.admin.updateStock(product.id, quantity, stockStatusFor(quantity, product.stockStatus)); await onSaved(); showToast('Stok kaydedildi'); }
    catch (caught) { setError(errorText(caught)); }
    finally { setSaving(false); }
  };

  return (
    <form className="stock-editor" noValidate onSubmit={(event) => void submit(event)}>
      <input type="number" inputMode="numeric" min="0" step="1" aria-label={`${product.name} stok adedi`} aria-invalid={Boolean(error)} value={value} onChange={(event) => { setValue(event.target.value); setError(''); }} />
      {changed
        ? <button className="text-link" disabled={saving}>{saving ? 'Kaydediliyor' : 'Kaydet'}</button>
        : <span className={`stock-state ${product.stockStatus === 'IN_STOCK' ? '' : 'low'}`}>{STOCK_STATUS_LABELS[product.stockStatus]}</span>}
      {error && <small className="field-error" role="alert">{error}</small>}
    </form>
  );
}
