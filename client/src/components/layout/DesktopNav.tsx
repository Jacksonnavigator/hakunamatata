import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import type { NavItem } from '@/config/navigation';

const linkBase = 'rounded-full px-3 py-2 text-[0.95rem] font-medium transition-colors';

export function DesktopNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  return (
    <nav ref={navRef} aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
          const color = active ? 'text-earth-700' : 'text-ink-900 hover:text-earth-700';
          if (!item.mega) {
            return (
              <li key={item.label}>
                <NavLink to={item.to} className={`${linkBase} ${color}`}>
                  {item.label}
                </NavLink>
              </li>
            );
          }
          const isOpen = open === item.label;
          const panelId = `mega-${item.label.toLowerCase()}`;
          return (
            <li key={item.label} className="relative" onMouseEnter={() => setOpen(item.label)} onMouseLeave={() => setOpen(null)}>
              <button
                type="button"
                className={`${linkBase} ${color} inline-flex items-center gap-1`}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.label)}
              >
                {item.label}
                <ChevronDown aria-hidden="true" size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              <div
                id={panelId}
                hidden={!isOpen}
                className="absolute top-full left-1/2 w-max max-w-[min(56rem,90vw)] -translate-x-1/2 pt-3"
              >
                <div className="grid auto-cols-[minmax(13rem,1fr)] grid-flow-col gap-8 rounded-2xl border border-sand-200 bg-sand-50 p-8 shadow-[0_24px_60px_-20px_rgb(31_26_20/0.25)]">
                  {item.mega.map((group) => (
                    <div key={group.heading}>
                      <p className="eyebrow mb-3">{group.heading}</p>
                      <ul className="space-y-2">
                        {group.links.map((l) => (
                          <li key={l.to}>
                            <Link to={l.to} className="group block rounded-lg py-1">
                              <span className="font-medium text-acacia-900 group-hover:text-earth-700">{l.label}</span>
                              {l.description && <span className="block text-sm text-ink-500">{l.description}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
