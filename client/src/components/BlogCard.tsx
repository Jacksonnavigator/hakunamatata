import { Link } from 'react-router-dom';
import { Img, withStandIns } from '@/components/ui/Img';
import type { BlogPostSummary } from '@/lib/types';

export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function BlogCard({ post, headingLevel = 'h2' }: { post: BlogPostSummary; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white">
      <Img src={withStandIns(post.coverImage, post)} alt="" className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-[0.14em] text-earth-700 uppercase">{post.category}</p>
        <H className="mt-2 text-xl">
          <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline">
            {post.title}
          </Link>
        </H>
        <p className="mt-2 flex-1 text-ink-700">{post.excerpt}</p>
        <p className="mt-4 text-sm text-ink-500">
          <time dateTime={post.publishedAt.slice(0, 10)}>{formatPostDate(post.publishedAt)}</time> · {post.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
