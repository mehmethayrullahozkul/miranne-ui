import { FormField, TextAreaField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { ShippingSettings } from '../../models';
import { shippingText } from '../../utils/shipping';
import { useForm, useLoad } from './adminHooks';
import { shippingRules } from './adminRules';
import { AdminHeader, Loaded, Panel } from './adminUi';

/** Mağazadaki kargo ücreti, ücretsiz kargo sınırı ve kargo yazısı. */
export function ShippingSection() {
  const { services } = useRuntime();
  const state = useLoad(() => services.orders.getShippingSettings(), [services]);
  return (
    <>
      <AdminHeader title="Kargo" note="Değişiklik yalnızca yeni siparişleri etkiler." />
      <Loaded {...state}>
        {(settings) => <Panel title="Kargo ücreti"><ShippingForm settings={settings} onSaved={state.setData} /></Panel>}
      </Loaded>
    </>
  );
}

function ShippingForm({ settings, onSaved }: { settings: ShippingSettings; onSaved: (settings: ShippingSettings) => void }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const { form, field, saving, submit } = useForm({
    initial: { fee: String(settings.fee), freeThreshold: settings.freeThreshold ? String(settings.freeThreshold) : '', notice: settings.notice },
    rules: shippingRules,
  });
  const save = submit(async ({ fee, freeThreshold, notice }) => {
    onSaved(await admin.updateShippingSettings({ fee: Number(fee), freeThreshold: Number(freeThreshold), notice: notice.trim() }));
    showToast('Kargo ayarları kaydedildi');
  });

  return (
    <form className="admin-form" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <FormField id="shipping-fee" label="Kargo ücreti (TL)" type="number" inputMode="decimal" min="0" step="0.01" hint="Her siparişe bir kez eklenir. Kargo ücretsizse 0 yazın" {...field('fee')} />
      <FormField id="shipping-threshold" label="Ücretsiz kargo sınırı (TL, isteğe bağlı)" type="number" inputMode="decimal" min="0.01" step="0.01" hint="Ürün toplamı kupondan önce bu tutara ulaşırsa kargo ücretsiz olur. Sınır yoksa boş bırakın" {...field('freeThreshold')} />
      <TextAreaField id="shipping-notice" className="wide" label="Mağazada görünen yazı (isteğe bağlı)" rows={2} maxLength={200} hint="Sepette, ürün sayfasında ve sayfa altında gösterilir. Boş bırakırsanız yazı ücret ve sınırdan oluşturulur" {...field('notice')} />
      <p className="admin-note wide">Şu an mağazada görünen yazı: <b>{shippingText(settings)}</b></p>
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Kaydediliyor' : 'Değişiklikleri kaydet'}</PrimaryButton>
    </form>
  );
}
