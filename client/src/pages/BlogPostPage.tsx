import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { QueryState } from '@/components/QueryState';
import { RichText } from '@/components/RichText';
import { BlogCard, formatPostDate } from '@/components/BlogCard';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { HeroPreload, Img, withStandIns } from '@/components/ui/Img';
import { useBlogPost, useDraftLabels } from '@/hooks/queries';
import { site } from '@/config/site';

/** Share links are plain URLs to each service's public share endpoint: no third-party scripts. */
export function shareLinks(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: 'X', href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: 'Email', href: `mailto:?subject=${t}&body=${u}` },
  ];
}

export default function BlogPostPage() {
  const { slug = '' } = useParams();
  const post = useBlogPost(slug);
  const labels = useDraftLabels();
  const [copied, setCopied] = useState(false);

  return (
    <QueryState {...post} data={post.data?.data}>
      {(p) => {
        const url = `${site.url}/blog/${p.slug}`;
        return (
          <>
            <Seo title={p.title} description={p.excerpt} image={p.coverImage} type="article" />
            <article className="container-page max-w-3xl py-10 md:py-14" data-post={p.slug}>
              <nav aria-label="Breadcrumb" className="mb-6 text-sm">
                <Link to="/blog" className="text-earth-700 underline">
                  Blog
                </Link>
                <span aria-hidden="true"> / </span>
                <Link to={`/blog?category=${encodeURIComponent(p.category)}`} className="text-earth-700 underline">
                  {p.category}
                </Link>
              </nav>
              <header>
                <h1 className="text-4xl md:text-5xl">{p.title}</h1>
                <p className="mt-4 text-ink-500">
                  By {p.author} · <time dateTime={p.publishedAt.slice(0, 10)}>{formatPostDate(p.publishedAt)}</time> ·{' '}
                  <span data-reading-time>{p.readingMinutes} min read</span>
                </p>
                {p.isPlaceholder && labels && (
                  <p className="mt-4 inline-block rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-earth-700">
                    Draft article: content to be supplied
                  </p>
                )}
              </header>
              <HeroPreload src={withStandIns(p.coverImage, p)} />
            <Img src={withStandIns(p.coverImage, p)} alt="" priority className="mt-8 aspect-[16/9] w-full rounded-2xl" />
              <p className="mt-8 text-xl text-ink-900">{p.excerpt}</p>
              <RichText body={p.body} className="mt-6" />

              <aside aria-labelledby="share-heading" className="mt-12 border-t border-sand-200 pt-6">
                <h2 id="share-heading" className="text-lg font-semibold">
                  Share this article
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {shareLinks(url, p.title).map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target={s.label === 'Email' ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        className="inline-block rounded-full border border-sand-300 bg-white px-4 py-2 text-sm text-ink-700 hover:border-acacia-700"
                      >
                        {s.label}
                        {s.label !== 'Email' && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true), () => setCopied(false))}
                      className="rounded-full border border-sand-300 bg-white px-4 py-2 text-sm text-ink-700 hover:border-acacia-700"
                    >
                      Copy link
                    </button>
                  </li>
                </ul>
                <p role="status" className="mt-2 text-sm text-ink-500">
                  {copied ? 'Link copied.' : ''}
                </p>
              </aside>
            </article>

            {p.related.length > 0 && (
              <section aria-labelledby="related-heading" className="bg-sand-100">
                <div className="container-page py-12">
                  <h2 id="related-heading" className="text-3xl">
                    Related articles
                  </h2>
                  <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {p.related.map((r) => (
                      <li key={r.slug}>
                        <BlogCard post={r} headingLevel="h3" />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            <section aria-labelledby="post-newsletter" className="container-page max-w-3xl py-12">
              <h2 id="post-newsletter" className="text-2xl">
                Enjoyed this article?
              </h2>
              <p className="mt-2 mb-4 text-ink-700">Get occasional travel tips and news by email.</p>
              <NewsletterSignup />
            </section>
          </>
        );
      }}
    </QueryState>
  );
}
