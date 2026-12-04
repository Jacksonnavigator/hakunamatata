import { useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LEAD_STATUSES } from '@shared/admin';
import NotFoundPage from '@/pages/NotFoundPage';
import { inputClass } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { admin } from '../api';
import { AdminHead, Notice, PageHeader, STATUS_LABEL, StatusBadge, fmtDate, fmtDateTime } from '../ui';
import { ENQUIRY_TYPE_LABEL, usd, type BookingRow, type EnquiryRow, type LeadKind, type Paged } from '../leads';

const selectClass = `${inputClass} w-auto pr-8`;

export default function InboxPage() {
  const { kind } = useParams<{ kind: LeadKind }>();
  if (kind !== 'enquiries' && kind !== 'bookings') return <NotFoundPage />;
  return <Inbox key={kind} kind={kind} />;
}

function Inbox({ kind }: { kind: LeadKind }) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const type = params.get('type') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [search, setSearch] = useState(q);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const qs = new URLSearchParams({ q, status, ...(kind === 'enquiries' ? { type } : {}), page: String(page), pageSize: '20' });
  const list = useQuery({
    queryKey: ['admin', kind, qs.toString()],
    queryFn: () => admin.get<Paged<EnquiryRow | BookingRow>>(`/${kind}?${qs}`),
    placeholderData: keepPreviousData,
  });

  function update(next: Record<string, string>) {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    if (!('page' in next)) p.delete('page');
    setParams(p);
  }
  function onSearch(e: FormEvent) {
    e.preventDefault();
    update({ q: search.trim() });
  }

  const exportHref = `/api/admin/enquiries/export.csv?${new URLSearchParams({ status, from, to })}`;
  const title = kind === 'enquiries' ? 'Enquiries' : 'Bookings';
  const meta = list.data?.meta;

  return (
    <div>
      <AdminHead title={title} />
      <PageHeader title={title} />

      <form onSubmit={onSearch} className="mb-4 flex flex-wrap items-end gap-3" role="search">
        <div className="min-w-56 grow">
          <label htmlFor="q" className="mb-1 block text-sm font-medium text-ink-700">
            Search
          </label>
          <input id="q" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={kind === 'bookings' ? 'Name, email or reference' : 'Name or email'} className={inputClass} />
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-ink-700">
            Status
          </label>
          <select id="status" value={status} onChange={(e) => update({ status: e.target.value })} className={selectClass}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        {kind === 'enquiries' && (
          <div>
            <label htmlFor="type" className="mb-1 block text-sm font-medium text-ink-700">
              Type
            </label>
            <select id="type" value={type} onChange={(e) => update({ type: e.target.value })} className={selectClass}>
              <option value="">All types</option>
              {Object.entries(ENQUIRY_TYPE_LABEL).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        )}
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {kind === 'enquiries' && (
        <details className="mb-6 rounded-xl border border-sand-200 bg-white p-4">
          <summary className="cursor-pointer font-medium">Export enquiries to CSV</summary>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="from" className="mb-1 block text-sm font-medium text-ink-700">
                Received from
              </label>
              <input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="to" className="mb-1 block text-sm font-medium text-ink-700">
                Received to
              </label>
              <input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
            </div>
            <a href={exportHref} download className="inline-flex h-11 items-center rounded-full bg-acacia-800 px-5 text-sm font-medium text-sand-50 hover:bg-acacia-700">
              Download CSV{status ? ` (${STATUS_LABEL[status as keyof typeof STATUS_LABEL]})` : ''}
            </a>
          </div>
          <p className="mt-2 text-sm text-ink-500">Uses the status filter above. Dates are in UTC.</p>
        </details>
      )}

      {list.isError && <Notice tone="error">Could not load {title.toLowerCase()}.</Notice>}
      {list.data && (
        <>
          <p className="mb-2 text-sm text-ink-500" aria-live="polite">
            {meta!.total} {meta!.total === 1 ? 'result' : 'results'}
          </p>
          <div className="overflow-x-auto rounded-xl border border-sand-200 bg-white">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="bg-sand-100 text-ink-700">
                {kind === 'enquiries' ? (
                  <tr>
                    <th className="p-3">Received</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Arrival</th>
                    <th className="p-3">Estimate</th>
                    <th className="p-3">Status</th>
                  </tr>
                ) : (
                  <tr>
                    <th className="p-3">Reference</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Tour</th>
                    <th className="p-3">Start</th>
                    <th className="p-3">Deposit</th>
                    <th className="p-3">Status</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-sand-200">
                {list.data.data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-4 text-ink-500">
                      Nothing matches these filters.
                    </td>
                  </tr>
                )}
                {kind === 'enquiries'
                  ? (list.data.data as EnquiryRow[]).map((e) => (
                      <tr key={e.id}>
                        <td className="p-3 whitespace-nowrap">{fmtDateTime(e.createdAt)}</td>
                        <td className="p-3">
                          <Link to={`/admin/inbox/enquiries/${e.id}`} className="font-medium text-earth-700 underline">
                            {e.name}
                          </Link>
                          <span className="block text-xs text-ink-500">{e.email}</span>
                        </td>
                        <td className="p-3">{e.tour ? e.tour.title : ENQUIRY_TYPE_LABEL[e.type]}</td>
                        <td className="p-3 whitespace-nowrap">{fmtDate(e.arrivalDate)}</td>
                        <td className="p-3 whitespace-nowrap">{e.estimateLowUsd ? `${usd(e.estimateLowUsd)}–${usd(e.estimateHighUsd)}` : '—'}</td>
                        <td className="p-3">
                          <StatusBadge status={e.status} />
                        </td>
                      </tr>
                    ))
                  : (list.data.data as BookingRow[]).map((b) => (
                      <tr key={b.id}>
                        <td className="p-3 font-mono whitespace-nowrap">
                          <Link to={`/admin/inbox/bookings/${b.id}`} className="text-earth-700 underline">
                            {b.reference}
                          </Link>
                        </td>
                        <td className="p-3">
                          {b.name}
                          <span className="block text-xs text-ink-500">{b.email}</span>
                        </td>
                        <td className="p-3">{b.tourTitle}</td>
                        <td className="p-3 whitespace-nowrap">{fmtDate(b.startDate)}</td>
                        <td className="p-3 whitespace-nowrap">{usd(b.depositUsd)}</td>
                        <td className="p-3">
                          <StatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
          {meta!.pages > 1 && (
            <nav aria-label="Pagination" className="mt-4 flex items-center gap-3">
              <Button variant="ghost" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
                Previous
              </Button>
              <span className="text-sm text-ink-700">
                Page {meta!.page} of {meta!.pages}
              </span>
              <Button variant="ghost" disabled={page >= meta!.pages} onClick={() => update({ page: String(page + 1) })}>
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
