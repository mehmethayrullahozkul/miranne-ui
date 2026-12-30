import { useState } from 'react';
import { FormField, TextAreaField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { AdminStoreInfo } from '../../models';
import { useForm, useLoad } from './adminHooks';
import { listHref } from './adminRoute';
import { storeInfoRules } from './adminRules';
import { AdminHeader, Loaded, Panel } from './adminUi';
import { IMAGE_TYPES, imageError } from './ProductImages';

/** İletişim sayfasında ve sayfa altında görünen bilgiler, ETBİS kaydı ve sipariş bildirim adresi. */
export function StoreInfoSection() {
  const { services } = useRuntime();
  const state = useLoad(() => services.admin.getStoreInfo(), [services]);
  return (
    <>
      <AdminHeader title="Mağaza bilgileri" note="Boş bıraktığınız bilgi mağazada gösterilmez." />
      <Loaded {...state}>
        {(info) => <StoreInfoForm key={info.etbisQrCodeUrl} info={info} onSaved={state.setData} />}
      </Loaded>
    </>
  );
}

function StoreInfoForm({ info, onSaved }: { info: AdminStoreInfo; onSaved: (info: AdminStoreInfo) => void }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const { etbisQrCodeUrl, ...details } = info;
  const [qrCode, setQrCode] = useState<File | null>(null);
  const { form, values, errors, set, field, saving, submit } = useForm({
    initial: { ...details, preparationDays: String(info.preparationDays || ''), qrCode: '' },
    rules: storeInfoRules,
    extra: qrCode?.name,
    check: ({ etbisUrl }) => {
      const problem = qrCode && (imageError(qrCode) ?? (etbisUrl.trim() ? undefined : 'QR kodu için ETBİS bağlantısını da yazın.'));
      return problem ? { qrCode: problem } : {};
    },
  });
  const save = submit(async ({ qrCode: _fileField, ...changed }) => {
    onSaved(await admin.updateStoreInfo({ ...changed, preparationDays: Number(changed.preparationDays), etbisQrCode: qrCode ?? undefined }));
    showToast('Mağaza bilgileri kaydedildi');
  });

  return (
    <form className="admin-stack" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <Panel title="İletişim">
        <div className="admin-form">
          <FormField id="store-email" label="E-posta" type="email" {...field('email')} />
          <FormField id="store-phone" label="Telefon" type="tel" {...field('phone')} />
          <FormField id="store-hours" label="Çalışma saatleri" hint="Örneğin Hafta içi 10.00-18.00" {...field('workingHours')} />
        </div>
      </Panel>
      <Panel title="Satıcı">
        <div className="admin-form">
          <FormField id="store-legal-name" label="Ad soyad veya unvan" {...field('legalName')} />
          <TextAreaField id="store-address" className="wide" label="Açık adres" rows={2} {...field('address')} />
          <FormField id="store-tax-office" label="Vergi dairesi (isteğe bağlı)" {...field('taxOffice')} />
          <FormField id="store-tax-number" label="Vergi numarası (isteğe bağlı)" hint="Herkese görünür. TC kimlik numaranızı yazmayın" {...field('taxNumber')} />
        </div>
      </Panel>
      <Panel title="ETBİS">
        <div className="admin-form">
          <FormField id="store-etbis" className="wide" label="ETBİS bağlantısı" type="url" placeholder="https://" hint="Boş bırakıp kaydederseniz bağlantı ve QR kodu sayfa altından kalkar" {...field('etbisUrl')} />
          <FormField id="store-etbis-qr" className="wide" label={etbisQrCodeUrl ? 'Yeni QR kodu (isteğe bağlı)' : 'QR kodu'} type="file" accept={IMAGE_TYPES.join(',')} error={errors.qrCode} hint="JPEG, PNG veya WebP, en fazla 10 MB" onChange={(event) => { setQrCode(event.target.files?.[0] ?? null); set('qrCode', ''); }} />
          {etbisQrCodeUrl && values.etbisUrl.trim() && <img className="store-qr" src={etbisQrCodeUrl} alt="Mağazada görünen ETBİS QR kodu" width={120} height={120} />}
        </div>
      </Panel>
      <Panel title="Hazırlık süresi">
        <div className="admin-form">
          <FormField id="store-preparation" className="wide" label="Hazırlık süresi (iş günü)" type="number" inputMode="numeric" min="1" max="20" step="1" hint="Ödeme onayından kargoya verilişe kadar geçen süre. Kendi süresi olmayan ürünlerde görünür, boşsa gösterilmez" {...field('preparationDays')} />
          <p className="admin-note wide">Ön bilgilendirme formu, Mesafeli satış sözleşmesi ile Teslimat ve iade metinlerinde aynı süre yazmalıdır. Metinler kendiliğinden değişmez; süreyi <a href={listHref('texts')}>Yasal metinler</a> bölümünde siz güncelleyin.</p>
        </div>
      </Panel>
      <Panel title="Sipariş bildirimi">
        <div className="admin-form">
          <FormField id="store-notification" className="wide" label="Yeni siparişlerin bildirileceği e-posta" type="email" hint="Müşterilere gösterilmez. Boşsa yeni siparişler size e-postayla bildirilmez" {...field('orderNotificationEmail')} />
        </div>
      </Panel>
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Kaydediliyor' : 'Değişiklikleri kaydet'}</PrimaryButton>
    </form>
  );
}
