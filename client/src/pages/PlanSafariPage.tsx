import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { StaticContactNotice } from '@/components/StaticContactNotice';
import { EstimatePanel, ESTIMATE_LABEL } from '@/components/EstimatePanel';
import { ContactFields } from '@/components/form/ContactFields';
import { Field, FieldError, FormAlert, Honeypot, describedBy, inputClass } from '@/components/form/Field';
import { Button, ButtonLink } from '@/components/ui/Button';
import { usePage, useRates, useShowPrices } from '@/hooks/queries';
import { useMounted } from '@/hooks/useMounted';
import { ApiError, apiPost, submitErrorMessage } from '@/lib/api';
import { formatUsd } from '@/lib/format';
import type { PlanSafariResult } from '@/lib/types';
import { zodResolver } from '@/lib/zodResolver';
import { monthLabel, prefillMessage, readPlanPrefill } from '@/lib/planPrefill';
import { ACCOMMODATION, INTERESTS, budgetOptions, LIMITS, PLAN_STEPS, dateRangeIssue, planSafariSchema, type PlanSafari, type PlanSafariInput } from '@shared/forms';
import { estimateRange } from '@shared/estimate';
import { publicStatic } from '@/config/site';

type FieldName = FieldPath<PlanSafariInput>;
const tripHint = `Trips can be up to ${LIMITS.maxTripDays} days.`;
const localToday = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in the visitor's time zone

export default function PlanSafariPage() {
  const page = usePage('plan-my-safari');
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          {publicStatic ? (
            <StaticContactNotice message="Online trip-planning requests are unavailable during this read-only launch. Please contact us directly to discuss your trip." />
          ) : (
            <PlanForm />
          )}
        </>
      )}
    </QueryState>
  );
}

function stepOf(field: string): number {
  const i = PLAN_STEPS.findIndex((s) => (s.fields as readonly string[]).includes(field));
  return i === -1 ? PLAN_STEPS.length - 1 : i;
}

