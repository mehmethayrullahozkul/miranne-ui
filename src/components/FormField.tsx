import { useState, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon } from './Icon';
import { PhoneInput } from './PhoneInput';

interface FieldProps {
  id: string;
  label: string;
  /** Alanın altında kalıcı duran kısa açıklama. */
  hint?: string;
  error?: string;
}
type FormFieldProps = FieldProps & InputHTMLAttributes<HTMLInputElement>;
type SelectFieldProps = FieldProps & SelectHTMLAttributes<HTMLSelectElement>;
type TextAreaFieldProps = FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

const describedBy = ({ id, hint, error }: Pick<FieldProps, 'id' | 'hint' | 'error'>) => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

function FieldError({ id, hint, error }: Pick<FieldProps, 'id' | 'hint' | 'error'>) {
  return <>{hint && <span className="field-hint" id={`${id}-hint`}>{hint}</span>}{error && <span className="field-error" id={`${id}-error`}>{error}</span>}</>;
}

export function FormField({ label, hint, error, id, className = '', ...props }: FormFieldProps) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy({ id, hint, error })} {...props} />
      <FieldError id={id} hint={hint} error={error} />
    </div>
  );
}

/** Yazılan şifreyi gösterip gizleyen düğmeli alan. */
export function PasswordField({ label, hint, error, id, ...props }: Omit<FormFieldProps, 'type' | 'className'>) {
  const [shown, setShown] = useState(false);
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-input">
        <input id={id} type={shown ? 'text' : 'password'} autoCapitalize="none" spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={describedBy({ id, hint, error })} {...props} />
        <button type="button" className="icon-button" aria-label={`Göster: ${label}`} aria-pressed={shown} onClick={() => setShown(!shown)}><Icon name={shown ? 'eyeOff' : 'eye'} size={20} /></button>
      </div>
      <FieldError id={id} hint={hint} error={error} />
    </div>
  );
}

export function SelectField({ label, hint, error, id, className = '', ...props }: SelectFieldProps) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy({ id, hint, error })} {...props} />
      <FieldError id={id} hint={hint} error={error} />
    </div>
  );
}

export function TextAreaField({ label, hint, error, id, className = '', ...props }: TextAreaFieldProps) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy({ id, hint, error })} {...props} />
      <FieldError id={id} hint={hint} error={error} />
    </div>
  );
}

interface PhoneFieldProps { id: string; label: string; value: string; error?: string; required?: boolean; onValueChange: (value: string) => void }

export function PhoneField({ id, label, error, ...props }: PhoneFieldProps) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <PhoneInput id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      <FieldError id={id} error={error} />
    </div>
  );
}

export function CheckboxField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="checkbox-field wide"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />{label}</label>;
}
