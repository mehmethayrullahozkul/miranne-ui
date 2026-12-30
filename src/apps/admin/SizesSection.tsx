import { useRef, useState } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { FormField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { SizeGroup } from '../../models';
import type { FieldErrors } from '../../utils/validation';
import { useForm, useLoad } from './adminHooks';
import { sizeGroupRules } from './adminRules';
import { AdminDialog, AdminHeader, ConfirmDialog, Loaded } from './adminUi';

/** Backend'deki SizeGroupRequestDto.MAX_OPTIONS ile aynıdır. */
const MAX_OPTIONS = 50;

export function SizesSection() {
  const { services } = useRuntime();
  const showToast = useToast();
  const state = useLoad(() => services.admin.getSizeGroups(), [services]);
  const [editing, setEditing] = useState<{ group?: SizeGroup } | null>(null);
  const [removing, setRemoving] = useState<SizeGroup | null>(null);

  return (
    <>
      <AdminHeader title="Ölçüler" note="Her ürün bir ölçü grubu kullanır; müşteri sipariş verirken gruptaki ölçülerden birini seçer.">
        <PrimaryButton fullWidth={false} onClick={() => setEditing({})}>Yeni ölçü grubu</PrimaryButton>
      </AdminHeader>
      <Loaded {...state}>
        {(groups) => (groups.length ? (
          <ul className="category-tree">
            {groups.map((group) => (
              <li key={group.id} className="admin-panel">
                <div className="category-row">
                  <b>{group.name}</b>
                  <span>
                    <button type="button" className="text-link" aria-label={`${group.name} grubunu düzenle`} onClick={() => setEditing({ group })}>Düzenle</button>
                    <button type="button" className="text-link danger" aria-label={`${group.name} grubunu sil`} onClick={() => setRemoving(group)}>Sil</button>
                  </span>
                </div>
                <dl className="size-list">{group.options.map((option) => <div key={option.id}><dt>{option.name}</dt><dd>{option.description}</dd></div>)}</dl>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="Henüz ölçü grubu yok" text="Ürün ekleyebilmek için önce bir ölçü grubu oluşturun. Tek ölçülü ürünler için tek seçenekli bir grup yeterli." />)}
      </Loaded>
      {editing && <SizeGroupDialog group={editing.group} onClose={() => setEditing(null)} onSaved={state.reload} />}
      {removing && (
        <ConfirmDialog
          request={{ title: `${removing.name} silinsin mi?`, text: 'Yalnızca hiçbir üründe kullanılmayan grup silinebilir. Bu işlem geri alınamaz.', actionLabel: 'Grubu sil', danger: true, onConfirm: async () => { await services.admin.deleteSizeGroup(removing.id); showToast('Ölçü grubu silindi'); await state.reload(); } }}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}

/** `id` yalnızca kayıtlı seçenekte vardır; `key` satırı formda tanır. */
interface OptionRow { key: number; id?: string; name: string; description: string }

const normalized = (name: string) => name.trim().toLocaleLowerCase('tr');

function optionError(option: OptionRow, options: OptionRow[]): string | undefined {
  if (!option.name.trim()) return 'Ölçü adını yazın.';
  return options.some((other) => other.key !== option.key && normalized(other.name) === normalized(option.name)) ? 'Bu ad grupta zaten var.' : undefined;
}

function SizeGroupDialog({ group, onClose, onSaved }: { group?: SizeGroup; onClose: () => void; onSaved: () => Promise<void> }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const nextKey = useRef(0);
  const row = (option: Omit<OptionRow, 'key'>): OptionRow => ({ key: nextKey.current++, ...option });
  const [options, setOptions] = useState<OptionRow[]>(() => (group?.options ?? [{ name: '', description: '' }]).map(row));
  const { form, errors, field, saving, submit } = useForm({
    initial: { name: group?.name ?? '' },
    rules: sizeGroupRules,
    extra: options,
    check: () => options.reduce<FieldErrors>((found, option) => { const error = optionError(option, options); return error ? { ...found, [option.key]: error } : found; }, {}),
  });
  const change = (key: number, changes: Partial<OptionRow>) => setOptions((current) => current.map((option) => (option.key === key ? { ...option, ...changes } : option)));
  const moveUp = (index: number) => setOptions((current) => current.map((option, position) => (position === index - 1 ? current[index] : position === index ? current[index - 1] : option)));

  return (
    <AdminDialog title={group ? 'Ölçü grubunu düzenle' : 'Yeni ölçü grubu'} asksBeforeClosing onClose={onClose}>
      {(close) => (
        <form className="admin-dialog-form" ref={form} noValidate onSubmit={(event) => void submit(async (values) => {
          const input = { name: values.name.trim(), options: options.map(({ id, name, description }) => ({ id, name: name.trim(), description: description.trim() })) };
          if (group) await admin.updateSizeGroup(group.id, input); else await admin.createSizeGroup(input);
          showToast(group ? 'Ölçü grubu kaydedildi' : 'Ölçü grubu eklendi');
          close(); await onSaved();
        })(event)}>
          <FormField id="size-group-name" label="Grup adı" hint="Ör. Yüzük ölçüsü, Kolye uzunluğu" autoFocus {...field('name')} />
          <ol className="size-rows" aria-label="Ölçüler">
            {options.map((option, index) => (
              <li key={option.key}>
                <FormField id={`size-name-${option.key}`} label={`${index + 1}. ölçü`} maxLength={50} value={option.name} error={errors[option.key] && optionError(option, options)} onChange={(event) => change(option.key, { name: event.target.value })} />
                <FormField id={`size-description-${option.key}`} label="Kısa açıklama (isteğe bağlı)" maxLength={200} value={option.description} onChange={(event) => change(option.key, { description: event.target.value })} />
                <div>
                  <button type="button" className="text-link" disabled={index === 0} aria-label={`${index + 1}. ölçüyü yukarı taşı`} onClick={() => moveUp(index)}>Yukarı taşı</button>
                  <button type="button" className="text-link danger" disabled={options.length === 1} aria-label={`${index + 1}. ölçüyü kaldır`} onClick={() => setOptions((current) => current.filter((other) => other.key !== option.key))}>Kaldır</button>
                </div>
              </li>
            ))}
          </ol>
          {options.length < MAX_OPTIONS && <button type="button" className="text-link" onClick={() => setOptions((current) => [...current, row({ name: '', description: '' })])}>Ölçü ekle</button>}
          {group && <p className="admin-note">Değişiklik bu grubu kullanan bütün ürünlerde görünür. Üründe kullanılan ölçü kaldırılamaz.</p>}
          <div className="admin-dialog-actions">
            <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={close}>Vazgeç</PrimaryButton>
            <PrimaryButton fullWidth={false} disabled={saving}>{group ? 'Kaydet' : 'Ekle'}</PrimaryButton>
          </div>
        </form>
      )}
    </AdminDialog>
  );
}
