import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, MessageCircle, Search, Star, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { primaryCta, type NavItem } from '@/config/navigation';
import { headerTrustBadge } from '@/config/brand';
import { ButtonLink } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { whatsappHref } from '@/components/WhatsAppButton';
import { site } from '@/config/site';

interface MobileNavProps {
  items: NavItem[];
  open: boolean;
  onClose: () => void;
  whatsapp: string | null;
}

/** Full-screen drawer with accordion sections. Focus is kept inside; Escape closes. */
export function MobileNav({ items, open, onClose, whatsapp }: MobileNavProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const idBase = useId();

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab' && panelRef.current) {
        // Focus trap: wrap from last to first and back.
        const f = [...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
        const first = f[0];
        const last = f[f.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Portal: the header's backdrop-filter would otherwise become the containing block of this fixed drawer.
  return createPortal(
    <div ref={panelRef} className="fixed inset-0 z-50 flex flex-col bg-sand-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="mobile-nav">
      <div className="container-page flex h-16 shrink-0 items-center justify-between border-b border-sand-200 md:h-20">
        <Logo />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-acacia-900 hover:bg-sand-100"
        >
          <X aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <nav aria-label="Mobile" className="container-page py-4">
          <ul className="divide-y divide-sand-200">
            {items.map((item) => {
              const isOpen = expanded === item.label;
              const sectionId = `${idBase}-${item.label.replace(/\W+/g, '-')}`;
              return (
                <li key={item.label}>
                  {item.mega ? (
                    <>
                      <button
                        type="button"
                        className="flex w-full items-center justify-between py-4 text-left font-serif text-2xl text-acacia-900"
                        aria-expanded={isOpen}
                        aria-controls={sectionId}
                        onClick={() => setExpanded(isOpen ? null : item.label)}
                      >
                        {item.label}
                        <ChevronDown aria-hidden="true" className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <ul id={sectionId} hidden={!isOpen} className="pb-4">
                        {item.mega.links.map((l) => (
                          <li key={l.to + l.label}>
                            <Link to={l.to} className="block rounded-lg py-2.5 pl-2 text-lg text-ink-700 hover:text-earth-700">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <Link to={item.to} className="block py-4 font-serif text-2xl text-acacia-900">
                      {item.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <div className="container-page shrink-0 space-y-3 border-t border-sand-200 py-5">
        <ButtonLink to={primaryCta.to} size="lg" className="w-full">
          {primaryCta.label}
        </ButtonLink>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5 text-ink-700">
            <Star aria-hidden="true" size={14} className="fill-sunset-400 text-sunset-400" />
            {headerTrustBadge.rating} · {headerTrustBadge.detail}
          </span>
          <span className="flex gap-1">
            <Link to="/search" aria-label="Search" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-acacia-900 hover:bg-sand-100">
              <Search aria-hidden="true" size={20} />
            </Link>
            {whatsapp && (
              <a
                href={whatsappHref(whatsapp, `Hello ${site.name}, I would like to ask about a trip.`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp us (opens in a new tab)"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-acacia-900 hover:bg-sand-100"
              >
                <MessageCircle aria-hidden="true" size={20} />
              </a>
            )}
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
