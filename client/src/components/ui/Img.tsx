import { useEffect, useRef, useState, type CSSProperties, type ImgHTMLAttributes, type RefObject } from 'react';
import { Helmet } from 'react-helmet-async';
import manifest from '@/generated/photos.json';
import { useMounted } from '@/hooks/useMounted';
import { choosePhoto, type StandInContext } from '@/lib/standIns';

/** One processed photo (see scripts/process-photos.mjs). */
export interface Photo {
  base: string;
  widths: number[];
  width: number;
  height: number;
  /** Dominant colour, shown while the photo loads */
  color: string;
  credit?: { author: string; licence?: string; url?: string; title?: string; alt?: string };
}

const photos = manifest as Record<string, Photo>;

/**
 * For deferred images: false in the prerendered HTML and the first (hydrating) render, then true once
 * the placeholder is within 300 px of the screen. Native loading="lazy" starts much earlier (Chrome
 * fetches anything within 1250-2500 px, including every card of a swipeable row), which made card
 * photos compete with the hero on phones. Cards scrolled sideways into view load as they appear.
 */
function useNearViewport(enabled: boolean): [RefObject<HTMLSpanElement>, boolean] {
  const ref = useRef<HTMLSpanElement>(null);
  const mounted = useMounted();
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!enabled || !mounted || near) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, mounted, near]);
  return [ref, !enabled || near];
}

/** The processed photo for an image path from the database (e.g. /images/tours/x.svg), if one exists. */
export const photoFor = (src: string): Photo | undefined => photos[src];
export const allPhotos = (): [string, Photo][] => Object.entries(photos);

/**
 * The image to show for a slot: its own photo, else an honest stand-in (see lib/standIns.ts: a park
 * the tour visits, the mountain for a route...), else the slot's SVG. Fixed stand-ins apply inside
 * <Img> automatically; pass `ctx` here for data-dependent ones (tours, blog posts).
 */
export const withStandIns = (src: string, ctx?: StandInContext, skip?: ReadonlySet<string>): string =>
  choosePhoto(src, ctx, (s) => (photos[s] ? { alt: photos[s].credit?.alt } : undefined), skip);

const srcset = (p: Photo, ext: 'webp' | 'jpg') => p.widths.map((w) => `${p.base}-${w}.${ext} ${w}w`).join(', ');
const fallbackSrc = (p: Photo) => `${p.base}-${p.widths.find((w) => w >= 960) ?? p.widths[p.widths.length - 1]}.jpg`;

interface ImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  /** Image path as stored in the database. A processed photo is used when one exists; otherwise the SVG placeholder. */
  src: string;
  alt: string;
  /** Above-the-fold image: eager, high fetch priority. */
  priority?: boolean;
  /** Rendered slot width for srcset selection, e.g. "(min-width: 1024px) 33vw, 100vw". */
  sizes?: string;
  /**
   * Below-the-fold image (cards, carousels): left out of the prerendered HTML and requested only after
   * hydration, once it is near the screen (useNearViewport), so it never competes with the hero (LCP). The box keeps its size and
   * shows the photo's colour meanwhile, so nothing shifts.
   */
  deferred?: boolean;
}

/**
 * Responsive image. Give it a fixed aspect-ratio box via className (e.g. "aspect-[4/3] w-full"),
 * so nothing shifts while it loads. With a photo: <picture> with WebP and JPEG srcsets and the
 * photo's dominant colour as the background until it arrives. Without one: the SVG placeholder,
 * so a partially filled photo folder never shows a broken image.
 */
export function Img({ src, alt, priority = false, deferred = false, sizes = '100vw', className = '', style, width, height, ...rest }: ImgProps) {
  const [failed, setFailed] = useState(false);
  const [placeholderRef, near] = useNearViewport(deferred);
  // If a processed file is missing on the server, fall back to the SVG instead of a broken image.
  const photo = failed ? undefined : photoFor(withStandIns(src));
  // A photo can carry its own alt text describing what it actually shows (e.g. the Shira Plateau
  // on a Lemosho tour). Decorative images (alt=") stay decorative.
  const common = {
    alt: alt && photo?.credit?.alt ? photo.credit.alt : alt,
    loading: priority ? ('eager' as const) : ('lazy' as const),
    decoding: priority ? ('sync' as const) : ('async' as const),
    // React 18 does not know fetchPriority as a prop; pass the lowercase DOM attribute.
    ...(priority ? { fetchpriority: 'high' } : {}),
    className: `object-cover ${photo ? '' : 'bg-sand-200'} ${className}`,
    ...rest,
  };

  if (deferred && !near) {
    return <span ref={placeholderRef} aria-hidden="true" className={`block ${photo ? '' : 'bg-sand-200'} ${className}`} style={{ backgroundColor: photo?.color, ...style }} />;
  }
  if (!photo) {
    return <img src={src} width={width ?? 1600} height={height ?? 900} style={style} {...common} />;
  }
  const bg: CSSProperties = { backgroundColor: photo.color, ...style };
  return (
    <picture className="contents">
      <source type="image/webp" srcSet={srcset(photo, 'webp')} sizes={sizes} />
      <img
        src={fallbackSrc(photo)}
        srcSet={srcset(photo, 'jpg')}
        sizes={sizes}
        width={width ?? photo.width}
        height={height ?? photo.height}
        style={bg}
        {...common}
        onError={() => setFailed(true)}
      />
    </picture>
  );
}

/**
 * Preloads the hero (LCP) image: the WebP srcset when a photo exists, else the SVG placeholder.
 * Rendered once per page by the hero component.
 */
export function HeroPreload({ src, sizes = '100vw' }: { src: string; sizes?: string }) {
  const photo = photoFor(withStandIns(src));
  return (
    <Helmet>
      {photo ? (
        <link rel="preload" as="image" type="image/webp" {...{ imagesrcset: srcset(photo, 'webp'), imagesizes: sizes, fetchpriority: 'high' }} />
      ) : (
        <link rel="preload" as="image" href={src} {...{ fetchpriority: 'high' }} />
      )}
    </Helmet>
  );
}
