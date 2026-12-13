import { useRef, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { CONTACT_LIMITS, LIMITS, contactSchema, type ContactInput } from '@shared/forms';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { ContactDetails } from '@/components/ContactDetails';
import { Field, FormAlert, Honeypot, describedBy, inputClass } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { zodResolver } from '@/lib/zodResolver';
import { ApiError, apiPost, submitErrorMessage } from '@/lib/api';
import { usePage, useSiteInfo } from '@/hooks/queries';
import { publicStatic } from '@/config/site';

export default function ContactPage() {
  const page = usePage('contact');
  const info = useSiteInfo();
  const [sent, setSent] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const { register, handleSubmit, setError, formState } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', phone: '', subject: '', message: '', website: '' },
  });
  const e = (k: keyof ContactInput) => formState.errors[k]?.message;

  async function onSubmit(values: ContactInput) {
    setSubmitError(null);
    try {
      const res = await apiPost<{ data: { message: string } }>('/enquiries/contact', values);
      setSent(res.data.message);
      requestAnimationFrame(() => thanksRef.current?.focus());
    } catch (err) {
      if (err instanceof ApiError) {
        for (const [k, m] of Object.entries(err.fieldErrors)) setError(k as FieldPath<ContactInput>, { type: 'server', message: m[0] }, { shouldFocus: true });
      }
      setSubmitError(submitErrorMessage(err));
    }
  }

  const msgHint = `At least 10 and up to ${CONTACT_LIMITS.message} characters.`;
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          <div className="container-page grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_22rem] lg:gap-14">
            <section aria-labelledby="form-heading" className="min-w-0 rounded-3xl border border-sand-200 bg-white p-6 shadow-[0_24px_60px_-40px_rgb(31_26_20/0.5)] md:p-10">
              <h2 id="form-heading" className="text-3xl md:text-4xl">
                Send us a message
              </h2>
              {publicStatic ? (
                <p className="mt-6 text-ink-700">
                  Online messages are unavailable during this read-only launch. Please use the contact details listed alongside.
                </p>
              ) : sent ? (
                <div ref={thanksRef} tabIndex={-1} role="status" className="mt-6 rounded-2xl border border-acacia-700/40 bg-acacia-700/10 p-6" data-contact-sent>
                  <p className="text-lg font-semibold text-ink-900">{sent}</p>
                  <p className="mt-2 text-ink-700">We have also sent a copy to your email address.</p>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative mt-6 space-y-5" aria-labelledby="form-heading">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label="Full name" error={e('name')}>
                      <input id="name" autoComplete="name" maxLength={LIMITS.name} className={inputClass} aria-invalid={!!e('name')} aria-describedby={describedBy('name', undefined, e('name'))} {...register('name')} />
                    </Field>
                    <Field id="email" label="Email" error={e('email')}>
                      <input id="email" type="email" autoComplete="email" maxLength={LIMITS.email} className={inputClass} aria-invalid={!!e('email')} aria-describedby={describedBy('email', undefined, e('email'))} {...register('email')} />
                    </Field>
                    <Field id="phone" label="Phone or WhatsApp" optional error={e('phone')}>
                      <input id="phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} className={inputClass} aria-invalid={!!e('phone')} aria-describedby={describedBy('phone', undefined, e('phone'))} {...register('phone')} />
                    </Field>
                    <Field id="subject" label="Subject" optional error={e('subject')}>
                      <input id="subject" maxLength={CONTACT_LIMITS.subject} className={inputClass} aria-invalid={!!e('subject')} aria-describedby={describedBy('subject', undefined, e('subject'))} {...register('subject')} />
                    </Field>
                  </div>
                  <Field id="message" label="Message" hint={msgHint} error={e('message')}>
                    <textarea id="message" rows={6} maxLength={CONTACT_LIMITS.message} className={`${inputClass} h-auto py-2`} aria-invalid={!!e('message')} aria-describedby={describedBy('message', msgHint, e('message'))} {...register('message')} />
                  </Field>
                  <Honeypot registration={register('website')} />
                  <FormAlert message={submitError} />
                  <Button type="submit" size="lg" disabled={formState.isSubmitting}>
                    {formState.isSubmitting ? 'Sending…' : 'Send message'}
                  </Button>
                </form>
              )}
            </section>
            <aside aria-label="Contact details" className="lg:pt-14">
              {info.data ? <ContactDetails info={info.data.data} /> : <p className="text-ink-500">Loading contact details…</p>}
            </aside>
          </div>
        </>
      )}
    </QueryState>
  );
}
