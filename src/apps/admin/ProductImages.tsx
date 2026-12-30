import { useRef, useState } from 'react';
import { Badge } from '../../components/Badge';
import { TextAreaField } from '../../components/FormField';
import { Icon } from '../../components/Icon';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Photo } from '../../components/Photo';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Product, ProductImage } from '../../models';
import { PHOTO_FRAMES } from '../../utils/photoFrames';
import { errorText, useForm } from './adminHooks';
import { altTextRules } from './adminRules';
import { ConfirmDialog } from './adminUi';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
/** Backend'deki `spring.servlet.multipart.max-file-size` ile aynıdır. */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function imageError(file: File): string | undefined {
  if (!IMAGE_TYPES.includes(file.type)) return 'JPEG, PNG veya WebP biçiminde bir görsel seçin.';
  return file.size > MAX_IMAGE_BYTES ? 'Görsel 10 MB\'tan büyük olamaz.' : undefined;
}

export function ProductImages({ product, onChanged }: { product: Product; onChanged: (product: Product) => void }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<ProductImage | null>(null);
  const images = [...product.images].sort((left, right) => left.displayOrder - right.displayOrder);

  const run = async (action: () => Promise<Product>, done: string) => {
    setBusy(true);
    try { onChanged(await action()); showToast(done); }
    catch (caught) { showToast(errorText(caught), { tone: 'error' }); }
    finally { setBusy(false); }
  };
  const upload = async (files: File[]) => {
    const problem = files.map(imageError).find(Boolean);
    if (problem) { showToast(problem, { tone: 'error' }); return; }
    if (!files.length) return;
    // Sırayla yüklenir: backend her yüklemede ürünün bütün görsel listesini yeniden kaydeder.
    await run(async () => {
      let latest = product;
      for (const file of files) latest = await admin.uploadProductImage(product.id, file, product.name);
      return latest;
    }, files.length > 1 ? `${files.length} görsel eklendi` : 'Görsel eklendi');
  };
  const move = (index: number, offset: number) => {
    const ids = images.map((image) => image.id);
    [ids[index], ids[index + offset]] = [ids[index + offset], ids[index]];
    void run(() => admin.reorderImages(product.id, ids), 'Görsel sırası değişti');
  };

  return (
    <>
      <ul className="admin-images">
        {images.map((image, index) => (
          <li key={image.id}>
            <Photo image={image} frame={PHOTO_FRAMES.adminImage} alt={image.altText} />
            <div>
              {image.isPrimary ? <Badge tone="primary">Ana görsel</Badge> : <button type="button" className="text-link" disabled={busy} onClick={() => void run(() => admin.setPrimaryImage(product.id, image.id), 'Ana görsel değişti')}>Ana görsel yap</button>}
              {!image.isPrimary && <button type="button" className="text-link danger" disabled={busy} onClick={() => setRemoving(image)}>Sil</button>}
            </div>
            <span className="image-order">
              <button type="button" className="icon-button" aria-label={`${index + 1}. görseli öne al`} disabled={busy || index === 0} onClick={() => move(index, -1)}><Icon name="back" size={18} /></button>
              <button type="button" className="icon-button" aria-label={`${index + 1}. görseli arkaya al`} disabled={busy || index === images.length - 1} onClick={() => move(index, 1)}><Icon name="chevron" size={18} /></button>
            </span>
            <AltTextForm key={image.altText} productId={product.id} image={image} position={index + 1} onChanged={onChanged} />
          </li>
        ))}
      </ul>
      <input ref={input} hidden type="file" multiple accept={IMAGE_TYPES.join(',')} onChange={(event) => { void upload([...(event.target.files ?? [])]); event.target.value = ''; }} />
      <PrimaryButton type="button" variant="secondary" fullWidth={false} disabled={busy} onClick={() => input.current?.click()}>{busy ? 'İşleniyor' : 'Görsel ekle'}</PrimaryButton>
      <p className="admin-note">JPEG, PNG veya WebP, en fazla 10 MB. Ana görseli silmek için önce başka bir görseli ana görsel yapın. Görsel açıklamasında ürünün o fotoğrafta nasıl göründüğünü kısaca yazın; ekran okuyucular bunu okur, görsel açılmazsa yerinde görünür.</p>
      {removing && (
        <ConfirmDialog
          request={{ title: 'Görsel silinsin mi?', actionLabel: 'Görseli sil', danger: true, onConfirm: async () => { await admin.deleteProductImage(product.id, removing.id); onChanged(await admin.getProduct(product.id)); showToast('Görsel silindi'); } }}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}

function AltTextForm({ productId, image, position, onChanged }: { productId: string; image: ProductImage; position: number; onChanged: (product: Product) => void }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const { form, values, field, saving, submit } = useForm({ initial: { altText: image.altText }, rules: altTextRules });
  const save = submit(async ({ altText }) => {
    onChanged(await admin.updateImageAltText(productId, image.id, altText.trim()));
    showToast('Görsel açıklaması kaydedildi');
  });
  return (
    <form className="image-alt" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <TextAreaField id={`image-alt-${image.id}`} label={`${position}. görselin açıklaması`} rows={2} maxLength={200} {...field('altText')} />
      {values.altText !== image.altText && <button className="text-link" disabled={saving}>Açıklamayı kaydet</button>}
    </form>
  );
}
