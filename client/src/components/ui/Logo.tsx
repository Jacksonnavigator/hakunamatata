import { Link } from 'react-router-dom';
import { site } from '@/config/site';

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const text = tone === 'dark' ? 'text-acacia-900' : 'text-sand-50';
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${text}`} aria-label={`${site.name}, home`}>
      {/* The client's logo emblem (sun, acacia and warthog); the full logo is /brand/logo.png. */}
      <img src="/brand/emblem.png" alt="" width={160} height={118} className="h-11 w-auto rounded-lg bg-white p-0.5" />

      <span className="text-lg leading-none font-semibold tracking-tight">
        Hakuna Matata
        <span className="block font-sans text-[0.65rem] font-medium tracking-[0.22em] uppercase opacity-80">
          Tanzania
        </span>
      </span>
    </Link>
  );
}
