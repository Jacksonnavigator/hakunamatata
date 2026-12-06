import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LEAD_STATUSES } from '@shared/admin';
import { admin } from '../api';
import { AdminHead, Notice, PageHeader, STATUS_LABEL, StatusBadge, fmtDateTime } from '../ui';
import { ENQUIRY_TYPE_LABEL, usd, type Dashboard } from '../leads';

export default function DashboardPage() {
  const q = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: () => admin.get<{ data: Dashboard }>('/dashboard') });

  return (
    <div>
      <AdminHead title="Dashboard" />
      <PageHeader title="Dashboard" />
      {q.isPending && <p className="text-ink-500">Loading…</p>}
      {q.isError && <Notice tone="error">Could not load the dashboard.</Notice>}
      {q.data && (
        <>
          <section aria-labelledby="counts-heading">
            <h2 id="counts-heading" className="sr-only">
              Leads by status
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="status-counts">
              {LEAD_STATUSES.map((s) => (
                <li key={s} className="rounded-xl border border-sand-200 bg-white p-4" data-status={s}>
                  <p className="text-sm text-ink-500">{STATUS_LABEL[s]}</p>
                  <p className="font-serif text-3xl text-ink-900" data-count>
                    {q.data.data.counts.total[s]}
                  </p>
                  <p className="text-xs text-ink-500">
                    {q.data.data.counts.enquiries[s]} enquiries · {q.data.data.counts.bookings[s]} bookings
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 grid gap-8 xl:grid-cols-2">
            <section aria-labelledby="latest-enq">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 id="latest-enq" className="text-xl">
                  Latest enquiries
                </h2>
                <Link to="/admin/inbox/enquiries" className="text-sm text-earth-700 underline">
                  All enquiries
                </Link>
              </div>
              <ul className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
                {q.data.data.latestEnquiries.length === 0 && <li className="p-4 text-ink-500">No enquiries yet.</li>}
                {q.data.data.latestEnquiries.map((e) => (
                  <li key={e.id}>
                    <Link to={`/admin/inbox/enquiries/${e.id}`} className="flex items-center justify-between gap-3 p-3 hover:bg-sand-50">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{e.name}</span>
                        <span className="block text-xs text-ink-500">
                          {ENQUIRY_TYPE_LABEL[e.type]} · {fmtDateTime(e.createdAt)}
                        </span>
                      </span>
                      <StatusBadge status={e.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="latest-book">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 id="latest-book" className="text-xl">
                  Latest bookings
                </h2>
                <Link to="/admin/inbox/bookings" className="text-sm text-earth-700 underline">
                  All bookings
                </Link>
              </div>
              <ul className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
                {q.data.data.latestBookings.length === 0 && <li className="p-4 text-ink-500">No bookings yet.</li>}
                {q.data.data.latestBookings.map((b) => (
                  <li key={b.id}>
                    <Link to={`/admin/inbox/bookings/${b.id}`} className="flex items-center justify-between gap-3 p-3 hover:bg-sand-50">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {b.reference} · {b.name}
                        </span>
                        <span className="block truncate text-xs text-ink-500">
                          {b.tourTitle} · {b.depositUsd === null ? 'quote request' : <>deposit {usd(b.depositUsd)}</>}
                        </span>
                      </span>
                      <StatusBadge status={b.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