function PlanForm() {
  // Prices hidden (SHOW_PRICES off): no estimate, no rates request, amount-free budget labels.
  const showPrices = useShowPrices();
  const rates = useRates(showPrices);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<PlanSafariResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  // Choices from the home hero planner (initial values only).
  const [params] = useSearchParams();
  // "Today" is the visitor's date: set the date inputs' minimum after hydration.
  const mounted = useMounted();
  const [prefill] = useState(() => readPlanPrefill(params));

  const {
    register,
    handleSubmit,
    trigger,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PlanSafariInput, unknown, PlanSafari>({
    resolver: zodResolver(planSafariSchema),
    mode: 'onTouched',
    defaultValues: {
      arrivalDate: '',
      departureDate: '',
      adults: 2,
      children: 0,
      interests: prefill.interest ? [prefill.interest] : [],
      accommodation: 'MIDRANGE',
      name: '',
      email: '',
      phone: '',
      country: '',
      message: prefillMessage(prefill),
      website: '',
    },
  });

  // Move focus to the step heading when the step changes (not on first render).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, result]);

  const values = useWatch({ control });
  const estimate =
    showPrices && rates.data && values.accommodation
      ? estimateRange(
          {
            arrivalDate: values.arrivalDate ?? '',
            departureDate: values.departureDate ?? '',
            adults: Number(values.adults),
            children: Number(values.children),
            interests: (values.interests ?? []).filter(Boolean) as string[],
            accommodation: values.accommodation,
          },
          rates.data.data,
        )
      : null;
  const indicative = rates.data ? !rates.data.meta.allConfirmed : true;

  const current = PLAN_STEPS[step]!;
  const isLast = step === PLAN_STEPS.length - 1;

  async function next() {
    const ok = await trigger(current.fields as unknown as FieldName[], { shouldFocus: true });
    if (current.id === 'dates') {
      const issue = dateRangeIssue(values.arrivalDate ?? '', values.departureDate ?? '');
      if (issue) {
        setError('departureDate', { type: 'custom', message: issue }, { shouldFocus: true });
        return;
      }
    }
    if (ok) setStep((s) => s + 1);
  }

  async function onValid(data: PlanSafari) {
    setSubmitError(null);
    try {
      const res = await apiPost<{ data: PlanSafariResult }>('/enquiries/plan-safari', data);
      setResult(res.data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const fields = Object.entries(err.fieldErrors);
        for (const [name, messages] of fields) setError(name as FieldName, { type: 'server', message: messages[0] });
        if (fields[0]) setStep(stepOf(fields[0][0]));
      }
      setSubmitError(submitErrorMessage(err));
    }
  }

  function onInvalid(errs: Partial<Record<string, unknown>>) {
    const first = PLAN_STEPS.findIndex((s) => s.fields.some((f) => f in errs));
    if (first !== -1) setStep(first);
  }

  if (result) {
    return (
      <section className="container-page max-w-3xl py-14 md:py-20" aria-labelledby="thanks">
        <h2 id="thanks" ref={headingRef} tabIndex={-1} className="text-3xl md:text-4xl">
          Thank you. Your request is on its way.
        </h2>
        <p className="mt-4 text-lg text-ink-700">
          We have emailed you a copy. Our team will review your plans and send you a tailored quote.
        </p>
        {showPrices && (
        <div className="mt-8">
          <EstimatePanel
            lowUsd={result.estimate?.lowUsd}
            highUsd={result.estimate?.highUsd}
            days={result.estimate?.days}
            indicative={indicative}
            emptyText="We will include pricing in your tailored quote."
          />
        </div>
        )}
        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink to="/safaris">Browse safaris</ButtonLink>
          {showPrices && (
            <ButtonLink to="/rate-guide" variant="ghost">
              See the rate guide
            </ButtonLink>
          )}
        </div>
      </section>
    );
  }

  const err = (name: keyof PlanSafariInput) => errors[name]?.message as string | undefined;

  return (
    <div className="container-page grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_20rem] lg:gap-14">
      <form noValidate onSubmit={handleSubmit(onValid, onInvalid)} className="min-w-0 rounded-3xl border border-sand-200 bg-white p-6 shadow-[0_24px_60px_-40px_rgb(31_26_20/0.5)] md:p-10" aria-labelledby="step-heading">
        {(prefill.interest || prefill.month) && (
          <p className="mb-6 rounded-xl border border-sand-200 bg-sand-100 px-4 py-3 text-sm text-ink-700" data-prefill>
            We have started your plan with{' '}
            {[prefill.interest && (prefill.interest === 'KILIMANJARO' ? 'a Kilimanjaro climb' : 'a wildlife safari'), prefill.month && `travel in ${monthLabel(prefill.month)}`]
              .filter(Boolean)
              .join(' and ')}
            . You can change anything below.
          </p>
        )}
        <ol className="mb-8 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Progress">
          {PLAN_STEPS.map((s, i) => (
            <li key={s.id} aria-current={i === step ? 'step' : undefined} className={i === step ? 'font-semibold text-acacia-900' : i < step ? 'text-acacia-700' : 'text-ink-500'}>
              <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-current text-xs">{i + 1}</span>
              {s.title}
            </li>
          ))}
        </ol>

        <h2 id="step-heading" ref={headingRef} tabIndex={-1} className="text-3xl focus:outline-none">
          <span className="sr-only">
            Step {step + 1} of {PLAN_STEPS.length}:{' '}
          </span>
          {current.title}
        </h2>

        <div className="mt-6 space-y-6">
          {/* All steps stay mounted (hidden when inactive) so values persist and the resolver sees every field. */}
          <div hidden={current.id !== 'dates'} className="grid gap-5 sm:grid-cols-2">
            <Field id="arrivalDate" label="Arrival in Tanzania" error={err('arrivalDate')}>
              <input id="arrivalDate" type="date" min={mounted ? localToday() : undefined} className={inputClass} aria-invalid={!!err('arrivalDate')} aria-describedby={describedBy('arrivalDate', undefined, err('arrivalDate'))} {...register('arrivalDate')} />
            </Field>
            <Field id="departureDate" label="Departure" error={err('departureDate')} hint={tripHint}>
              <input id="departureDate" type="date" min={values.arrivalDate || (mounted ? localToday() : undefined)} className={inputClass} aria-invalid={!!err('departureDate')} aria-describedby={describedBy('departureDate', tripHint, err('departureDate'))} {...register('departureDate')} />
            </Field>
          </div>

          <div hidden={current.id !== 'travellers'} className="grid gap-5 sm:grid-cols-2">
            <Field id="adults" label="Adults" error={err('adults')}>
              <input id="adults" type="number" inputMode="numeric" min={1} max={LIMITS.maxTravellers} className={inputClass} aria-invalid={!!err('adults')} aria-describedby={describedBy('adults', undefined, err('adults'))} {...register('adults', { valueAsNumber: true })} />
            </Field>
            <Field id="children" label="Children (under 16)" error={err('children')}>
              <input id="children" type="number" inputMode="numeric" min={0} max={LIMITS.maxTravellers} className={inputClass} aria-invalid={!!err('children')} aria-describedby={describedBy('children', undefined, err('children'))} {...register('children', { valueAsNumber: true })} />
            </Field>
          </div>

          <fieldset hidden={current.id !== 'interests'} aria-describedby={err('interests') ? 'interests-error' : undefined}>
            <legend className="mb-3 text-ink-700">What would you like to do? Choose all that apply.</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {INTERESTS.map((i) => (
                <label key={i.value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand-300 bg-white p-4 has-[:checked]:border-acacia-700 has-[:checked]:bg-acacia-700/5">
                  <input type="checkbox" value={i.value} className="h-5 w-5 accent-acacia-800" {...register('interests')} />
                  {i.label}
                </label>
              ))}
            </div>
            <FieldError id="interests-error" message={err('interests')} />
          </fieldset>

          <div hidden={current.id !== 'style'} className="space-y-6">
            <Field id="budget" label="Budget per person (excluding international flights)" error={err('budget')}>
              <select id="budget" className={inputClass} defaultValue="" aria-invalid={!!err('budget')} aria-describedby={describedBy('budget', undefined, err('budget'))} {...register('budget')}>
                <option value="" disabled>
                  Choose a budget
                </option>
                {budgetOptions(showPrices).map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </Field>
            <fieldset aria-describedby={err('accommodation') ? 'accommodation-error' : undefined}>
              <legend className="mb-3 text-sm font-medium text-ink-700">Accommodation level</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {ACCOMMODATION.map((a) => (
                  <label key={a.value} className="flex cursor-pointer flex-col gap-1 rounded-xl border border-sand-300 bg-white p-4 has-[:checked]:border-acacia-700 has-[:checked]:bg-acacia-700/5">
                    <span className="flex items-center gap-2 font-medium text-acacia-900">
                      <input type="radio" value={a.value} className="h-4 w-4 accent-acacia-800" {...register('accommodation')} />
                      {a.label}
                    </span>
                    <span className="text-sm text-ink-500">{a.description}</span>
                  </label>
                ))}
              </div>
              <FieldError id="accommodation-error" message={err('accommodation')} />
            </fieldset>
          </div>

          <div hidden={current.id !== 'contact'}>
            <ContactFields register={register} errors={errors} />
          </div>
          <Honeypot registration={register('website')} />

          <FormAlert message={submitError} />

          <div className="flex flex-wrap gap-3 border-t border-sand-200 pt-6">
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            {isLast ? (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send my request'}
              </Button>
            ) : (
              <Button onClick={next}>Continue</Button>
            )}
          </div>
          <p className="text-sm text-ink-500">
            No payment is taken. Prefer a set itinerary? <Link to="/safaris" className="text-earth-700 underline">Browse our safaris</Link>.
          </p>
        </div>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        {showPrices ? (
          <>
            <EstimatePanel lowUsd={estimate?.lowUsd} highUsd={estimate?.highUsd} days={estimate?.days} indicative={indicative} />
            {estimate && (
              <p className="mt-3 text-sm text-ink-500">
                About {formatUsd(Math.round(estimate.perPersonUsd / estimate.days))} per person per day. {ESTIMATE_LABEL}.
              </p>
            )}
          </>
        ) : (
          // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
          <div className="rounded-2xl bg-sand-100 p-6" data-quote-panel>
            <h2 className="text-xl">Your tailored quote</h2>
            <p className="mt-2 text-sm text-ink-700">
              Every trip is planned around your dates, interests and comfort level. Our team reviews your request and replies with a tailored, itemised quote.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
