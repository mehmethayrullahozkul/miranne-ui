import { useState, type FormEvent } from 'react';
import { PrimaryButton } from '../../components/PrimaryButton';
import { STOCK_CHANGED } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Product, SizeGroup } from '../../models';
import { ApiError } from '../../services/httpClient';
import { STOCK_STATUS_LABELS, stockStatusFor } from '../../utils/stock';
import { errorText } from './adminHooks';
import { sizeStockError, SizeStockFields, sizeStockOf, stockBySizeOf, toSizesInput, totalStock } from './SizeStockFields';
import { useUnsavedChanges } from './unsavedChanges';

export function StockState({ product: { stockStatus } }: { product: Product }) {
  return <span className={`stock-state ${stockStatus === 'IN_STOCK' ? '' : 'low'}`}>{STOCK_STATUS_LABELS[stockStatus]}</span>;
}

export function StockEditor({ product, groups, onSaved }: { product: Product; groups: SizeGroup[]; onSaved: () => Promise<void> }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [value, setValue] = useState(() => sizeStockOf(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const markSaved = useUnsavedChanges(value);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = sizeStockError(value) ?? '';
    setError(problem);
    if (problem) return;
    const sizes = toSizesInput(value);
    setSaving(true);
    const undoSaved = markSaved();
    try { await services.admin.updateStock(product.id, sizes, stockBySizeOf(product), stockStatusFor(totalStock(sizes), product.stockStatus)); await onSaved(); showToast('Ölçüler ve stok kaydedildi'); }
    catch (caught) {
      if (caught instanceof ApiError && caught.code === STOCK_CHANGED) {
        // Yeni stok yüklenince form baştan açılır; bu yüzden hata formun dışında gösterilir.
        showToast(errorText(caught), { tone: 'error' });
        await onSaved();
      } else { undoSaved(); setError(errorText(caught)); }
    }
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
