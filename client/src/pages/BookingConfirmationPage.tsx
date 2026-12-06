import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { QueryState } from '@/components/QueryState';
import { ESTIMATE_LABEL } from '@/components/EstimatePanel';
import { FormAlert } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { useBooking } from '@/hooks/queries';
import { apiPost, submitErrorMessage } from '@/lib/api';
import { formatUsd } from '@/lib/format';
import type { BookingPublic } from '@/lib/types';

export default function BookingConfirmationPage() {
  const { reference = '' } = useParams();
  const booking = useBooking(reference);
  return (
    <QueryState {...booking} data={booking.data?.data}>
      {(b) => <Confirmation booking={b} />}
    </QueryState>
  );
}

function Confirmation({ booking: b }: { booking: BookingPublic }) {
  // Quote requests (prices hidden) carry no amounts or payment details: show the quote next steps only.
  const pay =
    !b.quoteRequest && b.bankTransfer && b.totalEstimateUsd !== undefined && b.depositUsd !== undefined
      ? { bank: b.bankTransfer, total: b.totalEstimateUsd, deposit: b.depositUsd }
      : null;
  const [cardError, setCardError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  async function payByCard() {
    setCardError(null);
    setRedirecting(true);
    try {
      const res = await apiPost<{ data: { url: string } }>(`/bookings/${b.reference}/checkout`, {});
      window.location.assign(res.data.url);
    } catch (err) {
      setCardError(submitErrorMessage(err));
      setRedirecting(false);
    }
  }

  return (
    <div className="container-page max-w-3xl py-12 md:py-16">
      {pay ? (
        <>
          <Seo title={`Booking request ${b.reference}`} description="Your booking request and deposit instructions." noindex />
          <p className="flex items-center gap-2 font-medium text-acacia-700">
            <CheckCircle2 aria-hidden="true" /> Booking request received
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl">Thank you. Here are your next steps.</h1>
          <p className="mt-4 text-lg text-ink-700">
            We have emailed you a copy. Our team will confirm availability and your final price.{' '}
            <strong className="text-ink-900">Please do not pay a deposit until we have confirmed your booking by email.</strong>
          </p>
        </>
      ) : (
        <>
          <Seo title={`Quote request ${b.reference}`} description="Your quote request." noindex />
          <p className="flex items-center gap-2 font-medium text-acacia-700">
            <CheckCircle2 aria-hidden="true" /> Quote request received
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl">Thank you. We will be in touch soon.</h1>
          <p className="mt-4 text-lg text-ink-700">
            We have emailed you a copy. Our team will check availability and reply with a tailored quote for your trip.
          </p>
        </>
      )}

      <section aria-labelledby="summary" className="mt-10 rounded-2xl border border-sand-200 bg-white p-6">
        <h2 id="summary" className="text-2xl">Your request</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Item label="Reference" value={<span className="font-mono">{b.reference}</span>} />
          <Item label="Trip" value={b.tour ? <Link to={`/safaris/${b.tour.slug}`} className="underline">{b.tourTitle}</Link> : b.tourTitle} />
          <Item label="Start date" value={new Date(`${b.startDate}T00:00:00Z`).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })} />
          <Item label="Travellers" value={`${b.adults} adult${b.adults === 1 ? '' : 's'}${b.children ? `, ${b.children} child${b.children === 1 ? '' : 'ren'}` : ''}`} />
          {pay && (
            <>
              <Item label="Estimated total" value={formatUsd(pay.total)} />
              <Item label={`Deposit (${b.depositPercent}%)`} value={formatUsd(pay.deposit)} />
            </>
          )}
        </dl>
        {pay && <p className="mt-4 text-sm text-ink-500">{ESTIMATE_LABEL}.</p>}
      </section>

      {pay && (
      <section aria-labelledby="deposit" className="mt-8 rounded-2xl bg-sand-100 p-6">
        <h2 id="deposit" className="text-2xl">Deposit instructions</h2>
        <p className="mt-2 text-ink-700">
          Once we confirm your booking, pay the deposit by bank transfer using your reference{' '}
          <span className="font-mono font-semibold">{b.reference}</span> as the payment description.
        </p>
        {!pay.bank.configured && (
          <p role="note" className="mt-4 rounded-xl border border-sunset-500 bg-sunset-300/30 p-4 font-medium text-ink-900">
            Bank details are not available yet. They will be provided by Hakuna Matata Tanzania with your booking confirmation.
          </p>
        )}
        <dl className="mt-4 divide-y divide-sand-300 rounded-xl bg-white">
          {pay.bank.details.map((d) => (
            <div key={d.label} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm text-ink-500">{d.label}</dt>
              <dd className={pay.bank.configured ? 'font-mono text-ink-900' : 'italic text-ink-700'}>{d.value}</dd>
            </div>
          ))}
        </dl>
        {b.cardPayments && (
          <div className="mt-6">
            <Button onClick={payByCard} disabled={redirecting}>
              {redirecting ? 'Redirecting…' : `Pay ${formatUsd(pay.deposit)} deposit by card (test mode)`}
            </Button>
            <div className="mt-3">
              <FormAlert message={cardError} />
            </div>
          </div>
        )}
      </section>
      )}
    </div>
  );
}

function Item({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-ink-500">{label}</dt>
      <dd className="font-medium text-acacia-900">{value}</dd>
    </div>
  );
}
