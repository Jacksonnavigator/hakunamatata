import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Img } from '@/components/ui/Img';
import type { HomeStory as Story } from '@/lib/types';

/** Photos for the three sections, in order: guides, vehicles, a deeper connection. */
const SECTION_IMAGES = ['/images/parks/tarangire.svg', '/images/pages/why-us.svg', '/images/pages/responsible-tourism.svg'];
/** Paragraphs shown before "Read the full story". */
const LEAD = 2;

/**
 * The client's own home page text, word for word: the introduction, the tagline, three sections
 * (guides, vehicles, a deeper connection) as alternating photo and text rows, and the closing line.
 * Every paragraph is in the page; longer sections fold their remainder behind a toggle.
 */
export function HomeStory({ story }: { story: Story }) {
  return (
    <section aria-labelledby="story-heading" className="bg-white py-16 md:py-28">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow mb-4">Hakuna Matata Tanzania</p>
          <h2 id="story-heading" className="text-3xl md:text-5xl">
            {story.heading}
          </h2>
          <span aria-hidden="true" className="mx-auto mt-6 block h-0.5 w-14 bg-sunset-400" />
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink-700">
            {story.paragraphs.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
          <p className="mt-10 inline-block rounded-full bg-[#fdebd3] px-6 py-3 text-lg font-semibold text-ink-900 md:text-xl">{story.tagline}</p>
        </div>

        <div className="mt-16 space-y-16 md:mt-24 md:space-y-24">
          {story.sections.map((s, i) => (
            <StoryRow key={s.heading} section={s} image={SECTION_IMAGES[i % SECTION_IMAGES.length]!} flip={i % 2 === 1} />
          ))}
        </div>

        <p className="mx-auto mt-16 max-w-3xl border-t border-sand-200 pt-10 text-center text-2xl font-semibold text-ink-900 md:mt-24 md:text-3xl">{story.closing}</p>
      </div>
    </section>
  );
}

function StoryRow({ section, image, flip }: { section: Story['sections'][number]; image: string; flip: boolean }) {
  const [open, setOpen] = useState(false);
  const lead = section.body.slice(0, LEAD);
  const rest = section.body.slice(LEAD);
  const id = `story-${section.heading.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <article className="grid items-start gap-8 md:grid-cols-2 md:gap-14">
      <div className={`overflow-hidden rounded-3xl shadow-[0_24px_60px_-35px_rgb(0_0_0/0.45)] md:sticky md:top-28 ${flip ? 'md:order-2' : ''}`}>
        <Img src={image} alt="" sizes="(min-width: 768px) 45vw, 100vw" deferred className="aspect-[4/3] h-full w-full" />
      </div>
      <div>
        <h3 className="text-2xl leading-tight md:text-4xl">{section.heading}</h3>
        <span aria-hidden="true" className="mt-5 block h-0.5 w-12 bg-sunset-400" />
        <div className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-ink-700">
          {lead.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
          {rest.length > 0 && (
            <div id={id} hidden={!open} className="space-y-4">
              {rest.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          )}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          {rest.length > 0 && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-5 py-2.5 text-sm font-semibold text-ink-900 hover:bg-sand-100"
            >
              {open ? 'Show less' : 'Read the full story'}
              <ChevronDown aria-hidden="true" size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
          {section.to && (
            <Link to={section.to} className="inline-flex items-center gap-1.5 rounded-full bg-sunset-400 px-5 py-2.5 text-sm font-semibold text-ink-900 hover:bg-sunset-300">
              Learn more <ArrowRight aria-hidden="true" size={16} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
