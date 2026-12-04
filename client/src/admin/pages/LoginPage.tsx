import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Field, inputClass } from '@/components/form/Field';
import { admin } from '../api';
import { AdminHead, Notice } from '../ui';
import { meQueryKey } from '../AdminLayout';

/** Only same-app admin paths are allowed as a post-login redirect (no open redirect). */
const safeNext = (next: string | null) => (next && /^\/admin(\/[\w\-/?=&%.]*)?$/.test(next) && !next.startsWith('//') ? next : '/admin');

export default function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm({ defaultValues: { email: '', password: '' } });

  async function onSubmit(values: { email: string; password: string }) {
    setError(null);
    try {
      await admin.post('/auth/login', values);
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError && (err.status === 401 || err.status === 429) ? err.message : 'Sign-in failed. Please try again.');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-acacia-900 p-5">
      <AdminHead title="Sign in" />
      <div className="w-full max-w-sm rounded-2xl bg-sand-50 p-8">
        <p className="text-xs tracking-[0.18em] text-earth-700 uppercase">Hakuna Matata Tanzania</p>
        <h1 className="mt-1 text-3xl">Admin sign in</h1>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Field id="email" label="Email">
            <input id="email" type="email" autoComplete="username" required className={inputClass} {...register('email', { required: true })} />
          </Field>
          <Field id="password" label="Password">
            <input id="password" type="password" autoComplete="current-password" required className={inputClass} {...register('password', { required: true })} />
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          <Button type="submit" className="w-full" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </main>
  );
}
