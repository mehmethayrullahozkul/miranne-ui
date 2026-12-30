import { useState } from 'react';
import { Badge } from '../../components/Badge';
import { CheckboxField, FormField, SelectField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { Category, Coupon, CouponCondition } from '../../models';
import type { CouponInput } from '../../services/contracts';
import { useForm, useLoad } from './adminHooks';
import { adminHref, openAdmin } from './adminRoute';
import { categoryPath, couponRules, couponState, couponUsage } from './adminRules';
import { AdminHeader, Loaded, Panel } from './adminUi';
import { CouponMembers } from './CouponMembers';

const toDateInput = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
/** Formda düzenlenen koşullar; kuponda bunların dışında bir koşul varsa kaydederken korunur. */
const EDITED_CONDITIONS = ['MIN_ORDER_AMOUNT', 'MIN_PRODUCT_COUNT', 'CATEGORY_SPECIFIC', 'FIRST_ORDER_ONLY'];

export function CouponEditor({ id }: { id: string }) {
  const { services } = useRuntime();
  const isNew = id === 'yeni';
  const state = useLoad(async () => {
    const [coupon, categories] = await Promise.all([isNew ? undefined : services.admin.getCoupon(id), services.admin.getCategories()]);
    return { coupon, categories };
  }, [id, isNew, services]);
  const current = state.data?.coupon;
  const status = current && couponState(current);

  return (
    <>
      <AdminHeader back={{ section: 'coupons', label: 'Kuponlar' }} title={isNew ? 'Yeni kupon' : current?.code ?? 'Kupon'}>{status && <Badge tone={status.tone}>{status.label}</Badge>}</AdminHeader>
      <Loaded {...state}>
        {({ coupon, categories }) => (
          <div className="admin-columns">
            <Panel><CouponForm coupon={coupon} categories={categories} onSaved={(saved) => state.setData({ coupon: saved, categories })} /></Panel>
            {coupon && (
              <div className="admin-stack">
                <Panel title="Kullanım">
                  <dl className="admin-totals"><div><dt>Kullanılan</dt><dd>{couponUsage(coupon)}</dd></div></dl>
                  <p className="admin-note">Üye ve misafir siparişleri sayılır. İptal edilen siparişin hakkı geri gelmez.</p>
                  <a href={adminHref('orders', undefined, { ara: coupon.code })}>Bu kuponla verilen siparişler</a>
                </Panel>
                {coupon.assignmentType === 'SPECIFIC_USERS' && <Panel title="Kuponu kullanabilecek üyeler"><CouponMembers couponId={coupon.id} /></Panel>}
              </div>
            )}
          </div>
        )}
      </Loaded>
    </>
  );
}

function CouponForm({ coupon, categories, onSaved }: { coupon?: Coupon; categories: Category[]; onSaved: (coupon: Coupon) => void }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const condition = (type: string) => coupon?.conditions.find((item) => item.type === type);
  const [active, setActive] = useState(coupon?.active ?? true);
  const [visible, setVisible] = useState(coupon?.visibleToCustomers ?? true);
  const [firstOrder, setFirstOrder] = useState(Boolean(condition('FIRST_ORDER_ONLY')));
  const [categoryIds, setCategoryIds] = useState<string[]>((condition('CATEGORY_SPECIFIC')?.categoryIds ?? []) as string[]);
  const { form, values, field, saving, submit } = useForm({
    initial: () => ({
      code: coupon?.code ?? '', description: coupon?.description ?? '', discountType: coupon?.discountType ?? 'PERCENTAGE',
      discountValue: String(coupon?.discountValue ?? ''), maxDiscountAmount: String(coupon?.maxDiscountAmount ?? ''),
      validFrom: toDateInput(coupon?.validFrom ? new Date(coupon.validFrom) : new Date()), validUntil: coupon?.validUntil ? toDateInput(new Date(coupon.validUntil)) : '',
      maxUsage: coupon?.maxTotalUsage ? String(coupon.maxTotalUsage) : '', maxUsagePerUser: String(coupon?.maxUsagePerUser ?? 1),
      minAmount: String(condition('MIN_ORDER_AMOUNT')?.minAmount ?? ''), minProductCount: String(condition('MIN_PRODUCT_COUNT')?.minProductCount ?? ''),
      assignmentType: coupon?.assignmentType ?? 'ALL_USERS',
    }),
    rules: couponRules,
    extra: [active, visible, firstOrder, categoryIds],
    check: (input) => ({
      ...(input.discountType === 'PERCENTAGE' && Number(input.discountValue) > 100 ? { discountValue: 'En fazla 100 girin.' } : {}),
      ...(input.validFrom && input.validUntil && input.validUntil < input.validFrom ? { validUntil: 'Bitiş, başlangıçtan önce olamaz.' } : {}),
    }),
  });
  const percentage = values.discountType === 'PERCENTAGE';

  /** Kupon koşulu ürünün kendi kategorisine bakar; ana kategori seçilince alt kategorileri de seçilir. */
  const toggleCategory = (category: Category, checked: boolean) => {
    const ids = [category.id, ...categories.filter((item) => item.parentId === category.id).map((item) => item.id)];
    setCategoryIds((current) => (checked ? [...new Set([...current, ...ids])] : current.filter((item) => !ids.includes(item) && item !== category.parentId)));
  };
  const conditions = (): CouponCondition[] => [
    ...(coupon?.conditions ?? []).filter((item) => !EDITED_CONDITIONS.includes(item.type)),
    ...(values.minAmount ? [{ type: 'MIN_ORDER_AMOUNT', minAmount: Number(values.minAmount) }] : []),
    ...(values.minProductCount ? [{ type: 'MIN_PRODUCT_COUNT', minProductCount: Number(values.minProductCount) }] : []),
    ...(categoryIds.length ? [{ type: 'CATEGORY_SPECIFIC', categoryIds }] : []),
    ...(firstOrder ? [{ type: 'FIRST_ORDER_ONLY' }] : []),
  ];
  const save = submit(async () => {
    const input: CouponInput = {
      code: values.code.trim(), description: values.description.trim() || undefined,
      discountType: values.discountType as CouponInput['discountType'], discountValue: Number(values.discountValue),
      maxDiscountAmount: percentage && values.maxDiscountAmount ? Number(values.maxDiscountAmount) : undefined,
      // Başlangıç gününün ilk anından bitiş gününün son anına kadar (tarayıcının saat dilimi).
      validFrom: new Date(`${values.validFrom}T00:00:00`).toISOString(), validUntil: new Date(`${values.validUntil}T23:59:59.999`).toISOString(),
      maxUsage: Number(values.maxUsage || 0), maxUsagePerUser: Number(values.maxUsagePerUser),
      conditions: conditions(), assignmentType: values.assignmentType as CouponInput['assignmentType'], visibleToCustomers: visible,
    };
    if (coupon) { onSaved(await admin.updateCoupon(coupon.id, { ...input, active })); showToast('Kupon kaydedildi'); return; }
    const created = await admin.createCoupon(input);
    showToast(input.assignmentType === 'SPECIFIC_USERS' ? 'Kupon eklendi. Şimdi üyeleri seçin' : 'Kupon eklendi');
    openAdmin(adminHref('coupons', created.id));
  });

  return (
    <form className="admin-form" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <h2>İndirim</h2>
      <FormField id="coupon-code" label="Kupon kodu" autoCapitalize="characters" autoComplete="off" hint="Müşteri küçük harfle de yazabilir" {...field('code')} />
      <FormField id="coupon-description" label="Açıklama (isteğe bağlı)" {...field('description')} />
      <SelectField id="coupon-type" label="İndirim türü" {...field('discountType')}><option value="PERCENTAGE">Yüzde</option><option value="FIXED_AMOUNT">Sabit tutar</option></SelectField>
      <FormField id="coupon-value" label={percentage ? 'İndirim (%)' : 'İndirim (TL)'} type="number" inputMode="decimal" min="0.01" step="0.01" {...field('discountValue')} />
      {percentage && <FormField id="coupon-max" label="En fazla indirim (TL, isteğe bağlı)" type="number" inputMode="decimal" min="0.01" step="0.01" {...field('maxDiscountAmount')} />}

      <h2>Geçerlilik ve kullanım</h2>
      <FormField id="coupon-from" label="Başlangıç" type="date" {...field('validFrom')} />
      <FormField id="coupon-until" label="Bitiş (o gün dahil)" type="date" min={values.validFrom} {...field('validUntil')} />
      <FormField id="coupon-usage" label="Toplam kullanım sınırı" type="number" inputMode="numeric" min="1" step="1" hint="Üye ve misafir siparişlerinin toplamı. Sınır yoksa boş bırakın" {...field('maxUsage')} />
      <FormField id="coupon-per-user" label="Bir üye kaç kez kullanabilir?" type="number" inputMode="numeric" min="1" step="1" hint="Misafirlere uygulanmaz, onlarda yalnızca toplam sınır geçerlidir" {...field('maxUsagePerUser')} />
      <SelectField id="coupon-assignment" className="wide" label="Kimler kullanabilir?" {...field('assignmentType')}><option value="ALL_USERS">Herkes, misafirler dahil</option><option value="SPECIFIC_USERS">Yalnızca seçtiğim üyeler</option></SelectField>
      <CheckboxField label="Müşterilere göster" checked={visible} onChange={setVisible} />
      <p className="admin-note wide">{visible ? 'Kuponu kullanabilecek üyeler onu Kuponlarım sayfasında ve sepette görür.' : 'Kupon hiçbir listede görünmez, yalnızca kodunu bilen kullanabilir.'}</p>

      <h2>Koşullar (isteğe bağlı)</h2>
      <FormField id="coupon-min-amount" label="En az sipariş tutarı (TL)" type="number" inputMode="decimal" min="0.01" step="0.01" {...field('minAmount')} />
      <FormField id="coupon-min-count" label="En az farklı ürün sayısı" type="number" inputMode="numeric" min="1" step="1" {...field('minProductCount')} />
      <fieldset className="wide">
        <legend>Yalnızca bu kategorilerde</legend>
        <p className="admin-note">Sepette bu kategorilerden en az bir ürün olmalı. Hiçbirini seçmezseniz hepsinde geçerli olur.</p>
        <div className="admin-checks">{categories.map((category) => <CheckboxField key={category.id} label={categoryPath(category, categories)} checked={categoryIds.includes(category.id)} onChange={(checked) => toggleCategory(category, checked)} />)}</div>
      </fieldset>
      <CheckboxField label="Yalnızca üyenin ilk siparişinde (misafirlerde denetlenmez)" checked={firstOrder} onChange={setFirstOrder} />
      {coupon && <CheckboxField label="Kupon açık" checked={active} onChange={setActive} />}
      <PrimaryButton fullWidth={false} disabled={saving}>{saving ? 'Kaydediliyor' : coupon ? 'Değişiklikleri kaydet' : 'Kuponu ekle'}</PrimaryButton>
    </form>
  );
}
