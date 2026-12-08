import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Mountain, TrendingUp } from 'lucide-react';
import { Img, withStandIns } from '@/components/ui/Img';
import { categoryLabel, circuitLabel, formatDays, formatUsd, parkTypeLabel, styleLabel } from '@/lib/format';
import type { ParkSummary, RouteSummary, TourSummary } from '@/lib/types';

const card =
  'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition-shadow duration-300 hover:shadow-[0_22px_45px_-20px_rgb(31_26_20/0.45)] focus-within:ring-2 focus-within:ring-sunset-500';
/** Photo that zooms gently on hover (disabled for reduced motion). */
const zoom = 'transition-transform duration-500 ease-out motion-safe:group-hover:scale-105';
export const CARD_SIZES = '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw';

/**
 * Trip card (home "Popular adventures", safari list, related trips): tall photo with duration badge
 * and title, a short summary and up to three highlights, then the price or "Request a quote" and a
 * "View trip" cue. One stretched link per card.
 */
export function TourCard({ tour, headingLevel = 'h3' }: { tour: TourSummary; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <article className={card} data-trip-card={tour.category}>
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5]">
        {/* Decorative: the title over the photo names the trip. */}
        <Img src={withStandIns(tour.heroImage, tour)} alt="" sizes={CARD_SIZES} deferred className={`h-full w-full ${zoom}`} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-acacia-900/90 via-acacia-900/25 to-acacia-900/10" />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-sand-50/95 px-3 py-1 text-sm font-semibold text-acacia-900 shadow-sm">
          <Clock aria-hidden="true" size={15} /> {formatDays(tour.durationDays)}
        </span>
        <div className="absolute right-5 bottom-4 left-5 text-sand-50">
          <p className="text-xs font-semibold tracking-[0.14em] text-sunset-300 uppercase">
            {categoryLabel[tour.category]} · {styleLabel[tour.style]}
          </p>
          <H className="mt-1.5 text-2xl leading-tight !text-sand-50">
            {/* Stretched link: whole card is clickable, one accessible link per card. */}
            <Link to={`/safaris/${tour.slug}`} className="after:absolute after:inset-0 focus:outline-none">
              {tour.title}
            </Link>
          </H>
        </div>
      </div>
      <div className="px-5 pt-5">
        <p className="line-clamp-3 text-ink-700">{tour.summary}</p>
        {tour.highlights.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-ink-700" aria-label="Highlights">
            {tour.highlights.slice(0, 3).map((h) => (
              <li key={h} className="flex gap-2">
                <Check aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-acacia-700" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 p-5">
        {tour.fromPriceUsd !== undefined ? (
          <p className="leading-tight text-ink-700">
            <span className="block text-xs">Starts from</span>
            <span className="block text-2xl font-semibold text-acacia-900">{formatUsd(tour.fromPriceUsd)}</span>
            <span className="block text-xs">per person{tour.priceConfirmed ? '' : ' (indicative)'}</span>
          </p>
        ) : (
          // Prices hidden (SHOW_PRICES off): the API sends no price, so the card invites a quote instead.
          <p className="leading-tight text-ink-700">
            <span className="block text-xs">Tailor-made</span>
            <span className="block text-lg font-semibold text-acacia-900">Request a quote</span>
          </p>
        )}
        <Link
          to={`/safaris/${tour.slug}`}
          aria-label={`View trip: ${tour.title}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-acacia-800 px-4 py-2 text-sm font-semibold text-acacia-900 transition-colors group-hover:bg-acacia-800 group-hover:text-sand-50"
        >
          View trip <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export function ParkCard({ park }: { park: ParkSummary }) {
  return (
    <article className={card}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Img src={park.heroImage} alt="" sizes={CARD_SIZES} deferred className={`h-full w-full ${zoom}`} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-acacia-900/90 via-acacia-900/20 to-transparent" />
        {park.unescoSite && <UnescoBadge className="absolute top-3 left-3" />}
        <div className="absolute right-5 bottom-4 left-5 text-sand-50">
          <p className="text-xs font-semibold tracking-[0.14em] text-sunset-300 uppercase">
            {parkTypeLabel[park.type]} · {circuitLabel[park.circuit]}
          </p>
          <h3 className="mt-1 text-2xl !text-sand-50">
            <Link to={`/parks/${park.slug}`} className="after:absolute after:inset-0 focus:outline-none">
              {park.name}
            </Link>
          </h3>
        </div>
      </div>
      <div className="p-5">
        <p className="line-clamp-2 text-ink-700">{park.summary}</p>
      </div>
    </article>
  );
}
/** Shown only for parks whose unescoSite flag is set in our data (client to confirm). */
export function UnescoBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-sand-50/95 px-3 py-1 text-xs font-semibold text-acacia-900 ${className}`} data-unesco>
      UNESCO World Heritage
    </span>
  );
}

/** Success-rate text: null when hidden (unconfirmed, samples off); unconfirmed figures say so. */
export function successRateLabel(route: Pick<RouteSummary, 'successRate' | 'successRateConfirmed'>): string | null {
  if (route.successRate === null) return null;
  return `${route.successRate}%${route.successRateConfirmed ? '' : ' (sample)'}`;
}

export function RouteCard({ route }: { route: RouteSummary }) {
  const days = route.minDays === route.maxDays ? formatDays(route.minDays) : `${route.minDays} to ${route.maxDays} days`;
  const success = successRateLabel(route);
  return (
    <article className={card}>
      <div className="aspect-[16/9] overflow-hidden">
        <Img src={route.heroImage} alt="" sizes={CARD_SIZES} deferred className={`h-full w-full ${zoom}`} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl">
          <Link to={`/kilimanjaro/routes/${route.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            {route.name}
          </Link>
        </h3>
        <p className="mt-2 text-ink-700">{route.summary}</p>
        <dl className={`mt-auto grid ${success ? 'grid-cols-3' : 'grid-cols-2'} gap-2 pt-5 text-sm`}>
          <Stat icon={<Clock aria-hidden="true" size={16} />} label="Length" value={days} />
          {success && <Stat icon={<TrendingUp aria-hidden="true" size={16} />} label="Success" value={success} />}
          <Stat icon={<Mountain aria-hidden="true" size={16} />} label="Difficulty" value={`${route.difficulty}/5`} />
        </dl>
      </div>
    </article>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-ink-500">
        {icon}
        {label}
      </dt>
      <dd className="font-medium text-acacia-900">{value}</dd>
    </div>
  );
}

/** Responsive grid for cards. */
export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>;
}
