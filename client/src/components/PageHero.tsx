import type { ReactNode } from 'react';
import { HeroPreload, Img } from '@/components/ui/Img';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  intro?: string;
  image: string;
  imageAlt?: string;
  /** Taller hero for detail pages led by a photo. */
  tall?: boolean;
  children?: ReactNode;
}

/**
 * Full-bleed photo hero. The scrim is darkest behind the text (bottom/left), so white text keeps
 * WCAG AA contrast over any photo. The hero image is preloaded as the LCP element.
 */
export function PageHero({ eyebrow, title, intro, image, imageAlt = '', tall = false, children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-acacia-900 text-sand-50">
      <HeroPreload src={image} />
      <Img src={image} alt={imageAlt} priority className="absolute inset-0 -z-10 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-acacia-900 via-acacia-900/70 to-acacia-900/25" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-acacia-900/70 via-acacia-900/20 to-transparent" />
      <div
        className={`container-page flex flex-col justify-end py-12 md:py-20 ${tall ? 'min-h-[26rem] md:min-h-[36rem]' : 'min-h-[22rem] md:min-h-[28rem]'}`}
      >
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow mb-4 !text-sunset-300">{eyebrow}</p>}
          <h1 className="text-4xl !text-sand-50 [text-shadow:0_1px_12px_rgb(0_0_0/0.35)] sm:text-5xl md:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-lg text-sand-100">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
