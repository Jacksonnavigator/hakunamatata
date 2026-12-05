import { Link, useParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { Prose } from '@/components/Prose';
import { Itinerary } from '@/components/Itinerary';
import { successRateLabel } from '@/components/cards';
import { TourList } from '@/components/TourList';
import { useRoute } from '@/hooks/queries';
import { formatDays } from '@/lib/format';
import type { RouteDetail } from '@/lib/types';

export default function RoutePage() {
  const { slug = '' } = useParams();
  const route = useRoute(slug);
  return (
    <QueryState {...route} data={route.data?.data}>
      {(r) => <RouteView route={r} />}
    </QueryState>
  );
}

function RouteView({ route }: { route: RouteDetail }) {
  const days = route.minDays === route.maxDays ? formatDays(route.minDays) : `${route.minDays} to ${route.maxDays} days`;
  return (
    <>
      <Seo title={`${route.name}, Kilimanjaro`} description={route.summary} image={route.heroImage} />
      <PageHero eyebrow="Kilimanjaro route" title={route.name} intro={route.summary} image={route.heroImage} imageAlt={`Kilimanjaro, ${route.name}`} tall />

      <div className="container-page space-y-14 py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-500">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link to="/" className="hover:text-earth-700">Home</Link> /
            </li>
            <li>
              <Link to="/kilimanjaro" className="hover:text-earth-700">Kilimanjaro</Link> /
            </li>
            <li aria-current="page" className="text-ink-700">{route.name}</li>
          </ol>
        </nav>

        <dl className={`grid grid-cols-1 gap-4 ${route.successRate === null ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
          {(
            [
              ['Length', days],
              ['Summit success rate', successRateLabel(route)],
              ['Difficulty', `${route.difficulty} out of 5`],
            ].filter((s): s is [string, string] => s[1] !== null)
          ).map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-sand-100 p-5">
              <dt className="text-sm text-ink-500">{label}</dt>
              <dd className="mt-1 font-serif text-2xl text-acacia-900">{value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="about-route">
          <h2 id="about-route" className="text-3xl">About the route</h2>
          <Prose text={route.description} className="mt-4 max-w-3xl" />
        </section>

        {route.itinerary.length > 0 && (
          <section aria-labelledby="route-itinerary">
            <h2 id="route-itinerary" className="text-3xl">Stage by stage</h2>
            <div className="mt-6">
              <Itinerary days={route.itinerary} />
            </div>
          </section>
        )}

        {route.packingList.length > 0 && (
          <section aria-labelledby="packing">
            <h2 id="packing" className="text-3xl">Packing list</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {route.packingList.map((g) => (
                <div key={g.category} className="rounded-2xl border border-sand-200 bg-white p-5">
                  <h3 className="text-lg">{g.category}</h3>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-700">
                    {g.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <TourList id="route-tours" title={`Climbs on the ${route.name}`} tours={route.tours} />
      </div>
    </>
  );
}
