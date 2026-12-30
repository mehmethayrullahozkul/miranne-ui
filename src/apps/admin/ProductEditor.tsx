import { useState } from 'react';
import { CheckboxField, FormField, SelectField, TextAreaField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { IMAGE_COPIES_REJECTED, PRODUCT_SLUG_TAKEN } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Category, Product, SizeGroup } from '../../models';
import { formatCurrency } from '../../utils/formatters';
import { useForm, useLoad } from './adminHooks';
import { adminHref, listHref, openAdmin } from './adminRoute';
import { categoryPath, productRules } from './adminRules';
import { AdminHeader, ConfirmDialog, Loaded, Panel } from './adminUi';
import { IMAGE_TYPES, imageError, ProductImages } from './ProductImages';
import { sizeStockError, SizeStockFields, sizeStockOf, toSizesInput } from './SizeStockFields';
import { SlugField, useSlugFields } from './SlugField';
import { StockEditor } from './StockEditor';

const BACK = { section: 'products', label: 'Ürünler' } as const;

export function ProductEditor({ id }: { id: string }) {
  const { services } = useRuntime();
  const isNew = id === 'yeni';
  const state = useLoad(async () => {
    const [product, categories, sizeGroups, storePreparationDays] = await Promise.all([
      isNew ? undefined : services.admin.getProduct(id), services.admin.getCategories(), services.admin.getSizeGroups(),
      isNew ? services.admin.getStoreInfo().then((info) => info.preparationDays) : 0,
    ]);
    return { product, categories, sizeGroups, storePreparationDays: product?.storePreparationDays ?? storePreparationDays };
  }, [id, isNew, services]);
  const [removing, setRemoving] = useState(false);
  const showToast = useToast();

  return (
    <>
      <AdminHeader back={BACK} title={isNew ? 'Yeni ürün' : state.data?.product?.name ?? 'Ürün'} />
      <Loaded {...state}>
        {({ product, categories, sizeGroups, storePreparationDays }) => {
          const replace = (next: Product) => state.setData({ product: next, categories, sizeGroups, storePreparationDays: next.storePreparationDays });
          return (
            <div className="admin-columns">
              <Panel title="Ürün bilgileri"><ProductForm product={product} categories={categories} sizeGroups={sizeGroups} storePreparationDays={storePreparationDays} onSaved={replace} /></Panel>
              {product && (
                <div className="admin-stack">
                  <Panel title="Ölçüler ve stok"><StockEditor key={stockKey(product)} product={product} groups={sizeGroups} onSaved={state.reload} /></Panel>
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

/** Stok sunucuda değiştiyse (ör. yeni sipariş) stok formu güncel değerlerle yeniden açılır. */
const stockKey = (product: Product) => product.sizes.map((size) => `${size.sizeOptionId}:${size.stockQuantity}`).join();

function ProductForm({ product, categories, sizeGroups, storePreparationDays, onSaved }: { product?: Product; categories: Category[]; sizeGroups: SizeGroup[]; storePreparationDays: number; onSaved: (product: Product) => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [active, setActive] = useState(product?.active ?? true);
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [image, setImage] = useState<File | null>(null);
  const [sizes, setSizes] = useState(() => sizeStockOf());
  const { form, values, errors, field, set, saving, submit } = useForm({
    initial: () => ({
      name: product?.name ?? '', slug: product?.slug ?? '', sku: product?.sku ?? '', categoryId: product?.categoryId ?? '', description: product?.description ?? '',
      material: product?.material ?? '', careInstructions: product?.careInstructions ?? '', preparationDays: String(product?.preparationDays || ''),
      price: product ? String(product.originalPrice ?? product.price) : '', discountPercentage: String(product?.discountPercentage ?? ''), sizes: '', image: '',
    }),
    rules: productRules,
    extra: [active, featured, sizes, image?.name],
    fieldOfError: { [PRODUCT_SLUG_TAKEN]: 'slug', [IMAGE_COPIES_REJECTED]: 'image' },
    check: () => {
      if (product) return {};
      const imageProblem = image ? imageError(image) : 'Ürün görseli seçin.'; const sizesProblem = sizeStockError(sizes);
      return { ...(imageProblem && { image: imageProblem }), ...(sizesProblem && { sizes: sizesProblem }) };
    },
  });

  const slugFields = useSlugFields({ field, set }, product?.slug);
  const discount = Number(values.discountPercentage); const price = Number(values.price);
  const save = submit(async () => {
    const input = {
      name: values.name.trim(), slug: values.slug.trim(), sku: values.sku.trim(), categoryId: values.categoryId, description: values.description.trim(), active, featured,
      material: values.material.trim(), careInstructions: values.careInstructions.trim(), preparationDays: Number(values.preparationDays),
      price, discountPercentage: discount > 0 ? discount : undefined,
    };
    if (product) { onSaved(await services.admin.updateProduct(product.id, input)); showToast('Ürün kaydedildi'); return; }
    const created = await services.admin.createProduct({ ...input, ...toSizesInput(sizes), image: image ?? undefined });
    showToast('Ürün eklendi');
    openAdmin(adminHref('products', created.id));
  });

  return (
    <form className="admin-form" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <FormField id="product-name" className="wide" label="Ürün adı" {...slugFields.name} />
      <SlugField id="product-slug" page="product" {...slugFields.slug} />
      <SelectField id="product-category" label="Kategori" {...field('categoryId')}>
        <option value="">Seçin</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{categoryPath(category, categories)}</option>)}
      </SelectField>
      <FormField id="product-sku" label="SKU (ürün kodu)" {...field('sku')} />
      <FormField id="product-price" label="Fiyat (TL)" type="number" inputMode="decimal" min="0.01" step="0.01" {...field('price')} />
      <FormField id="product-discount" label="İndirim (%)" type="number" inputMode="decimal" min="0" max="99.99" step="0.01" hint={discount > 0 && discount < 100 && price > 0 ? `Mağazada ${formatCurrency(price * (1 - discount / 100))} görünür` : 'İndirim yoksa boş bırakın'} {...field('discountPercentage')} />
      <TextAreaField id="product-description" className="wide" label="Açıklama" rows={5} {...field('description')} />
      <FormField id="product-material" label="Malzeme" hint="Örneğin 925 ayar gümüş. Boş bırakılırsa gösterilmez" {...field('material')} />
      <FormField id="product-preparation" label="Hazırlık süresi (iş günü)" type="number" inputMode="numeric" min="1" max="20" step="1" hint={storePreparationDays ? `Boş bırakılırsa mağaza geneli kullanılır: ${storePreparationDays} iş günü` : 'Boş bırakılırsa gösterilmez; mağaza geneli de belirlenmemiş'} {...field('preparationDays')} />
      <TextAreaField id="product-care" className="wide" label="Bakım" rows={4} hint="Satır sonları ürün sayfasında korunur. Boş bırakılırsa gösterilmez" {...field('careInstructions')} />
      {!product && (
        <>
          <SizeStockFields groups={sizeGroups} value={sizes} error={errors.sizes} onChange={(next) => { setSizes(next); set('sizes', ''); }} />
          <FormField id="product-image" label="Ürün görseli" type="file" accept={IMAGE_TYPES.join(',')} error={errors.image} hint="JPEG, PNG veya WebP, en fazla 10 MB" onChange={(event) => { setImage(event.target.files?.[0] ?? null); set('image', ''); }} />
        </>
      )}
      <CheckboxField label="Satışta" checked={active} onChange={setActive} />
      <CheckboxField label="Ana sayfada öne çıkar" checked={featured} onChange={setFeatured} />
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Kaydediliyor' : product ? 'Değişiklikleri kaydet' : 'Ürünü ekle'}</PrimaryButton>
    </form>
  );
}
