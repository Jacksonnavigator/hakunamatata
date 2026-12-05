import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { TourList } from '@/components/TourList';
import { Img } from '@/components/ui/Img';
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
                  <div>
                    <h2 id={`h-${s.id}`} className="text-3xl md:text-4xl">
                      {s.heading}
                    </h2>
                    <p className="mt-4 text-lg text-ink-700">{s.body}</p>
                  </div>
                </section>
              ))}
            </div>

            {zanzibar.data && <TourList id="zanzibar-tours" title="Zanzibar trips" tours={zanzibar.data.data} />}
            {combos.data && <TourList id="combo-tours" title="Safari & beach combos" tours={combos.data.data} />}
          </div>
        </>
      )}
    </QueryState>
  );
}
