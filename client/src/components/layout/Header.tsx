import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, Search, Star } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { primaryCta } from '@/config/navigation';
import { headerTrustBadge } from '@/config/brand';
import { site } from '@/config/site';
import { publicStatic } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { whatsappHref } from '@/components/WhatsAppButton';
import { useSiteInfo } from '@/hooks/queries';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';
import { useHeaderOverlayState } from './headerOverlay';
import { useMainNav } from './useMainNav';

/**
 * Fixed site header. Transparent with light text while it sits over a full-bleed hero
 * (see headerOverlay.tsx); solid once the page scrolls, a menu opens, or on pages without a hero.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const overHero = useHeaderOverlayState();
  const { items } = useMainNav();
  const whatsapp = useSiteInfo().data?.data.whatsapp;

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile drawer on navigation.
  useEffect(() => setMobileOpen(false), [pathname]);

  const transparent = overHero && !scrolled && !megaOpen;
  const tone = transparent ? 'light' : 'dark';
  const iconBtn = `inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
    transparent ? 'text-sand-50 hover:bg-sand-50/15' : 'text-acacia-900 hover:bg-sand-100'
  }`;

  return (
    <header
      data-transparent={transparent || undefined}
      className={`no-print fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ${
        transparent
          ? 'border-b border-transparent [text-shadow:0_1px_8px_rgb(0_0_0/0.7)]'
          : 'border-b border-sand-200 bg-sand-50/95 shadow-[0_8px_24px_-18px_rgb(31_26_20/0.4)] backdrop-blur'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 md:h-20">
        <div className="shrink-0">
          <Logo tone={tone} />
        </div>
        <DesktopNav items={items} tone={tone} onOpenChange={setMegaOpen} />
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <p
            className={`mr-2 hidden flex-col text-right text-xs leading-tight min-[1680px]:flex ${transparent ? 'text-sand-100' : 'text-ink-700'}`}
            data-trust-badge
          >
            <span className={`inline-flex items-center justify-end gap-1 font-semibold ${transparent ? 'text-sand-50' : 'text-acacia-900'}`}>
              <Star aria-hidden="true" size={13} className="fill-sunset-400 text-sunset-400" />
              {headerTrustBadge.rating}
            </span>
            {headerTrustBadge.detail}
          </p>
          {!publicStatic && (
            <Link to="/search" aria-label="Search" className={iconBtn}>
              <Search aria-hidden="true" size={21} />
            </Link>
          )}
          {whatsapp && (
            <a
              href={whatsappHref(whatsapp, `Hello ${site.name}, I would like to ask about a trip.`)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp us (opens in a new tab)"
              className={`${iconBtn} max-sm:hidden`}
              data-header-whatsapp
            >
              <MessageCircle aria-hidden="true" size={21} />
            </a>
          )}
          {/* Wrapper controls visibility: ButtonLink's own inline-flex would override `hidden`. */}
          <div className="ml-1 hidden shrink-0 whitespace-nowrap sm:block">
            <ButtonLink to={primaryCta.to}>{primaryCta.label}</ButtonLink>
          </div>
          <button
            ref={menuButton}
            type="button"
            className={`${iconBtn} xl:hidden`}
            data-menu-button
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>
      <MobileNav items={items} open={mobileOpen} onClose={closeMobile} whatsapp={whatsapp ?? null} />
    </header>
  );
}
