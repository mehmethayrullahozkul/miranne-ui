import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DependencyList, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { ApiError } from '../../services/httpClient';
import { focusFirstInvalid } from '../../utils/pageFocus';
import { hasErrors, validate, type FieldErrors, type Rule } from '../../utils/validation';
import { useUnsavedChanges } from './unsavedChanges';

export const errorText = (caught: unknown, fallback = 'İşlem tamamlanamadı. Tekrar deneyin.'): string => (caught instanceof Error && caught.message ? caught.message : fallback);

/** Veriyi yükler; bağımlılık değişince yeniden yükler, geç gelen eski yanıtı yok sayar. */
export function useLoad<T>(load: () => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<{ data?: T; error: string }>({ error: '' });
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const run = ++latest.current;
    try {
      const data = await load();
      if (run === latest.current) setState({ data, error: '' });
    } catch (caught) {
      if (run === latest.current) setState((current) => ({ ...current, error: errorText(caught) }));
    }
  }, deps);
  useEffect(() => { void reload(); return () => { latest.current += 1; }; }, [reload]);
  const setData = useCallback((data: T) => { latest.current += 1; setState({ data, error: '' }); }, []);
  return { ...state, reload, setData };
}

type Values = Record<string, string>;

interface FormOptions<T extends Values> {
  initial: T | (() => T);
  rules: Partial<Record<keyof T & string, Rule>>;
  /** Birden çok alana bakan kurallar. */
  check?: (values: T) => FieldErrors;
  /** Formun `values` dışında tuttuğu alanlar; kaydedilmemiş değişiklik uyarısı bunlara da bakar. */
  extra?: unknown;
  /** Backend hata kodu -> hatanın gösterileceği alan. Burada olmayan hatalar bildirimde yazar. */
  fieldOfError?: Record<number, keyof T & string>;
}

export function useForm<T extends Values>({ initial, rules, check, extra, fieldOfError }: FormOptions<T>) {
  const showToast = useToast();
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const markSaved = useUnsavedChanges([values, extra]);

  const set = (key: keyof T & string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  /** Alan bileşenine yayılır: `<FormField {...field('name')} />` */
  const field = (key: keyof T & string) => ({
    value: values[key], error: errors[key],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(key, event.target.value),
  });
  const submit = (save: (values: T) => Promise<void>) => async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const found = { ...check?.(values), ...validate(values, rules as Record<string, Rule>) };
    setErrors(found);
    if (hasErrors(found)) {
      focusFirstInvalid(form.current);
      return;
    }
    setSaving(true);
    const undoSaved = markSaved();
    try { await save(values); }
    catch (caught) {
      undoSaved();
      const key = caught instanceof ApiError ? fieldOfError?.[caught.code ?? 0] : undefined;
      if (key) { setErrors({ [key]: errorText(caught) }); focusFirstInvalid(form.current); }
      else showToast(errorText(caught), { tone: 'error' });
    }
    finally { setSaving(false); }
  };
  return { values, errors, saving, form, set, field, submit };
}
