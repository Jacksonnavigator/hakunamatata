import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mountain, TrendingUp } from 'lucide-react';
import { Img } from '@/components/ui/Img';
import { categoryLabel, circuitLabel, formatDays, formatUsd, parkTypeLabel, styleLabel } from '@/lib/format';
import type { ParkSummary, RouteSummary, TourSummary } from '@/lib/types';

const card =
  'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition-shadow duration-300 hover:shadow-[0_22px_45px_-20px_rgb(31_26_20/0.45)] focus-within:ring-2 focus-within:ring-sunset-500';
/** Photo that zooms gently on hover (disabled for reduced motion). */
const zoom = 'transition-transform duration-500 ease-out motion-safe:group-hover:scale-105';
export const CARD_SIZES = '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw';

export function TourCard({ tour, headingLevel = 'h3' }: { tour: TourSummary; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <article className={card}>
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* Decorative here: the card title right below names the trip. */}
        <Img src={tour.heroImage} alt="" sizes={CARD_SIZES} className={`h-full w-full ${zoom}`} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-acacia-900/85 via-acacia-900/10 to-transparent" />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-sand-50/95 px-3 py-1 text-sm font-semibold text-acacia-900 shadow-sm">
          <Clock aria-hidden="true" size={15} /> {formatDays(tour.durationDays)}
        </span>
        <p className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-3 text-sand-50">
          <span className="text-xs font-semibold tracking-[0.14em] uppercase">
            {categoryLabel[tour.category]} · {styleLabel[tour.style]}
          </span>
          <span className="text-right leading-tight">
            <span className="block text-xs text-sand-100">{tour.priceConfirmed ? 'From' : 'Indicative from'}</span>
            <span className="font-serif text-2xl">{formatUsd(tour.fromPriceUsd)}</span>
            <span className="sr-only"> per person</span>
          </span>
        </p>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-xl">
          {/* Stretched link: whole card is clickable, one accessible link per card. */}
          <Link to={`/safaris/${tour.slug}`} className="after:absolute after:inset-0 focus:outline-none group-hover:text-earth-700">
            {tour.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-2 text-ink-700">{tour.summary}</p>
        <p className="mt-auto pt-4 text-xs text-ink-500">Price per person, USD</p>
      </div>
    </article>
  );
}

export function ParkCard({ park }: { park: ParkSummary }) {
  return (
    <article className={card}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Img src={park.heroImage} alt="" sizes={CARD_SIZES} className={`h-full w-full ${zoom}`} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-acacia-900/90 via-acacia-900/20 to-transparent" />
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
export function RouteCard({ route }: { route: RouteSummary }) {
  const days = route.minDays === route.maxDays ? formatDays(route.minDays) : `${route.minDays} to ${route.maxDays} days`;
  return (
    <article className={card}>
      <div className="aspect-[16/9] overflow-hidden">
        <Img src={route.heroImage} alt="" sizes={CARD_SIZES} className={`h-full w-full ${zoom}`} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl">
          <Link to={`/kilimanjaro/routes/${route.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            {route.name}
          </Link>
        </h3>
        <p className="mt-2 text-ink-700">{route.summary}</p>
        <dl className="mt-auto grid grid-cols-3 gap-2 pt-5 text-sm">
          <Stat icon={<Clock aria-hidden="true" size={16} />} label="Length" value={days} />
          <Stat icon={<TrendingUp aria-hidden="true" size={16} />} label="Success" value={`${route.successRate}%`} />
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
