import { useId, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { newsletterSchema, type NewsletterInput } from '@shared/forms';
import { zodResolver } from '@/lib/zodResolver';
import { ApiError, apiPost, submitErrorMessage } from '@/lib/api';
import { Honeypot } from '@/components/form/Field';

/** Newsletter signup with an explicit consent checkbox. tone="dark" for the footer. */
export function NewsletterSignup({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const uid = useId().replace(/:/g, '');
  const [done, setDone] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '', consent: false as unknown as true, website: '' },
  });
  const e = (k: keyof NewsletterInput) => formState.errors[k]?.message;
  const dark = tone === 'dark';
  const ids = { email: `nl-email-${uid}`, consent: `nl-consent-${uid}`, hp: `nl-hp-${uid}` };

  async function onSubmit(values: NewsletterInput) {
    setSubmitError(null);
    try {
      const res = await apiPost<{ data: { message: string } }>('/newsletter/subscribe', values);
      setDone(res.data.message);
    } catch (err) {
      if (err instanceof ApiError) for (const [k, m] of Object.entries(err.fieldErrors)) setError(k as FieldPath<NewsletterInput>, { message: m[0] });
      setSubmitError(submitErrorMessage(err));
    }
  }

  if (done) {
    return (
      <p role="status" className={dark ? 'text-sand-100' : 'text-ink-700'} data-newsletter-done>
        {done}
      </p>
    );
  }

  const errorClass = dark ? 'text-sunset-300' : 'text-earth-700';
  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative space-y-3" aria-label="Newsletter signup" data-newsletter>
      <label htmlFor={ids.email} className={`block text-sm font-medium ${dark ? 'text-sand-100' : 'text-ink-700'}`}>
        Email address
      </label>
      <div className={`flex flex-col gap-2 ${dark ? '' : 'sm:flex-row'}`}>
        <input
          id={ids.email}
          type="email"
          autoComplete="email"
          maxLength={254}
          className={`h-11 w-full min-w-0 rounded-lg border px-3 ${dark ? 'border-sand-50/30 bg-sand-50/10 text-sand-50 placeholder:text-sand-200' : 'border-sand-300 bg-white text-ink-900'}`}
          aria-invalid={!!e('email')}
          aria-describedby={e('email') ? `${ids.email}-error` : undefined}
          {...register('email')}
        />
        <button
          type="submit"
          disabled={formState.isSubmitting}
          className="h-11 shrink-0 rounded-full bg-sunset-400 px-5 text-sm font-medium text-ink-900 hover:bg-sunset-300 disabled:opacity-60"
        >
          {formState.isSubmitting ? 'Subscribing…' : 'Subscribe'}
        </button>
      </div>
      {e('email') && (
        <p id={`${ids.email}-error`} className={`text-sm font-medium ${errorClass}`}>
          {e('email')}
        </p>
      )}
      <div className="flex items-start gap-2">
        <input
          id={ids.consent}
          type="checkbox"
          className="mt-1 size-4 shrink-0 accent-sunset-400"
          aria-invalid={!!e('consent')}
          aria-describedby={e('consent') ? `${ids.consent}-error` : undefined}
          {...register('consent')}
        />
        <label htmlFor={ids.consent} className={`text-sm ${dark ? 'text-sand-200' : 'text-ink-700'}`}>
          Yes, send me occasional emails with travel tips and offers. I can unsubscribe at any time. See our{' '}
          <Link to="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </label>
      </div>
      {e('consent') && (
        <p id={`${ids.consent}-error`} className={`text-sm font-medium ${errorClass}`}>
          {e('consent')}
        </p>
      )}
      <Honeypot id={ids.hp} registration={register('website')} />
      {submitError && (
        <p role="alert" className={`text-sm ${errorClass}`}>
          {submitError}
        </p>
      )}
    </form>
  );
}
