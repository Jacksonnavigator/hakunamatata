import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mountain, TrendingUp } from 'lucide-react';
import { Img } from '@/components/ui/Img';
import { categoryLabel, circuitLabel, formatDays, formatUsd, parkTypeLabel, styleLabel } from '@/lib/format';
import type { ParkSummary, RouteSummary, TourSummary } from '@/lib/types';

const card =
  'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition-shadow hover:shadow-[0_18px_40px_-20px_rgb(31_26_20/0.35)] focus-within:ring-2 focus-within:ring-sunset-500';

export function TourCard({ tour, headingLevel = 'h3' }: { tour: TourSummary; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <article className={card}>
      <Img src={tour.heroImage} alt="" className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow">
          {categoryLabel[tour.category]} · {styleLabel[tour.style]}
        </p>
        <H className="mt-2 text-xl">
          {/* Stretched link: whole card is clickable, one accessible link per card. */}
          <Link to={`/safaris/${tour.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            {tour.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-3 text-ink-700">{tour.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-700">
            <Clock aria-hidden="true" size={16} /> {formatDays(tour.durationDays)}
          </span>
          <span className="text-right">
            <span className="block text-xs text-ink-500">{tour.priceConfirmed ? 'From' : 'Indicative from'}</span>
            <span className="font-serif text-xl text-acacia-900">{formatUsd(tour.fromPriceUsd)}</span>
            <span className="block text-xs text-ink-500">per person</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function ParkCard({ park }: { park: ParkSummary }) {
  return (
    <article className={card}>
      <Img src={park.heroImage} alt="" className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow">
          {parkTypeLabel[park.type]} · {circuitLabel[park.circuit]}
        </p>
        <h3 className="mt-2 text-xl">
          <Link to={`/parks/${park.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            {park.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-ink-700">{park.summary}</p>
      </div>
    </article>
  );
}

export function RouteCard({ route }: { route: RouteSummary }) {
  const days = route.minDays === route.maxDays ? formatDays(route.minDays) : `${route.minDays} to ${route.maxDays} days`;
  return (
    <article className={card}>
      <Img src={route.heroImage} alt="" className="aspect-[16/9] w-full" />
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
