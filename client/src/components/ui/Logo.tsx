import { Link } from 'react-router-dom';
import { site } from '@/config/site';

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const text = tone === 'dark' ? 'text-acacia-900' : 'text-sand-50';
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${text}`} aria-label={`${site.name}, home`}>
      <svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32">
        <circle cx="16" cy="15" r="7" fill="#d9a441" />
        <path d="M3 23h26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 23c1-3 2-4 4-4M24 23c-1-2-2-3-3.5-3" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
      <span className="font-serif text-lg leading-none font-semibold tracking-tight">
        Hakuna Matata
        <span className="block font-sans text-[0.65rem] font-medium tracking-[0.22em] uppercase opacity-80">
          Tanzania
        </span>
      </span>
    </Link>
  );
}
