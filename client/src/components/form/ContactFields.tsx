import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { LIMITS } from '@shared/forms';
import { Field, describedBy, inputClass } from './Field';

interface ContactValues {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  message?: string;
}

/** Name, email, phone, country and message, shared by Plan My Safari and booking forms. */
export function ContactFields<T extends ContactValues>({
  register,
  errors,
  messageLabel = 'Anything else we should know?',
}: {
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  messageLabel?: string;
}) {
  // Narrowed views: these forms share the contact field names.
  const reg = register as unknown as UseFormRegister<ContactValues>;
  const err = errors as FieldErrors<ContactValues>;
  const e = (k: keyof ContactValues) => err[k]?.message;
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field id="name" label="Full name" error={e('name')}>
        <input id="name" autoComplete="name" maxLength={LIMITS.name} className={inputClass} aria-invalid={!!e('name')} aria-describedby={describedBy('name', undefined, e('name'))} {...reg('name')} />
      </Field>
      <Field id="email" label="Email" error={e('email')}>
        <input id="email" type="email" autoComplete="email" maxLength={LIMITS.email} className={inputClass} aria-invalid={!!e('email')} aria-describedby={describedBy('email', undefined, e('email'))} {...reg('email')} />
      </Field>
      <Field id="phone" label="Phone or WhatsApp" optional error={e('phone')}>
        <input id="phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} className={inputClass} aria-invalid={!!e('phone')} aria-describedby={describedBy('phone', undefined, e('phone'))} {...reg('phone')} />
      </Field>
      <Field id="country" label="Country of residence" optional error={e('country')}>
        <input id="country" autoComplete="country-name" maxLength={LIMITS.country} className={inputClass} aria-invalid={!!e('country')} aria-describedby={describedBy('country', undefined, e('country'))} {...reg('country')} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="message" label={messageLabel} optional error={e('message')} hint={`Up to ${LIMITS.message} characters.`}>
          <textarea id="message" rows={4} maxLength={LIMITS.message} className={`${inputClass} h-auto py-2`} aria-invalid={!!e('message')} aria-describedby={describedBy('message', `Up to ${LIMITS.message} characters.`, e('message'))} {...reg('message')} />
        </Field>
      </div>
    </div>
  );
}
