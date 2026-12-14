import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { TourList } from '@/components/TourList';
import { Img } from '@/components/ui/Img';
import { ButtonLink } from '@/components/ui/Button';
import { useHashScroll } from '@/hooks/useHashScroll';
import { usePage, useTours } from '@/hooks/queries';

export default function ZanzibarPage() {
  const page = usePage('zanzibar');
  const zanzibar = useTours({ category: 'ZANZIBAR' });
  const combos = useTours({ category: 'COMBO' });
  useHashScroll(Boolean(page.data));

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />

          <div className="container-page space-y-16 py-14 md:space-y-24 md:py-20">
            <div className="space-y-14 md:space-y-20">
              {content.sections.map((s, i) => (
                <section
                  key={s.id}
                  id={s.id}
                  aria-labelledby={`h-${s.id}`}
                  className="grid scroll-mt-24 items-center gap-6 md:grid-cols-2 md:gap-12"
                >
                  {s.image && (
                    <Img src={s.image} alt="" className={`aspect-[4/3] w-full rounded-3xl ${i % 2 ? 'md:order-2' : ''}`} />
                  )}
                  <div className={s.image ? '' : 'max-w-3xl md:col-span-2'}>
                    <h2 id={`h-${s.id}`} className="text-3xl md:text-4xl">
                      {s.heading}
                    </h2>
                    <p className="mt-4 text-lg text-ink-700">{s.body}</p>
                  </div>
                </section>
              ))}
            </div>

            <section aria-labelledby="plan-zanzibar" className="rounded-3xl bg-sand-100 p-6 md:p-10">
              <p className="eyebrow mb-3">Plan your island stay</p>
              <h2 id="plan-zanzibar" className="text-3xl md:text-4xl">Make the most of your time</h2>
              <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <h3 className="text-xl">How long to stay</h3>
                  <p className="mt-2 text-ink-700">Three or four nights give you time to unwind and explore. With five or six days you can combine Stone Town, a beach stay and an excursion without rushing. Allow for transfers and your onward journey.</p>
                </div>
                <div>
                  <h3 className="text-xl">When to visit</h3>
                  <p className="mt-2 text-ink-700">June to October and December to February are popular for generally drier weather. Rain is more likely around April and May, and shorter rains can occur in November. Conditions vary, so check forecasts close to departure.</p>
                </div>
                <div>
                  <h3 className="text-xl">After safari or Kilimanjaro</h3>
                  <p className="mt-2 text-ink-700">Add the coast after your mainland adventure, with a flight to Zanzibar and a transfer to your hotel. Tell us your flight preferences and how many rest days you want when requesting an itinerary.</p>
                </div>
                <div>
                  <h3 className="text-xl">Travel thoughtfully</h3>
                  <p className="mt-2 text-ink-700">Dress modestly away from the beach, ask before photographing people and support local businesses. Bring sun protection and check current entry and health requirements before travelling.</p>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink to="/plan-my-safari">Plan your trip</ButtonLink>
                <ButtonLink to="/travel-info" variant="secondary">Travel information</ButtonLink>
              </div>
            </section>

            {zanzibar.data && <TourList id="zanzibar-tours" title="Zanzibar trips" tours={zanzibar.data.data} />}
            {combos.data && <TourList id="combo-tours" title="Safari & beach combos" tours={combos.data.data} />}
          </div>
        </>
      )}
    </QueryState>
  );
}
