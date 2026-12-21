import { Link, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton } from '@/components/QueryState';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { BlogCard } from '@/components/BlogCard';
import { useBlogList, usePage } from '@/hooks/queries';
import { publicStatic } from '@/config/site';

export default function BlogPage() {
  const page = usePage('blog');
  const [params] = useSearchParams();
  const category = publicStatic ? undefined : params.get('category') ?? undefined;
  const pageNo = publicStatic ? 1 : Math.max(1, Number(params.get('page')) || 1);
  const list = useBlogList({ category, page: pageNo });

  const href = (next: { category?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (next.category) p.set('category', next.category);
    if (next.page && next.page > 1) p.set('page', String(next.page));
    const qs = p.toString();
    return `/blog${qs ? `?${qs}` : ''}`;
  };

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          <div className="container-page space-y-12 py-14 md:py-20">
            {!publicStatic && list.data && list.data.meta.categories.length > 0 && (
              <nav aria-label="Blog categories">
                <ul className="flex flex-wrap gap-2">
                  {[{ name: undefined, label: 'All posts' }, ...list.data.meta.categories.map((c) => ({ name: c.name, label: `${c.name} (${c.count})` }))].map((c) => {
                    const active = c.name === category;
                    return (
                      <li key={c.label}>
                        <Link
                          to={href({ category: c.name })}
                          aria-current={active ? 'page' : undefined}
                          className={`inline-block rounded-full border px-4 py-2 text-sm ${active ? 'border-sunset-400 bg-sunset-400 text-ink-900' : 'border-sand-300 bg-white text-ink-700 hover:border-acacia-700'}`}
                        >
                          {c.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}

            {list.isPending && <CardGridSkeleton />}
            {list.isError && <p role="alert">We could not load the articles. Please try again.</p>}
            {list.data && (
              <>
                {list.data.data.length === 0 ? (
                  <p className="text-ink-700">No articles in this category yet.</p>
                ) : (
                  <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {list.data.data.map((p) => (
                      <li key={p.slug}>
                        <BlogCard post={p} />
                      </li>
                    ))}
                  </ul>
                )}
                {!publicStatic && list.data.meta.pages > 1 && (
                  <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
                    {pageNo > 1 && (
                      <Link to={href({ category, page: pageNo - 1 })} className="rounded-full border border-acacia-800/30 px-5 py-2.5 text-sm font-medium text-acacia-800">
                        Newer posts
                      </Link>
                    )}
                    <span className="text-sm text-ink-700">
                      Page {list.data.meta.page} of {list.data.meta.pages}
                    </span>
                    {pageNo < list.data.meta.pages && (
                      <Link to={href({ category, page: pageNo + 1 })} className="rounded-full border border-acacia-800/30 px-5 py-2.5 text-sm font-medium text-acacia-800">
                        Older posts
                      </Link>
                    )}
                  </nav>
                )}
              </>
            )}

            {!publicStatic && <section aria-labelledby="newsletter-heading" className="rounded-3xl border border-sand-200 bg-white p-7 md:p-10">
              <h2 id="newsletter-heading" className="text-3xl">
                Get new articles by email
              </h2>
              <p className="mt-2 mb-4 text-ink-700">Occasional travel tips and news. No spam, unsubscribe at any time.</p>
              <div className="max-w-xl">
                <NewsletterSignup />
              </div>
            </section>}
          </div>
        </>
      )}
    </QueryState>
  );
}
