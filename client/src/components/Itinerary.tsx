import type { ItineraryDay } from '@/lib/types';

/** Day-by-day plan. Each day is a native <details> so it works without JavaScript and with keyboards. */
export function Itinerary({ days }: { days: ItineraryDay[] }) {
  return (
    <ol className="space-y-3">
      {days.map((d) => (
        <li key={d.day}>
          <details className="group rounded-xl border border-sand-200 bg-white open:shadow-sm" open={d.day === 1}>
            <summary className="flex cursor-pointer list-none items-baseline gap-4 p-4 marker:hidden">
              <span className="shrink-0 text-earth-700">Day {d.day}</span>
              <span className="font-medium text-acacia-900">{d.title}</span>
            </summary>
            <div className="space-y-2 px-4 pb-4 text-ink-700">
              {d.description && <p>{d.description}</p>}
              {(d.elevationM !== undefined || d.hikingHours) && (
                <dl className="grid gap-1 text-sm sm:grid-cols-2">
                  {d.elevationM !== undefined && (
                    <div>
                      <dt className="inline text-ink-500">Altitude: </dt>
                      <dd className="inline">about {d.elevationM.toLocaleString('en-GB')}m</dd>
                    </div>
                  )}
                  {d.hikingHours && (
                    <div>
                      <dt className="inline text-ink-500">Walking: </dt>
                      <dd className="inline">{d.hikingHours.replace('-', ' to ')} hours</dd>
                    </div>
                  )}
                </dl>
              )}
              {(d.accommodation || d.meals) && (
                <dl className="grid gap-1 text-sm sm:grid-cols-2">
                  {d.accommodation && (
                    <div>
                      <dt className="inline text-ink-500">Accommodation: </dt>
                      <dd className="inline">{d.accommodation}</dd>
                    </div>
                  )}
                  {d.meals && (
                    <div>
                      <dt className="inline text-ink-500">Meals: </dt>
                      <dd className="inline">{d.meals}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

export function Faqs({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
      {items.map((f) => (
        <details key={f.question} className="p-4">
          <summary className="cursor-pointer font-medium text-acacia-900">{f.question}</summary>
          <p className="mt-2 text-ink-700">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
