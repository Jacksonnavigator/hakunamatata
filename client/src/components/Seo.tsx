import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';

interface SeoProps {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
  /** Set false to use the title as-is (already contains the brand). */
  appendSiteName?: boolean;
}

/** Per-page <head> tags: title, description, canonical and Open Graph / Twitter cards. */
export function Seo({ title, description, image, noindex = false, appendSiteName = true }: SeoProps) {
  const { pathname } = useLocation();
  const fullTitle = appendSiteName && !title.includes(site.name) ? `${title} | ${site.name}` : title;
  const canonical = `${site.url}${pathname === '/' ? '' : pathname}`;
  const imageUrl = image ? new URL(image, site.url).toString() : undefined;

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      {imageUrl && <meta property="og:image" content={imageUrl} />}
      <meta name="twitter:card" content={imageUrl ? 'summary_large_image' : 'summary'} />
    </Helmet>
  );
}
