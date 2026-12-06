import { Printer } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, ErrorMessage } from '@/components/QueryState';
import { Button, ButtonLink } from '@/components/ui/Button';
import { site } from '@/config/site';
import { usePage, useRates } from '@/hooks/queries';
import { useMounted } from '@/hooks/useMounted';
import { MONTHS, categoryLabel, formatUsd, styleLabel } from '@/lib/format';
import type { RateSeason, SeasonLevel, TourCategory, TourStyle } from '@/lib/types';

const LEVELS: SeasonLevel[] = ['LOW', 'HIGH', 'PEAK'];
const STYLES: TourStyle[] = ['BUDGET', 'MIDRANGE', 'LUXURY'];

const monthList = (months: number[]) => months.map((m) => MONTHS[m - 1]).join(', ');

export default function RateGuidePage() {
  const page = usePage('rate-guide');
  const rates = useRates();
  // The print date is the visitor's date, so it is filled in after hydration.
  const mounted = useMounted();

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <div className="print:hidden">
            <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          </div>

          {/* Print-only header: the screen hero, site header and footer are hidden when printing. */}
          <header aria-hidden="true" className="hidden print:block">
            <p className="text-sm">{site.name} · {site.url.replace(/^https?:\/\//, '')}</p>
            <p className="mt-1 font-serif text-3xl">{content.title}</p>
            <p className="mt-2 text-sm">{content.intro}</p>
            <p className="mt-1 text-xs">Printed {mounted ? new Date().toLocaleDateString('en-GB', { dateStyle: 'long' }) : ''}</p>
          </header>

          <div className="container-page space-y-14 py-14 md:space-y-16 md:py-20 print:space-y-6 print:p-0">
            {rates.error ? (
              <ErrorMessage />
            ) : !rates.data ? (
              <div aria-busy="true" className="h-64 animate-pulse rounded-2xl bg-sand-200" />
            ) : (
              <>
                {!rates.data.meta.allConfirmed && (
                  <p role="note" className="rounded-xl border border-sunset-500 bg-sunset-300/25 p-4 text-ink-900 print:border-black print:bg-transparent">
                    <strong>Indicative rates.</strong> These prices are indicative and not yet confirmed. Your final quote is
                    confirmed by our team.
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
                  <p className="text-sm text-ink-500">{site.pricingNote} Per person per day, two people sharing.</p>
                  <Button variant="ghost" onClick={() => window.print()}>
                    <Printer aria-hidden="true" size={18} /> Print or save as PDF
                  </Button>
                </div>
                {(['SAFARI', 'KILIMANJARO', 'ZANZIBAR', 'COMBO'] as TourCategory[]).map((c) => {
                  const rows = rates.data.data.filter((r) => r.category === c);
                  return rows.length ? <RateTable key={c} category={c} rows={rows} /> : null;
                })}
                {content.features.length > 0 && (
                  <ul className="grid gap-6 md:grid-cols-2 print:grid-cols-2 print:gap-4 print:text-sm">
                    {content.features.map((f) => (
                      <li key={f.title} className="rounded-3xl bg-sand-100 p-7 print:break-inside-avoid print:border print:border-black print:bg-transparent print:p-3">
                        <h2 className="text-xl print:text-base">{f.title}</h2>
                        <p className="mt-2 text-ink-700">{f.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-4 print:hidden">
                  <ButtonLink to="/plan-my-safari">Get an instant estimate</ButtonLink>
                  <ButtonLink to="/safaris" variant="ghost">
                    Browse safaris
                  </ButtonLink>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </QueryState>
  );
}

function RateTable({ category, rows }: { category: TourCategory; rows: RateSeason[] }) {
  const cell = (style: TourStyle, level: SeasonLevel) => rows.find((r) => r.style === style && r.level === level);
  const seasons = LEVELS.map((l) => rows.find((r) => r.level === l)).filter((r): r is RateSeason => Boolean(r));
  const indicative = rows.some((r) => !r.confirmed);
  const id = `rates-${category.toLowerCase()}`;

  return (
    <section aria-labelledby={id} className="print:break-inside-avoid">
      <h2 id={id} className="flex flex-wrap items-center gap-3 text-2xl md:text-3xl print:text-xl">
        {categoryLabel[category]}
        {indicative && (
          <span className="rounded-full bg-sunset-300/40 px-3 py-1 font-sans text-xs font-semibold tracking-wide text-ink-900 uppercase print:border print:border-black print:bg-transparent">
            Indicative
          </span>
        )}
      </h2>
      <div className="relative mt-4 overflow-x-auto rounded-2xl border border-sand-200 bg-white print:overflow-visible print:rounded-none print:border-black">
        <table className="w-full min-w-[34rem] border-collapse text-left print:min-w-0 print:text-sm">
          <caption className="sr-only">
            {categoryLabel[category]} rates per person per day in USD{indicative ? ' (indicative)' : ''}
          </caption>
          <thead>
            <tr className="border-b border-sand-200 bg-sand-100 print:border-black print:bg-transparent">
              <th scope="col" className="p-3 text-sm font-semibold">Comfort level</th>
              {seasons.map((s) => (
                <th key={s.level} scope="col" className="p-3 text-sm font-semibold">
                  {s.label}
                  <span className="block text-xs font-normal text-ink-500 print:text-black">{monthList(s.months)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STYLES.map((style) => (
              <tr key={style} className="border-b border-sand-200 last:border-0 print:border-black">
                <th scope="row" className="p-3 font-medium text-acacia-900">{styleLabel[style]}</th>
                {seasons.map((s) => {
                  const r = cell(style, s.level);
                  return (
                    <td key={s.level} className="p-3 tabular-nums">
                      {r ? formatUsd(r.pricePerPersonDayUsd) : '—'}
                      {r && !r.confirmed && <span className="sr-only"> (indicative)</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
