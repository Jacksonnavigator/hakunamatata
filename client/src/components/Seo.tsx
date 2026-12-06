import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { absoluteUrl, breadcrumbJsonLd, crumbsFor, safeJson, shareImage, type JsonLdObject } from '@/lib/jsonLd';

const DEFAULT_SHARE_IMAGE = '/images/pages/home.svg';

interface SeoProps {
  title: string;
  description: string;
  /** Hero image path as stored in the database; the largest processed JPEG is used for social cards. */
  image?: string;
  noindex?: boolean;
  /** Set false to use the title as-is (already contains the brand). */
  appendSiteName?: boolean;
  /** Open Graph type: "article" for blog posts. */
  type?: 'website' | 'article';
  /** Name of this page in the breadcrumb trail; defaults to the title. */
  breadcrumb?: string;
  /** Extra structured data for this page (null entries are skipped). */
  jsonLd?: (JsonLdObject | null)[];
}

/**
 * Per-page <head> tags: title, description, canonical, Open Graph and Twitter cards with absolute
 * URLs (SITE_URL), BreadcrumbList structured data, and any page-specific JSON-LD.
 */
export function Seo({ title, description, image, noindex = false, appendSiteName = true, type = 'website', breadcrumb, jsonLd = [] }: SeoProps) {
  const { pathname } = useLocation();
  const fullTitle = appendSiteName && !title.includes(site.name) ? `${title} | ${site.name}` : title;
  const canonical = absoluteUrl(pathname === '/' ? '/' : pathname.replace(/\/+$/, ''));
  // Pages without their own photo (legal pages, 404) share the home hero on social cards.
  const imageUrl = shareImage(image || DEFAULT_SHARE_IMAGE);
  const crumbName = breadcrumb ?? title.replace(new RegExp(`\\s*[|·-]\\s*${site.name}$`), '');
  const structured = noindex ? [] : [breadcrumbJsonLd(crumbsFor(pathname, crumbName)), ...jsonLd].filter((d): d is JsonLdObject => Boolean(d));

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {!noindex && <link rel="canonical" href={canonical} />}
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:locale" content="en_GB" />
      {imageUrl && <meta property="og:image" content={imageUrl} />}
      <meta name="twitter:card" content={imageUrl ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}
      {structured.map((d, i) => (
        <script key={i} type="application/ld+json">
          {safeJson(d)}
        </script>
      ))}
    </Helmet>
  );
}

/** Site-wide structured data, rendered once by the layout. */
export function JsonLd({ data }: { data: JsonLdObject | null }) {
  if (!data) return null;
  return (
    <Helmet>
      <script type="application/ld+json">{safeJson(data)}</script>
    </Helmet>
  );
}
