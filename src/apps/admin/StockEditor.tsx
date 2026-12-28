import { useState, type FormEvent } from 'react';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Product, SizeGroup } from '../../models';
import { STOCK_STATUS_LABELS, stockStatusFor } from '../../utils/stock';
import { errorText } from './adminHooks';
import { sizeStockError, SizeStockFields, sizeStockOf, toSizesInput, totalStock } from './SizeStockFields';

export function StockState({ product: { stockStatus } }: { product: Product }) {
  return <span className={`stock-state ${stockStatus === 'IN_STOCK' ? '' : 'low'}`}>{STOCK_STATUS_LABELS[stockStatus]}</span>;
}

export function StockEditor({ product, groups, onSaved }: { product: Product; groups: SizeGroup[]; onSaved: () => Promise<void> }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [value, setValue] = useState(() => sizeStockOf(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = sizeStockError(value) ?? '';
    setError(problem);
    if (problem) return;
    const sizes = toSizesInput(value);
    setSaving(true);
    try { await services.admin.updateStock(product.id, sizes, stockStatusFor(totalStock(sizes), product.stockStatus)); await onSaved(); showToast('Ölçüler ve stok kaydedildi'); }
    catch (caught) { setError(errorText(caught)); }
    finally { setSaving(false); }
  };

  return (
    <form className="stock-editor" noValidate onSubmit={(event) => void submit(event)}>
      <p>Toplam {product.stockQuantity} adet <StockState product={product} /></p>
      <SizeStockFields groups={groups} value={value} error={error} onChange={(next) => { setValue(next); setError(''); }} />
      <p className="admin-note">Satıştan kalkan ölçü müşteri sepetlerinden de çıkar.</p>
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Kaydediliyor' : 'Stoğu kaydet'}</PrimaryButton>
    </form>
  );
}
