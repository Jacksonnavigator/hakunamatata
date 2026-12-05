import { Seo } from '@/components/Seo';
import { QueryState } from '@/components/QueryState';
import { RichText } from '@/components/RichText';
import { useLegalPage } from '@/hooks/queries';
import { formatPostDate } from '@/components/BlogCard';

/** Privacy, Terms and Cancellation Policy, stored in the database (Page model). */
export default function LegalPage({ slug }: { slug: 'privacy' | 'terms' | 'cancellation-policy' }) {
  const page = useLegalPage(slug);
  return (
    <QueryState {...page} data={page.data?.data}>
      {(p) => (
        <>
          <Seo title={p.title} description={p.metaDescription} />
          <article className="container-page max-w-3xl py-12 md:py-16">
            <h1 className="text-4xl md:text-5xl">{p.title}</h1>
            <p className="mt-3 text-sm text-ink-500">
              Last updated <time dateTime={p.updatedAt.slice(0, 10)}>{formatPostDate(p.updatedAt)}</time>
            </p>
            <RichText body={p.body} className="mt-8" />
          </article>
        </>
      )}
    </QueryState>
  );
}
