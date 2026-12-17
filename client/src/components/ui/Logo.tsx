import { Link } from 'react-router-dom';
import { site } from '@/config/site';

/**
 * The client's logo (HakunaMatata_logo_HD1.png). Images in client/public/brand/:
 * - logo.png: the full square logo, used large (footer).
 * - emblem.png + wordmark.png: the logo's artwork and its own lettering side by side, so the name stays
 *   readable in the short header bar.
 * The artwork is transparent with dark brown lettering, so it always sits on a cream badge to stay clear
 * over photos and the dark footer. `tone` is kept for the callers; the badge is the same on any background.
 */
export function Logo({ size = 'md' }: { tone?: 'dark' | 'light'; size?: 'md' | 'lg' }) {
  const badge = 'inline-flex shrink-0 items-center rounded-2xl bg-sand-50 shadow-sm ring-1 ring-black/5';
  if (size === 'lg') {
    return (
      <Link to="/" className={`${badge} p-2`} aria-label={`${site.name}, home`}>
        <img src="/brand/logo.png" alt={site.name} width={480} height={477} className="h-32 w-auto md:h-36" />
      </Link>
    );
  }
  return (
    <Link to="/" className={`${badge} gap-2 px-2 py-1`} aria-label={`${site.name}, home`}>
      <img src="/brand/emblem.png" alt="" width={160} height={118} className="h-10 w-auto md:h-11" />
      <img src="/brand/wordmark.png" alt={site.name} width={560} height={112} className="h-7 w-auto md:h-8" />
    </Link>
  );
}
