import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import type { NavItem } from '@/config/navigation';
import { Img } from '@/components/ui/Img';

const CLOSE_DELAY = 160;

/**
 * Desktop navigation with mega-menu panels (left: links, right: photo cards).
 * Mouse: opens on hover (mouse pointers only, so a tap does not open-then-close). Touch and click:
 * the trigger toggles. Keyboard: Left/Right move between top-level items, Down (or Enter/Space)
 * opens a panel, Up/Down/Home/End move inside it, Escape closes and returns focus to the trigger,
 * tabbing out closes it.
 */
export function DesktopNav({ items, tone, onOpenChange }: { items: NavItem[]; tone: 'light' | 'dark'; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number>(undefined);
  const { pathname, search } = useLocation();

  useEffect(() => setOpen(null), [pathname, search]);
  useEffect(() => onOpenChange?.(open !== null), [open, onOpenChange]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  const topControls = () => [...(navRef.current?.querySelectorAll<HTMLElement>('[data-nav-top]') ?? [])];
  const panelLinks = (label: string) => [...(navRef.current?.querySelectorAll<HTMLElement>(`[data-panel="${CSS.escape(label)}"] a`) ?? [])];
  const trigger = (label: string) => navRef.current?.querySelector<HTMLElement>(`[data-nav-top][data-label="${CSS.escape(label)}"]`);

  const moveTop = (current: HTMLElement, delta: number) => {
    const all = topControls();
    const next = all[(all.indexOf(current) + delta + all.length) % all.length];
    next?.focus();
    if (open) setOpen(null);
  };

  const onTopKey = (e: ReactKeyboardEvent<HTMLElement>, item: NavItem) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      moveTop(e.currentTarget, e.key === 'ArrowRight' ? 1 : -1);
    } else if (e.key === 'ArrowDown' && item.mega) {
      e.preventDefault();
      setOpen(item.label);
      requestAnimationFrame(() => panelLinks(item.label)[0]?.focus());
    } else if (e.key === 'Escape') {
      setOpen(null);
    }
  };

  const onPanelKey = (e: ReactKeyboardEvent<HTMLElement>, label: string) => {
    const links = panelLinks(label);
    const i = links.indexOf(document.activeElement as HTMLElement);
    const focus = (n: number) => {
      e.preventDefault();
      links[(n + links.length) % links.length]?.focus();
    };
    if (e.key === 'ArrowDown') focus(i + 1);
    else if (e.key === 'ArrowUp') {
      if (i > 0) focus(i - 1);
      else {
        e.preventDefault();
        trigger(label)?.focus();
      }
    }
    else if (e.key === 'Home') focus(0);
    else if (e.key === 'End') focus(links.length - 1);
    else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(null);
      trigger(label)?.focus();
    }
  };

  const hoverOpen = (label: string) => {
    window.clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), CLOSE_DELAY);
  };

  const light = tone === 'light';
  const linkBase = 'whitespace-nowrap rounded-full px-2 py-2 text-[0.95rem] font-medium transition-colors 2xl:px-3';

  return (
    <nav ref={navRef} aria-label="Main" className="hidden xl:block" data-desktop-nav>
      <ul className="flex items-center">
        {items.map((item) => {
          const base = item.to.split('?')[0];
          const onDayTrips = pathname === '/safaris' && search.includes('duration=day-trip');
          // A group is active on its own path or on any page in its list (e.g. /our-guides for About Us).
          const inGroup = item.mega?.links.some((l) => l.dynamic === 'day-trips' ? onDayTrips : pathname === l.to.split(/[?#]/)[0] && !onDayTrips) ?? false;
          const active =
            item.dynamic === 'day-trips'
              ? onDayTrips
              : base === '/'
                ? pathname === '/'
                : inGroup || ((pathname === base || pathname.startsWith(`${base}/`)) && !(base === '/safaris' && onDayTrips));
          const color = active
            ? light
              ? 'text-sunset-300'
              : 'text-earth-700'
            : light
              ? 'text-sand-50 hover:text-sunset-300'
              : 'text-ink-900 hover:text-earth-700';
          if (!item.mega) {
            return (
              <li key={item.label} data-nav-item={base}>
                <NavLink to={item.to} data-nav-top data-label={item.label} onKeyDown={(e) => onTopKey(e, item)} className={`${linkBase} ${color}`}>
                  {item.label}
                </NavLink>
              </li>
            );
          }
          const isOpen = open === item.label;
          const panelId = `mega-${item.label.toLowerCase().replace(/\W+/g, '-')}`;
          // A simple dropdown list when the group has no photo cards (the client asked for a simple top bar).
          const compact = item.mega.cards.length === 0;
          return (
            <li
              key={item.label}
              className={compact ? 'relative' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && hoverOpen(item.label)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && hoverClose()}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget) setOpen((o) => (o === item.label ? null : o));
              }}
            >
              <button
                type="button"
                data-nav-top
                data-label={item.label}
                className={`${linkBase} ${isOpen ? (light ? 'text-sunset-300' : 'text-earth-700') : color} inline-flex items-center gap-1`}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.label)}
                onKeyDown={(e) => onTopKey(e, item)}
              >
                {item.label}
                <ChevronDown aria-hidden="true" size={16} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {compact ? (
                <div id={panelId} data-panel={item.label} hidden={!isOpen} onKeyDown={(e) => onPanelKey(e, item.label)} className="absolute top-full left-0 w-64 pt-2">
                  <ul className="rounded-2xl border border-sand-200 bg-sand-50 p-2 text-ink-900 shadow-[0_24px_48px_-24px_rgb(31_26_20/0.35)]">
                    {item.mega.links.map((l) => (
                      <li key={l.to + l.label}>
                        <Link to={l.to} className="block rounded-xl px-3 py-2 font-medium text-acacia-900 hover:bg-sand-100 hover:text-earth-700 focus-visible:bg-sand-100">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
              <div
                id={panelId}
                data-panel={item.label}
                hidden={!isOpen}
                onKeyDown={(e) => onPanelKey(e, item.label)}
                className="absolute inset-x-0 top-full border-t border-sand-200 bg-sand-50 text-ink-900 shadow-[0_30px_60px_-30px_rgb(31_26_20/0.35)]"
              >
                <div className="container-page grid grid-cols-12 gap-10 py-10">
                  <div className="col-span-4 border-r border-sand-200 pr-8">
                    <p className="eyebrow mb-4">{item.label}</p>
                    <ul className="space-y-1">
                      {item.mega.links.map((l) => (
                        <li key={l.to + l.label}>
                          <Link
                            to={l.to}
                            className="group flex items-start justify-between gap-3 rounded-xl px-3 py-2 hover:bg-sand-100 focus-visible:bg-sand-100"
                          >
                            <span>
                              <span className="font-medium text-acacia-900 group-hover:text-earth-700">{l.label}</span>
                              {l.description && <span className="block text-sm text-ink-500">{l.description}</span>}
                            </span>
                            <ArrowRight aria-hidden="true" size={16} className="mt-1 shrink-0 text-ink-500 opacity-0 transition-opacity group-hover:opacity-100" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <ul className={`col-span-8 grid gap-6 ${item.mega.cards.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    {item.mega.cards.map((c) => (
                      <li key={c.to + c.title}>
                        <Link to={c.to} className="group block">
                          <span className="block overflow-hidden rounded-2xl">
                            <Img
                              src={c.image}
                              alt=""
                              sizes="(min-width: 1280px) 280px, 30vw"
                              className="aspect-[4/3] w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
                            />
                          </span>
                          <span className="mt-3 block text-lg font-semibold text-acacia-900">{c.title}</span>
                          <span className="mt-1 block text-sm text-ink-700">{c.description}</span>
                          <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-earth-700">
                            Explore <ArrowRight aria-hidden="true" size={15} className="transition-transform group-hover:translate-x-1" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
