import { useEffect, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { primaryCta, type NavItem } from '@/config/navigation';
import { ButtonLink } from '@/components/ui/Button';
import { site } from '@/config/site';

interface MobileNavProps {
  items: NavItem[];
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ items, open, onClose }: MobileNavProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="mobile-nav">
      <div className="absolute inset-0 bg-ink-900/40" onClick={onClose} aria-hidden="true" />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-sand-50 p-6">
        <div className="mb-6 flex justify-end">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand-100"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul className="divide-y divide-sand-200">
            {items.map((item) => (
              <li key={item.label} className="py-1">
                {item.mega ? (
                  <>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between py-3 font-serif text-xl text-acacia-900"
                      aria-expanded={expanded === item.label}
                      onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                    >
                      {item.label}
                      <ChevronDown aria-hidden="true" className={expanded === item.label ? 'rotate-180' : ''} />
                    </button>
                    {expanded === item.label && (
                      <ul className="pb-3 pl-1">
                        {item.mega.flatMap((g) => g.links).map((l) => (
                          <li key={l.to}>
                            <Link to={l.to} className="block py-2 text-ink-700 hover:text-earth-700">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link to={item.to} className="block py-3 font-serif text-xl text-acacia-900">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 space-y-4">
          <ButtonLink to={primaryCta.to} size="lg" className="w-full">
            {primaryCta.label}
          </ButtonLink>
          <p className="text-sm text-ink-500">{site.pricingNote}</p>
        </div>
      </div>
    </div>
  );
}
