import { useState } from 'react';
import { CheckboxField, FormField, SelectField, TextAreaField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Category, Product } from '../../models';
import { formatCurrency } from '../../utils/formatters';
import { stockStatusFor } from '../../utils/stock';
import { useForm, useLoad } from './adminHooks';
import { adminHref, listHref, openAdmin } from './adminRoute';
import { categoryPath, productRules, stockRule } from './adminRules';
import { AdminHeader, ConfirmDialog, Loaded, Panel } from './adminUi';
import { IMAGE_TYPES, imageError, ProductImages } from './ProductImages';
import { StockEditor } from './StockEditor';

const BACK = { section: 'products', label: 'Ürünler' } as const;

export function ProductEditor({ id }: { id: string }) {
  const { services } = useRuntime();
  const isNew = id === 'yeni';
  const state = useLoad(async () => {
    const [product, categories] = await Promise.all([isNew ? undefined : services.admin.getProduct(id), services.admin.getCategories()]);
    return { product, categories };
  }, [id, isNew, services]);
  const [removing, setRemoving] = useState(false);
  const showToast = useToast();

  return (
    <>
      <AdminHeader back={BACK} title={isNew ? 'Yeni ürün' : state.data?.product?.name ?? 'Ürün'} />
      <Loaded {...state}>
        {({ product, categories }) => {
          const replace = (next: Product) => state.setData({ product: next, categories });
          return (
            <div className="admin-columns">
              <Panel title="Ürün bilgileri"><ProductForm product={product} categories={categories} onSaved={replace} /></Panel>
              {product && (
                <div className="admin-stack">
                  <Panel title="Stok"><StockEditor product={product} onSaved={state.reload} /></Panel>
                  <Panel title="Görseller"><ProductImages product={product} onChanged={replace} /></Panel>
                  <Panel title="Ürünü sil">
                    <p className="admin-note">Daha önce sipariş edilmiş ürün silinemez. Mağazadan çıkarmak için &quot;Satışta&quot; işaretini kaldırmanız yeterli.</p>
                    <button type="button" className="text-link danger" onClick={() => setRemoving(true)}>Ürünü sil</button>
                  </Panel>
                  {removing && (
                    <ConfirmDialog
                      request={{ title: 'Ürün silinsin mi?', text: `${product.name}, görselleriyle birlikte silinir ve müşteri sepetlerinden çıkar. Bu işlem geri alınamaz.`, actionLabel: 'Ürünü sil', danger: true, onConfirm: async () => { await services.admin.deleteProduct(product.id); showToast('Ürün silindi'); openAdmin(listHref('products')); } }}
                      onClose={() => setRemoving(false)}
                    />
                  )}
                </div>
              )}
            </div>
          );
        }}
      </Loaded>
    </>
  );
}

function ProductForm({ product, categories, onSaved }: { product?: Product; categories: Category[]; onSaved: (product: Product) => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [active, setActive] = useState(product?.active ?? true);
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [image, setImage] = useState<File | null>(null);
  const { form, values, errors, field, set, saving, submit } = useForm({
    initial: () => ({
      name: product?.name ?? '', sku: product?.sku ?? '', categoryId: product?.categoryId ?? '', description: product?.description ?? '',
      price: product ? String(product.originalPrice ?? product.price) : '', discountPercentage: String(product?.discountPercentage ?? ''), stock: '0', image: '',
    }),
    rules: product ? productRules : { ...productRules, stock: stockRule },
    check: () => {
      const problem = product ? undefined : image ? imageError(image) : 'Ürün görseli seçin.';
      return problem ? { image: problem } : {};
    },
  });

  const discount = Number(values.discountPercentage); const price = Number(values.price);
  const save = submit(async () => {
    const input = {
      name: values.name.trim(), sku: values.sku.trim(), categoryId: values.categoryId, description: values.description.trim(), active, featured,
      price, discountPercentage: discount > 0 ? discount : undefined,
    };
    if (product) { onSaved(await services.admin.updateProduct(product.id, input)); showToast('Ürün kaydedildi'); return; }
    const created = await services.admin.createProduct({ ...input, image: image ?? undefined });
    const quantity = Number(values.stock);
    // Backend yeni ürünü stok 0 ile açar; stok ayrı istekle girilir.
    try {
      if (quantity > 0) await services.admin.updateStock(created.id, quantity, stockStatusFor(quantity));
      showToast('Ürün eklendi');
    } catch { showToast('Ürün eklendi ama stoğu kaydedilemedi. Stok adedini bu sayfadan girin.', { tone: 'error' }); }
    openAdmin(adminHref('products', created.id));
  });

  return (
    <form className="admin-form" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <FormField id="product-name" className="wide" label="Ürün adı" {...field('name')} />
      <SelectField id="product-category" label="Kategori" {...field('categoryId')}>
        <option value="">Seçin</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{categoryPath(category, categories)}</option>)}
      </SelectField>
      <FormField id="product-sku" label="SKU (ürün kodu)" {...field('sku')} />
      <FormField id="product-price" label="Fiyat (TL)" type="number" inputMode="decimal" min="0.01" step="0.01" {...field('price')} />
      <FormField id="product-discount" label="İndirim (%)" type="number" inputMode="decimal" min="0" max="99.99" step="0.01" hint={discount > 0 && discount < 100 && price > 0 ? `Mağazada ${formatCurrency(price * (1 - discount / 100))} görünür` : 'İndirim yoksa boş bırakın'} {...field('discountPercentage')} />
      <TextAreaField id="product-description" className="wide" label="Açıklama" rows={5} {...field('description')} />
      {!product && (
        <>
          <FormField id="product-stock" label="Stok adedi" type="number" inputMode="numeric" min="0" step="1" {...field('stock')} />
          <FormField id="product-image" label="Ürün görseli" type="file" accept={IMAGE_TYPES.join(',')} error={errors.image} hint="JPEG, PNG veya WebP, en fazla 10 MB" onChange={(event) => { setImage(event.target.files?.[0] ?? null); set('image', ''); }} />
        </>
      )}
      <CheckboxField label="Satışta" checked={active} onChange={setActive} />
      <CheckboxField label="Ana sayfada öne çıkar" checked={featured} onChange={setFeatured} />
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Kaydediliyor' : product ? 'Değişiklikleri kaydet' : 'Ürünü ekle'}</PrimaryButton>
    </form>
  );
}
