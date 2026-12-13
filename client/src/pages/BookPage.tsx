import { useState } from 'react';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { StaticContactNotice } from '@/components/StaticContactNotice';
import { ContactFields } from '@/components/form/ContactFields';
import { Field, FormAlert, Honeypot, describedBy, inputClass } from '@/components/form/Field';
import { ESTIMATE_LABEL } from '@/components/EstimatePanel';
import { Button } from '@/components/ui/Button';
import { usePage, useShowPrices, useTours } from '@/hooks/queries';
import { useMounted } from '@/hooks/useMounted';
import { ApiError, apiPost, submitErrorMessage } from '@/lib/api';
import { formatDays, formatUsd } from '@/lib/format';
import { zodResolver } from '@/lib/zodResolver';
import { LIMITS, bookingSchema, type Booking, type BookingInput } from '@shared/forms';
import { PRICING, bookingTotals } from '@shared/estimate';
import { publicStatic } from '@/config/site';

const localToday = () => new Date().toLocaleDateString('en-CA');

export default function BookPage() {
  const page = usePage('book');
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          {publicStatic ? (
            <StaticContactNotice message="Online booking and quote requests are unavailable during this read-only launch. Please contact us directly to ask about a trip." />
          ) : (
            <BookingForm />
          )}
        </>
      )}
    </QueryState>
  );
}

function BookingForm() {
  const [params] = useSearchParams();
  // "Today" is the visitor's date: set the date input's minimum after hydration.
  const mounted = useMounted();
  const navigate = useNavigate();
  const tours = useTours();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const preselected = params.get('tour') ?? '';
  // Prices hidden (SHOW_PRICES off): the form is a quote request with no totals or deposit.
  const showPrices = useShowPrices();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput, unknown, Booking>({
    resolver: zodResolver(bookingSchema),
    mode: 'onTouched',
    defaultValues: { tourSlug: preselected, startDate: '', adults: 2, children: 0, name: '', email: '', phone: '', country: '', message: '', website: '' },
  });

  const watched = useWatch({ control });
  const tour = tours.data?.data.find((t) => t.slug === watched.tourSlug);
  const adults = Number(watched.adults);
  const children = Number(watched.children);
  const totals = showPrices && tour?.fromPriceUsd !== undefined && Number.isInteger(adults) && adults >= 1 && Number.isInteger(children) && children >= 0
    ? bookingTotals(tour.fromPriceUsd, adults, children)
    : null;

  async function onValid(data: Booking) {
    setSubmitError(null);
    try {
      const res = await apiPost<{ data: { reference: string } }>('/bookings', data);
      navigate(`/book/confirmation/${res.data.reference}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        for (const [name, messages] of Object.entries(err.fieldErrors)) {
          setError(name as FieldPath<BookingInput>, { type: 'server', message: messages[0] }, { shouldFocus: true });
        }
        if (Object.keys(err.fieldErrors).length === 0) setError('tourSlug', { type: 'server', message: err.message }, { shouldFocus: true });
      }
      setSubmitError(submitErrorMessage(err));
    }
  }

  const err = (name: keyof BookingInput) => errors[name]?.message as string | undefined;

  return (
    <div className="container-page grid gap-10 py-10 md:py-16 lg:grid-cols-[1fr_20rem]">
      <form noValidate onSubmit={handleSubmit(onValid)} className="min-w-0 space-y-10" aria-label={showPrices ? 'Booking request' : 'Quote request'}>
        <fieldset className="space-y-5">
          <legend className="text-2xl text-acacia-900">1. Your trip</legend>
          <Field id="tourSlug" label="Trip" error={err('tourSlug')}>
            {/* Key forces a remount once tours load so the preselected option is applied. */}
            <select
              key={tours.data ? 'loaded' : 'loading'}
              id="tourSlug"
              className={inputClass}
              aria-invalid={!!err('tourSlug')}
              aria-describedby={describedBy('tourSlug', undefined, err('tourSlug'))}
              {...register('tourSlug')}
            >
              <option value="">{tours.data ? 'Choose a trip' : 'Loading trips…'}</option>
              {tours.data?.data.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.title} ({formatDays(t.durationDays)}{showPrices && t.fromPriceUsd !== undefined ? `, from ${formatUsd(t.fromPriceUsd)}` : ''})
                </option>
              ))}
            </select>
          </Field>
          <Field id="startDate" label="Start date" error={err('startDate')}>
            <input id="startDate" type="date" min={mounted ? localToday() : undefined} className={inputClass} aria-invalid={!!err('startDate')} aria-describedby={describedBy('startDate', undefined, err('startDate'))} {...register('startDate')} />
          </Field>
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-5 text-2xl text-acacia-900">2. Travellers</legend>
          <Field id="adults" label="Adults" error={err('adults')}>
            <input id="adults" type="number" inputMode="numeric" min={1} max={LIMITS.maxTravellers} className={inputClass} aria-invalid={!!err('adults')} aria-describedby={describedBy('adults', undefined, err('adults'))} {...register('adults', { valueAsNumber: true })} />
          </Field>
          <Field id="children" label="Children (under 16)" error={err('children')}>
            <input id="children" type="number" inputMode="numeric" min={0} max={LIMITS.maxTravellers} className={inputClass} aria-invalid={!!err('children')} aria-describedby={describedBy('children', undefined, err('children'))} {...register('children', { valueAsNumber: true })} />
          </Field>
        </fieldset>

        <fieldset>
          <legend className="mb-5 text-2xl text-acacia-900">3. Your details</legend>
          <ContactFields register={register} errors={errors} messageLabel="Questions or special requests" />
        </fieldset>
        <Honeypot registration={register('website')} />

        <FormAlert message={submitError} />
        <div className="border-t border-sand-200 pt-6">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : showPrices ? 'Request booking' : 'Request a quote'}
          </Button>
          <p className="mt-3 text-sm text-ink-500">
            {showPrices
              ? 'No payment now. We confirm availability before asking for a deposit.'
              : 'No payment now. Our team checks availability and replies with a tailored quote.'}
          </p>
        </div>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start" aria-live="polite">
        <div className="rounded-2xl border border-sand-200 bg-white p-6">
          <h2 className="text-xl">Summary</h2>
          {!showPrices ? (
            tour ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-ink-500">Trip</dt>
                  <dd className="font-medium text-acacia-900">{tour.title}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-500">Duration</dt>
                  <dd className="font-medium text-acacia-900">{formatDays(tour.durationDays)}</dd>
                </div>
                <p className="border-t border-sand-200 pt-3 text-ink-500">Our team will reply with a tailored quote.</p>
              </dl>
            ) : (
              <p className="mt-3 text-sm text-ink-500">Choose a trip and travellers, and our team will reply with a tailored quote.</p>
            )
          ) : tour && totals ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-ink-500">Trip</dt>
                <dd className="font-medium text-acacia-900">{tour.title}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">Estimated total</dt>
                <dd className="font-medium text-acacia-900">{formatUsd(totals.totalUsd)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">Deposit ({PRICING.depositPercent}%)</dt>
                <dd className="font-medium text-acacia-900">{formatUsd(totals.depositUsd)}</dd>
              </div>
              <p className="border-t border-sand-200 pt-3 text-ink-500">{ESTIMATE_LABEL}.</p>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-ink-500">Choose a trip and travellers to see an estimate.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
