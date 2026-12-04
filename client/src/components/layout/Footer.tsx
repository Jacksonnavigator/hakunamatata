import { Link } from 'react-router-dom';
import { liveFooterNav } from '@/config/navigation';
import { site } from '@/config/site';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  return (
    <footer className="no-print bg-acacia-900 text-sand-100">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-sand-200">{site.tagline}</p>
          <ul className="mt-6 space-y-1 text-sm text-sand-200">
            {site.offices.map((o) => (
              <li key={o.city}>
                <span className="font-medium text-sand-50">{o.city}</span> · {o.role}
              </li>
            ))}
          </ul>
        </div>
        {liveFooterNav.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase">{group.heading}</p>
            <ul className="space-y-2">
              {group.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sand-100 hover:text-sunset-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-sand-50/10">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-sand-200 md:flex-row md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. 100% locally owned and operated.
          </p>
          <p>{site.pricingNote}</p>
        </div>
      </div>
    </footer>
  );
}
