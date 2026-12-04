import type { ImgHTMLAttributes } from 'react';

interface ImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  /** Above-the-fold images load eagerly with high priority (LCP). */
  priority?: boolean;
}

/** Image with intrinsic size set (prevents layout shift) and lazy loading by default. */
export function Img({ src, alt, priority = false, className = '', width = 1600, height = 900, ...rest }: ImgProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      // React 18 does not know fetchPriority as a prop; pass the lowercase DOM attribute.
      {...(priority ? { fetchpriority: 'high' } : {})}
      className={`bg-sand-200 object-cover ${className}`}
      {...rest}
    />
  );
}
