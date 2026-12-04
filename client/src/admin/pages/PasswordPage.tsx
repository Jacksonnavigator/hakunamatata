import { useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { changePasswordSchema, PASSWORD_MIN } from '@shared/admin';
import type { z } from 'zod';
import { ApiError } from '@/lib/api';
import { zodResolver } from '@/lib/zodResolver';
import { Button } from '@/components/ui/Button';
import { Field, describedBy, inputClass } from '@/components/form/Field';
import { admin } from '../api';
import { AdminHead, Notice, PageHeader } from '../ui';

type Input = z.input<typeof changePasswordSchema>;

export default function PasswordPage() {
  const [done, setDone] = useState(false);
  const [error, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, setError, reset, formState } = useForm<Input>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const e = (k: keyof Input) => formState.errors[k]?.message;

  async function onSubmit(values: Input) {
    setDone(false);
    setFormError(null);
    try {
      await admin.post('/auth/password', values);
      reset();
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        for (const [k, msgs] of Object.entries(err.fieldErrors)) setError(k as FieldPath<Input>, { message: msgs[0] });
      } else setFormError('Could not change the password. Please try again.');
    }
  }

  const hint = `At least ${PASSWORD_MIN} characters. A long passphrase is best.`;
  return (
    <div className="max-w-md">
      <AdminHead title="Change password" />
      <PageHeader title="Change password" />
      <p className="mb-6 text-ink-700">Changing your password signs out every other session.</p>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field id="currentPassword" label="Current password" error={e('currentPassword')}>
          <input id="currentPassword" type="password" autoComplete="current-password" className={inputClass} aria-invalid={!!e('currentPassword')} aria-describedby={describedBy('currentPassword', undefined, e('currentPassword'))} {...register('currentPassword')} />
        </Field>
        <Field id="newPassword" label="New password" hint={hint} error={e('newPassword')}>
          <input id="newPassword" type="password" autoComplete="new-password" className={inputClass} aria-invalid={!!e('newPassword')} aria-describedby={describedBy('newPassword', hint, e('newPassword'))} {...register('newPassword')} />
        </Field>
        <Field id="confirmPassword" label="Confirm new password" error={e('confirmPassword')}>
          <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} aria-invalid={!!e('confirmPassword')} aria-describedby={describedBy('confirmPassword', undefined, e('confirmPassword'))} {...register('confirmPassword')} />
        </Field>
        {done && <Notice tone="success">Password changed. Other sessions have been signed out.</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Saving…' : 'Change password'}
        </Button>
      </form>
    </div>
  );
}
