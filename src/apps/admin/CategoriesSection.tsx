import { useEffect, useState } from 'react';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { CheckboxField, FormField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Category } from '../../models';
import { useForm, useLoad } from './adminHooks';
import { categoryRules } from './adminRules';
import { AdminDialog, AdminHeader, ConfirmDialog, Loaded } from './adminUi';
import { IMAGE_TYPES, imageError } from './ProductImages';

/** `category` varsa düzenleme, yoksa `parent` altına (o da yoksa ana kategori olarak) ekleme. */
interface Editing { category?: Category; parent?: Category; order: number }

export function CategoriesSection() {
  const { services } = useRuntime();
  const showToast = useToast();
  const state = useLoad(() => services.admin.getCategories(), [services]);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<Category | null>(null);
  const categories = state.data ?? [];
  const roots = categories.filter((item) => !item.parentId);
  const nextOrder = (siblings: Category[]) => Math.max(0, ...siblings.map((item) => item.displayOrder)) + 1;
  const row = (category: Category) => (
    <div className="category-row">
      {category.imageUrl && <img src={category.imageUrl} alt="" />}
      <b>{category.label}</b>{!category.active && <Badge>Kapalı</Badge>}
      <span>
        <button type="button" className="text-link" aria-label={`${category.label} kategorisini düzenle`} onClick={() => setEditing({ category, order: category.displayOrder })}>Düzenle</button>
        <button type="button" className="text-link danger" aria-label={`${category.label} kategorisini sil`} onClick={() => setRemoving(category)}>Sil</button>
      </span>
    </div>
  );

  return (
    <>
      <AdminHeader title="Kategoriler" note={state.data && `${roots.length} ana kategori, ${categories.length - roots.length} alt kategori`}>
        <PrimaryButton fullWidth={false} disabled={!state.data} onClick={() => setEditing({ order: nextOrder(roots) })}>Yeni kategori</PrimaryButton>
      </AdminHeader>
      <Loaded {...state}>
        {() => (roots.length ? (
          <ul className="category-tree">
            {roots.map((root) => {
              const children = categories.filter((item) => item.parentId === root.id);
              return (
                <li key={root.id} className="admin-panel">
                  {row(root)}
                  {children.length > 0 && <ul>{children.map((child) => <li key={child.id}>{row(child)}</li>)}</ul>}
                  <button type="button" className="text-link" aria-label={`${root.label} altına kategori ekle`} onClick={() => setEditing({ parent: root, order: nextOrder(children) })}>Alt kategori ekle</button>
                </li>
              );
            })}
          </ul>
        ) : <EmptyState title="Henüz kategori yok" text="Ürün ekleyebilmek için önce bir kategori açın." />)}
      </Loaded>
      {editing && <CategoryDialog {...editing} onClose={() => setEditing(null)} onSaved={state.reload} />}
      {removing && (
        <ConfirmDialog
          request={{ title: `${removing.label} silinsin mi?`, text: 'Yalnızca içinde ürün ve alt kategori olmayan kategori silinebilir. Bu işlem geri alınamaz.', actionLabel: 'Kategoriyi sil', danger: true, onConfirm: async () => { await services.admin.deleteCategory(removing.id); showToast('Kategori silindi'); await state.reload(); } }}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}

function CategoryDialog({ category, parent, order, onClose, onSaved }: Editing & { onClose: () => void; onSaved: () => Promise<void> }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const [active, setActive] = useState(category?.active ?? true);
  const [image, setImage] = useState<File | null>(null);
  const { form, errors, field, set, saving, submit } = useForm({
    initial: { name: category?.label ?? '', displayOrder: String(order), image: '' },
    rules: categoryRules,
    extra: [active, image?.name],
    check: () => {
      const problem = image ? imageError(image) : category?.imageUrl ? undefined : 'Kategori görseli seçin.';
      return problem ? { image: problem } : {};
    },
  });
  const title = category ? 'Kategoriyi düzenle' : parent ? `${parent.label} altına kategori ekle` : 'Yeni kategori';
  return (
    <AdminDialog title={title} asksBeforeClosing onClose={onClose}>
      {(close) => (
        <form className="admin-dialog-form" ref={form} noValidate onSubmit={(event) => void submit(async (values) => {
          const input = { name: values.name.trim(), displayOrder: Number(values.displayOrder), image: image ?? undefined };
          if (category) await admin.updateCategory(category.id, { ...input, active }); else await admin.createCategory({ ...input, parentId: parent?.id });
          showToast(category ? 'Kategori kaydedildi' : 'Kategori eklendi');
          close(); await onSaved();
        })(event)}>
          <FormField id="category-name" label="Kategori adı" autoFocus {...field('name')} />
          <FormField id="category-order" label="Sıra" type="number" inputMode="numeric" min="0" step="1" hint="Küçük sayı önce gelir" {...field('displayOrder')} />
          <CategoryImagePreview image={image} currentUrl={category?.imageUrl} />
          <FormField id="category-image" label={category?.imageUrl ? 'Yeni görsel (isteğe bağlı)' : 'Kategori görseli'} type="file" accept={IMAGE_TYPES.join(',')} error={errors.image} hint="JPEG, PNG veya WebP, en fazla 10 MB" onChange={(event) => { setImage(event.target.files?.[0] ?? null); set('image', ''); }} />
          {category && <CheckboxField label="Mağaza menüsünde göster" checked={active} onChange={setActive} />}
          {category && !active && <p className="admin-note">Kategori menüden kalkar, içindeki ürünler satışta kalır.</p>}
          <div className="admin-dialog-actions">
            <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={close}>Vazgeç</PrimaryButton>
            <PrimaryButton fullWidth={false} disabled={saving}>{category ? 'Kaydet' : 'Ekle'}</PrimaryButton>
          </div>
        </form>
      )}
    </AdminDialog>
  );
}

/** Seçilen dosyayı, seçilmediyse kategorinin şimdiki görselini gösterir. */
function CategoryImagePreview({ image, currentUrl }: { image: File | null; currentUrl?: string }) {
  const [selectedUrl, setSelectedUrl] = useState('');
  useEffect(() => {
    if (!image || imageError(image)) { setSelectedUrl(''); return; }
    const url = URL.createObjectURL(image);
    setSelectedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  const url = selectedUrl || currentUrl;
  return url ? <img className="category-preview" src={url} alt={selectedUrl ? 'Seçilen görsel' : 'Kategorinin şimdiki görseli'} /> : null;
}
