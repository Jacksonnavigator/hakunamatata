import type { ReactNode } from 'react';
import { HeroPreload, Img } from '@/components/ui/Img';
import { UNDER_HEADER, UNDER_HEADER_PAD, useHeaderOverlay } from '@/components/layout/headerOverlay';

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
 * Full-bleed photo hero. No dark scrim over the photo (client request); a text shadow keeps
 * the white text readable. The hero image is preloaded as the LCP element.
 */
export function PageHero({ eyebrow, title, intro, image, imageAlt = '', tall = false, children }: PageHeroProps) {
  useHeaderOverlay();
  return (
    <section className={`relative isolate overflow-hidden bg-black text-sand-50 ${UNDER_HEADER}`}>
      <HeroPreload src={image} />
      <Img src={image} alt={imageAlt} priority className="absolute inset-0 -z-10 h-full w-full" />
      <div
        className={`container-page flex flex-col justify-end pb-12 md:pb-20 ${UNDER_HEADER_PAD} ${tall ? 'min-h-[30rem] md:min-h-[41rem]' : 'min-h-[26rem] md:min-h-[33rem]'}`}
      >
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow mb-4 !text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.8)]">{eyebrow}</p>}
          <h1 className="text-4xl !text-sand-50 [text-shadow:0_2px_18px_rgb(0_0_0/0.7)] sm:text-5xl md:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-lg font-medium text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.75)]">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
