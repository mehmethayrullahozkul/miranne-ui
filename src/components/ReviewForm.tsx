import { useState, type FormEvent } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { content } from '../content/storefrontContent';
import type { OwnReview, User } from '../models';
import { focusFirstInvalid } from '../utils/pageFocus';
import { hasErrors, MAX_REVIEW_LENGTH, reviewRules, validate, type FieldErrors } from '../utils/validation';
import { TextAreaField } from './FormField';
import { PrimaryButton } from './PrimaryButton';
import { MAX_RATING } from './Stars';

const copy = content.reviews;
const RATINGS = Array.from({ length: MAX_RATING }, (_, index) => String(index + 1));

export function ReviewForm({ productId, user, onSaved }: { productId: string; user: User; onSaved: (review: OwnReview) => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [form, setForm] = useState({ rating: '', comment: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const update = (key: keyof typeof form, value: string) => { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: undefined })); };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form, reviewRules);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) { focusFirstInvalid(event.currentTarget); return; }
    setSaving(true);
    try {
      const review = await services.reviews.create(productId, Number(form.rating), form.comment.trim());
      showToast(copy.saved);
      onSaved(review);
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : copy.saveError, { tone: 'error' });
      setSaving(false);
    }
  };

  return (
    <form className="review-form" noValidate onSubmit={(event) => void submit(event)}>
      <h3>{copy.formTitle}</h3>
      <fieldset className="rating-picker">
        <legend>{copy.rating}</legend>
        <div>
          {RATINGS.map((rating) => (
            <label key={rating} className={Number(rating) <= Number(form.rating) ? 'filled' : ''}>
              <input type="radio" name="rating" value={rating} checked={form.rating === rating} aria-invalid={Boolean(errors.rating)} aria-describedby={errors.rating ? 'rating-error' : undefined} onChange={() => update('rating', rating)} />
              <span aria-hidden="true">★</span><span className="visually-hidden">{rating} {copy.ratingSuffix}</span>
            </label>
          ))}
        </div>
        {errors.rating && <span className="field-error" id="rating-error">{errors.rating}</span>}
      </fieldset>
      <TextAreaField required id="review-comment" label={copy.comment} maxLength={MAX_REVIEW_LENGTH} hint={`${copy.publishedAs} ${user.firstName} ${user.lastName.trim().charAt(0).toLocaleUpperCase('tr-TR')}. ${copy.approvalHint}`} value={form.comment} error={errors.comment} onChange={(event) => update('comment', event.target.value)} />
      <PrimaryButton fullWidth={false} disabled={saving}>{copy.submit}</PrimaryButton>
    </form>
  );
}
