import { Star } from 'lucide-react';
import type { Testimonial } from '@/lib/types';
import { SNAP_ITEM, SNAP_ROW } from '@/components/ui/snapRow';

/** Reviews list. Placeholder reviews are always labelled so they can never pass as genuine. */
export function Testimonials({ items, mobileRow = false }: { items: Testimonial[]; /** Swipeable row below md */ mobileRow?: boolean }) {
  return (
    <ul className={`grid gap-6 md:grid-cols-3 ${mobileRow ? SNAP_ROW : ''}`} aria-label={mobileRow ? 'Reviews' : undefined}>
      {items.map((t) => (
        <li key={t.id} className={mobileRow ? SNAP_ITEM : undefined}>
          <figure className="flex h-full flex-col rounded-2xl border border-sand-200 bg-white p-6">
            {t.isPlaceholder && (
              <p className="mb-3 self-start rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-earth-700">
                Sample review (placeholder)
              </p>
            )}
            <div className="flex gap-0.5 text-sunset-500" role="img" aria-label={`${t.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} aria-hidden="true" size={18} fill={i < t.rating ? 'currentColor' : 'none'} />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-ink-700">“{t.quote}”</blockquote>
            <figcaption className="mt-5 text-sm">
              <span className="font-semibold text-acacia-900">{t.name}</span>
              {t.country && <span className="text-ink-500"> · {t.country}</span>}
              {t.tripName && <span className="block text-ink-500">{t.tripName}</span>}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
