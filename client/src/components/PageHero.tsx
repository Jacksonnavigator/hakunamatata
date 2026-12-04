import type { ReactNode } from 'react';
import { Img } from '@/components/ui/Img';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  intro?: string;
  image: string;
  imageAlt?: string;
  children?: ReactNode;
}

/** Full-bleed hero with the image behind a dark gradient for text contrast. */
export function PageHero({ eyebrow, title, intro, image, imageAlt = '', children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-acacia-900 text-sand-50">
      <Img src={image} alt={imageAlt} priority className="absolute inset-0 -z-10 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-acacia-900 via-acacia-900/75 to-acacia-900/30" />
      <div className="container-page flex min-h-[22rem] flex-col justify-end py-12 md:min-h-[28rem] md:py-20">
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow mb-4 !text-sunset-300">{eyebrow}</p>}
          <h1 className="text-4xl !text-sand-50 sm:text-5xl md:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-lg text-sand-100">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
