import { CardGrid, TourCard } from '@/components/cards';
import type { TourSummary } from '@/lib/types';

/** "Trips that visit X" section shared by park, route and Zanzibar pages. Renders nothing when empty. */
export function TourList({ id, title, tours }: { id: string; title: string; tours: TourSummary[] }) {
  if (tours.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-3xl md:text-4xl">
        {title}
      </h2>
      <div className="mt-6">
        <CardGrid>
          {tours.map((t) => (
            <li key={t.slug}>
              <TourCard tour={t} />
            </li>
          ))}
        </CardGrid>
      </div>
    </section>
  );
}
