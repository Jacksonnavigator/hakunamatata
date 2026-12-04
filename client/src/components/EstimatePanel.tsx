import { formatUsd } from '@/lib/format';

export const ESTIMATE_LABEL = 'Estimate, final quote confirmed by our team';

interface EstimatePanelProps {
  lowUsd?: number;
  highUsd?: number;
  days?: number;
  /** Shown when rates are still placeholders. */
  indicative: boolean;
  emptyText?: string;
}

/** Instant quote range. Always labelled as an estimate. */
export function EstimatePanel({ lowUsd, highUsd, days, indicative, emptyText }: EstimatePanelProps) {
  const has = lowUsd !== undefined && highUsd !== undefined;
  return (
    <section aria-labelledby="estimate-heading" aria-live="polite" className="rounded-2xl bg-acacia-900 p-6 text-sand-50">
      <h2 id="estimate-heading" className="text-sm font-semibold tracking-[0.18em] !text-sunset-300 uppercase">
        Your estimate
      </h2>
      {has ? (
        <>
          <p className="mt-3 font-serif text-3xl text-sand-50">
            {formatUsd(lowUsd)} to {formatUsd(highUsd)}
          </p>
          <p className="mt-1 text-sm text-sand-200">Total for your group{days ? `, ${days} days` : ''}, in USD</p>
        </>
      ) : (
        <p className="mt-3 text-sand-200">{emptyText ?? 'Add your dates, travellers and interests to see an estimate.'}</p>
      )}
      <p className="mt-4 border-t border-sand-50/15 pt-4 text-sm font-medium text-sand-100">{ESTIMATE_LABEL}.</p>
      {indicative && <p className="mt-1 text-sm text-sand-200">Based on indicative rates.</p>}
    </section>
  );
}
