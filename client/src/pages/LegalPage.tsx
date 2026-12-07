import { Seo } from '@/components/Seo';
import { QueryState } from '@/components/QueryState';
import { RichText } from '@/components/RichText';
import { CompanyDetails } from '@/components/CompanyDetails';
import { useLegalPage, useSiteInfo } from '@/hooks/queries';
import { formatPostDate } from '@/components/BlogCard';

/** Privacy, Terms and Cancellation Policy, stored in the database (Page model). */
export default function LegalPage({ slug }: { slug: 'privacy' | 'terms' | 'cancellation-policy' }) {
  const page = useLegalPage(slug);
  const info = useSiteInfo().data?.data;
  const company = info?.company;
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
            <section aria-labelledby="company-heading" className="mt-12 rounded-2xl border border-sand-200 bg-white p-6 text-sm text-ink-700">
              <h2 id="company-heading" className="text-xl">Company details</h2>
              <div className="mt-3">
                <CompanyDetails company={company} labels={info?.showDraftLabels === true} />
              </div>
            </section>
          </article>
        </>
      )}
    </QueryState>
  );
}
