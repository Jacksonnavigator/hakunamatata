import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { HomeStory as Story } from '@/lib/types';

/**
 * The client's own home page text, word for word: the introduction, the tagline, three short sections
 * (guides, vehicles, a deeper connection) and the closing line. Text only, never injected as HTML.
 */
export function HomeStory({ story }: { story: Story }) {
  return (
    <section aria-labelledby="story-heading" className="container-page py-14 md:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 id="story-heading" className="text-3xl md:text-5xl">
          {story.heading}
        </h2>
        <div className="mt-6 space-y-4 text-lg text-ink-700">
          {story.paragraphs.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>
        <p className="mt-8 text-xl font-semibold text-earth-700 md:text-2xl">{story.tagline}</p>
      </div>

      <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-3">
        {story.sections.map((s) => (
          <article key={s.heading} className="flex flex-col rounded-3xl border border-sand-200 bg-sand-100 p-6 md:p-8">
            <h3 className="text-xl md:text-2xl">{s.heading}</h3>
            <div className="mt-4 space-y-3 text-ink-700">
              {s.body.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
            {s.to && (
              <Link to={s.to} className="mt-auto inline-flex items-center gap-1.5 pt-5 font-semibold text-earth-700 underline">
                Read more <ArrowRight aria-hidden="true" size={16} />
              </Link>
            )}
          </article>
        ))}
      </div>

      <p className="mt-12 text-center text-xl font-semibold text-acacia-900 md:mt-16 md:text-2xl">{story.closing}</p>
    </section>
  );
}
