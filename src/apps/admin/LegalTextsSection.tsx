import { Badge } from '../../components/Badge';
import { TextAreaField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalTextType } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { LegalText } from '../../models';
import { formatDateTime } from '../../utils/formatters';
import { useForm, useLoad } from './adminHooks';
import { adminHref, listHref } from './adminRoute';
import { legalTextRules } from './adminRules';
import { AdminHeader, Loaded, Panel } from './adminUi';

const TYPES = Object.keys(LEGAL_SLUGS) as LegalTextType[];
const ACCEPTED_WITH_ORDER: LegalTextType[] = ['PRE_INFORMATION', 'DISTANCE_SALES'];
/** Hazırlık süresinin yazdığı metinler. */
const WITH_PREPARATION_DAYS: LegalTextType[] = [...ACCEPTED_WITH_ORDER, 'RETURNS'];
const versionText = ({ version, publishedAt }: LegalText) => `Sürüm ${version}, ${formatDateTime(publishedAt)}`;

export function LegalTextsSection() {
  const { services: { store } } = useRuntime();
  const state = useLoad(() => Promise.all(TYPES.map((type) => store.getLegalText(type))), [store]);
  return (
    <>
      <AdminHeader title="Yasal metinler" note="Köşeli parantezli yerleri doldurulmamış metin mağazada taslak olarak işaretlenir." />
      <Loaded {...state}>
        {(texts) => (
          <Panel>
            <ul className="admin-lines">
              {texts.map((text) => (
                <li key={text.type}>
                  <span><a href={adminHref('texts', text.type)}>{LEGAL_TITLES[text.type]}</a><small>{versionText(text)}</small></span>
                  {text.draft ? <Badge tone="low">Taslak</Badge> : <Badge tone="success">Yayında</Badge>}
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </Loaded>
    </>
  );
}

export function LegalTextEditor({ id }: { id: string }) {
  const { services: { store } } = useRuntime();
  const type = TYPES.find((item) => item === id);
  const state = useLoad(() => (type ? store.getLegalText(type) : Promise.reject(new Error('Metin bulunamadı.'))), [store, type]);
  return (
    <>
      <AdminHeader back={{ section: 'texts', label: 'Yasal metinler' }} title={type ? LEGAL_TITLES[type] : 'Metin'} note={state.data && versionText(state.data)}>
        {state.data?.draft && <Badge tone="low">Taslak</Badge>}
      </AdminHeader>
      <Loaded {...state}>
        {(text) => <Panel><LegalTextForm key={text.version} text={text} onSaved={state.setData} /></Panel>}
      </Loaded>
    </>
  );
}

function LegalTextForm({ text, onSaved }: { text: LegalText; onSaved: (text: LegalText) => void }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const { form, field, saving, submit } = useForm({ initial: { body: text.body }, rules: legalTextRules });
  const save = submit(async ({ body }) => {
    const saved = await admin.updateLegalText(text.type, body);
    showToast(saved.version === text.version ? 'Metin değişmedi' : `Sürüm ${saved.version} yayımlandı`);
    onSaved(saved);
  });
  return (
    <form className="admin-form" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <TextAreaField id="legal-body" className="wide" label="Metin" rows={24} maxLength={50000} hint="Başlık satırını “## ” ile başlatın, paragrafları boş satırla ayırın. Doldurulacak yerleri köşeli parantezle gösterebilirsiniz" {...field('body')} />
      <p className="admin-note wide">{ACCEPTED_WITH_ORDER.includes(text.type) ? 'Müşteri bu metni ödeme sayfasında onaylar ve sipariş e-postasında alır. Değişiklik eski siparişlerde onaylanan metni değiştirmez.' : 'Kaydettiğiniz metin mağazada hemen görünür.'}</p>
      {WITH_PREPARATION_DAYS.includes(text.type) && <p className="admin-note wide">Bu metindeki hazırlık süresi, <a href={listHref('store')}>Mağaza bilgileri</a> bölümündeki süreyle aynı olmalıdır.</p>}
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Yayımlanıyor' : 'Yeni sürümü yayımla'}</PrimaryButton>
    </form>
  );
}
