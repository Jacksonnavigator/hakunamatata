import { useCallback, useEffect, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { liveMainNav, primaryCta } from '@/config/navigation';
import { Logo } from '@/components/ui/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile drawer on navigation.
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <header
      className={`no-print sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled ? 'border-sand-200 bg-sand-50/95 backdrop-blur' : 'border-transparent bg-sand-50'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-6 md:h-20">
        <Logo />
        <DesktopNav items={liveMainNav} />
        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            to="/search"
            aria-label="Search"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-acacia-900 hover:bg-sand-100"
          >
            <Search aria-hidden="true" />
          </Link>
          {/* Wrapper controls visibility: ButtonLink's own inline-flex would override `hidden`. */}
          <div className="hidden sm:block">
            <ButtonLink to={primaryCta.to}>{primaryCta.label}</ButtonLink>
          </div>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-acacia-900 hover:bg-sand-100 lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>
      <MobileNav items={liveMainNav} open={mobileOpen} onClose={closeMobile} />
    </header>
  );
}
