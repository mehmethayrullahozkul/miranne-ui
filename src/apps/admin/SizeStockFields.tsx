import { SelectField } from '../../components/FormField';
import type { Product, SizeGroup } from '../../models';
import type { ProductSizesInput } from '../../services/contracts';
import { adminHref } from './adminRoute';
import { stockRule } from './adminRules';

/** Formdaki hali: stok ölçü ID'sine göre metin olarak tutulur, boş metin "bu ölçüde satılmıyor" demektir. */
export interface SizeStock { groupId: string; stock: Record<string, string> }

export const sizeStockOf = (product?: Product): SizeStock => ({
  groupId: product?.sizeGroupId ?? '',
  stock: Object.fromEntries((product?.sizes ?? []).map((size) => [size.sizeOptionId, String(size.stockQuantity)])),
});

export const stockBySizeOf = (product: Product): Record<string, number> => Object.fromEntries(product.sizes.map((size) => [size.sizeOptionId, size.stockQuantity]));

const filled = ({ stock }: SizeStock) => Object.entries(stock).filter(([, quantity]) => quantity.trim());

export function sizeStockError(value: SizeStock): string | undefined {
  if (!value.groupId) return 'Ölçü grubu seçin.';
  const entries = filled(value);
  if (!entries.length) return 'En az bir ölçünün stoğunu girin.';
  return entries.map(([, quantity]) => stockRule(quantity)).find(Boolean);
}

export const toSizesInput = (value: SizeStock): ProductSizesInput => ({
  sizeGroupId: value.groupId,
  stockBySize: Object.fromEntries(filled(value).map(([id, quantity]) => [id, Number(quantity)])),
});

export const totalStock = ({ stockBySize }: ProductSizesInput): number => Object.values(stockBySize).reduce((sum, quantity) => sum + quantity, 0);

interface SizeStockFieldsProps { groups: SizeGroup[]; value: SizeStock; error?: string; onChange: (value: SizeStock) => void }

export function SizeStockFields({ groups, value, error, onChange }: SizeStockFieldsProps) {
  const group = groups.find((item) => item.id === value.groupId);
  if (!groups.length) return <p className="admin-note wide">Önce <a href={adminHref('sizes')}>Ölçüler</a> bölümünden bir ölçü grubu oluşturun.</p>;
  return (
    <div className="size-stock wide">
      <SelectField id="product-size-group" label="Ölçü grubu" error={error} value={value.groupId} onChange={(event) => onChange({ groupId: event.target.value, stock: {} })}>
        <option value="" disabled>Seçin</option>
        {groups.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </SelectField>
      {group && (
        <>
          <ul>
            {group.options.map((option) => (
              <li key={option.id}>
                <label htmlFor={`stock-${option.id}`}><b>{option.name}</b>{option.description && <small>{option.description}</small>}</label>
                <input id={`stock-${option.id}`} type="number" inputMode="numeric" min="0" step="1" placeholder="Satılmıyor" value={value.stock[option.id] ?? ''} onChange={(event) => onChange({ ...value, stock: { ...value.stock, [option.id]: event.target.value } })} />
              </li>
            ))}
          </ul>
          <p className="admin-note">Boş bırakılan ölçü mağazada görünmez, 0 yazılan ölçü tükendi olarak görünür.</p>
        </>
      )}
    </div>
  );
}
