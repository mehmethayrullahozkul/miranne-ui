import { useState, type ChangeEvent } from 'react';
import { FormField } from '../../components/FormField';
import { CATEGORY_PREFIX, PRODUCT_DETAIL_PREFIX } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import { slugify } from '../../utils/slug';

type FieldProps = { value: string; error?: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void };
/** Formda `name` ve `slug` alanları bulunmalıdır; `useForm` sonucundan verilir. */
interface SlugForm { field: (key: 'name' | 'slug') => FieldProps; set: (key: 'name' | 'slug', value: string) => void }

/**
 * Yeni kayıtta ad yazıldıkça link belirtecini önerir. Alan elle değiştirilince öneri durur, boşaltılınca yeniden başlar.
 * Kayıtlı belirteç (`saved`) ad değişince hiç değişmez: yayımlanmış adres farkında olmadan bozulmasın.
 */
export function useSlugFields({ field, set }: SlugForm, saved?: string) {
  const [edited, setEdited] = useState(false);
  const name = field('name');
  const slug = field('slug');
  const follow = (value: string) => { if (saved === undefined && !edited) set('slug', slugify(value)); };
  return {
    name: { ...name, onChange: (event: ChangeEvent<HTMLInputElement>) => { name.onChange(event); follow(event.target.value); } },
    slug: {
      ...slug, saved,
      onChange: (event: ChangeEvent<HTMLInputElement>) => { slug.onChange(event); setEdited(event.target.value !== ''); },
      onBlur: () => { if (!slug.value) follow(name.value); },
    },
  };
}

interface SlugFieldProps extends FieldProps { id: string; page: 'product' | 'category'; saved?: string; onBlur: () => void }

export function SlugField({ page, saved, ...props }: SlugFieldProps) {
  const { environment: { config } } = useRuntime();
  const prefix = page === 'product' ? PRODUCT_DETAIL_PREFIX : CATEGORY_PREFIX;
  return (
    <div className="slug-field wide">
      <FormField label="Link belirteci" autoCapitalize="none" autoComplete="off" spellCheck={false} hint={`${config.hosts.storefront[0]}${prefix}${props.value.trim()}`} {...props} />
      {/* Bölge hep sayfadadır: ekran okuyucu yalnızca var olan bölgeye eklenen metni güvenle okur. */}
      <div role="status">{saved !== undefined && props.value.trim() !== saved && <p className="slug-warning">Link belirteci değiştirilirse eski linkler bozulur: paylaşılmış bağlantılar ve Google sonuçları bu sayfayı açmaz.</p>}</div>
    </div>
  );
}
