import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LEAD_STATUSES, type LeadStatus } from '@shared/admin';
import NotFoundPage from '@/pages/NotFoundPage';
import { ApiError } from '@/lib/api';
import { inputClass } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { admin } from '../api';
import { AdminHead, Notice, PageHeader, STATUS_LABEL, StatusBadge, fmtDate, fmtDateTime } from '../ui';
import { ENQUIRY_TYPE_LABEL, usd, type BookingDetail, type EnquiryDetail, type LeadKind } from '../leads';

export default function LeadDetailPage() {
  const { kind, id } = useParams<{ kind: LeadKind; id: string }>();
  if ((kind !== 'enquiries' && kind !== 'bookings') || !id) return <NotFoundPage />;
  return <LeadDetail key={`${kind}/${id}`} kind={kind} id={id} />;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr]">
      <dt className="text-sm text-ink-500">{label}</dt>
      <dd className="break-words whitespace-pre-line text-ink-900">{children || '—'}</dd>
    </div>
  );
}

function LeadDetail({ kind, id }: { kind: LeadKind; id: string }) {
  const queryClient = useQueryClient();
  const q = useQuery({
    queryKey: ['admin', kind, 'detail', id],
    queryFn: () => admin.get<{ data: EnquiryDetail | BookingDetail }>(`/${kind}/${id}`),
    retry: false,
  });
  const [status, setStatus] = useState<LeadStatus>('NEW');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (q.data) {
      setStatus(q.data.data.status);
      setNotes(q.data.data.internalNotes ?? '');
    }
  }, [q.data]);

  const save = useMutation({
    mutationFn: () => admin.patch(`/${kind}/${id}`, { status, internalNotes: notes }),
    onSuccess: async () => {
      setSaved(true);
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  if (q.isError) return q.error instanceof ApiError && (q.error.status === 404 || q.error.status === 400) ? <NotFoundPage /> : <Notice tone="error">Could not load this lead.</Notice>;
  if (!q.data) return <p className="text-ink-500">Loading…</p>;
  const lead = q.data.data;
  const isBooking = kind === 'bookings';
  const b = lead as BookingDetail;
  const e = lead as EnquiryDetail;
  const title = isBooking ? `Booking ${b.reference}` : `Enquiry from ${e.name}`;

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setSaved(false);
    save.mutate();
  }

  return (
    <div className="max-w-4xl">
      <AdminHead title={title} />
      <p className="mb-2 text-sm">
        <Link to={`/admin/inbox/${kind}`} className="text-earth-700 underline">
          ← Back to {kind}
        </Link>
      </p>
      <PageHeader title={title}>
        <StatusBadge status={lead.status} />
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <dl className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white px-4">
          {isBooking ? (
            <>
              <Row label="Reference">
                <span className="font-mono">{b.reference}</span>
              </Row>
              <Row label="Tour">{b.tourTitle}</Row>
              <Row label="Start date">{fmtDate(b.startDate)}</Row>
              <Row label="Travellers">
                {b.adults} adults, {b.children} children
              </Row>
              <Row label="Total estimate">{usd(b.totalEstimateUsd)}</Row>
              <Row label="Deposit">{usd(b.depositUsd)}</Row>
              <Row label="Payment">{b.paymentProvider ? `${b.paymentProvider}${b.paymentRef ? ` · ${b.paymentRef}` : ''}` : 'Not started'}</Row>
            </>
          ) : (
            <>
              <Row label="Type">{ENQUIRY_TYPE_LABEL[e.type]}</Row>
              {e.tour && <Row label="Tour">{e.tour.title}</Row>}
              <Row label="Dates">
                {fmtDate(e.arrivalDate)} to {fmtDate(e.departureDate)}
              </Row>
              <Row label="Travellers">
                {e.adults} adults, {e.children} children
              </Row>
              <Row label="Interests">{e.interests?.join(', ')}</Row>
              <Row label="Budget">{e.budget}</Row>
              <Row label="Accommodation">{e.accommodation}</Row>
              <Row label="Estimate">{e.estimateLowUsd ? `${usd(e.estimateLowUsd)} – ${usd(e.estimateHighUsd)}` : null}</Row>
            </>
          )}
          <Row label="Name">{lead.name}</Row>
          <Row label="Email">
            <a href={`mailto:${lead.email}`} className="text-earth-700 underline">
              {lead.email}
            </a>
          </Row>
          <Row label="Phone">{lead.phone}</Row>
          <Row label="Country">{isBooking ? b.country : e.country}</Row>
          <Row label="Message">{lead.message}</Row>
          <Row label="Received">{fmtDateTime(lead.createdAt)}</Row>
          <Row label="Last updated">{fmtDateTime(lead.updatedAt)}</Row>
        </dl>

        <form onSubmit={onSubmit} className="space-y-4 self-start rounded-xl border border-sand-200 bg-white p-4">
          <h2 className="text-xl">Follow-up</h2>
          <div>
            <label htmlFor="lead-status" className="mb-1 block text-sm font-medium text-ink-700">
              Status
            </label>
            <select id="lead-status" value={status} onChange={(ev) => setStatus(ev.target.value as LeadStatus)} className={inputClass}>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lead-notes" className="mb-1 block text-sm font-medium text-ink-700">
              Internal notes
            </label>
            <textarea id="lead-notes" rows={8} maxLength={5000} value={notes} onChange={(ev) => setNotes(ev.target.value)} className={`${inputClass} h-auto py-2`} />
            <p className="mt-1 text-xs text-ink-500">Only visible to admins.</p>
          </div>
          {saved && !save.isPending && <Notice tone="success">Saved.</Notice>}
          {save.isError && <Notice tone="error">{save.error instanceof ApiError ? save.error.message : 'Could not save.'}</Notice>}
          <Button type="submit" variant="secondary" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </form>
      </div>
    </div>
  );
}
