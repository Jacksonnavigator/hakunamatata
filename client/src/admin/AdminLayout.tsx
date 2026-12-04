// Admin shell and client-side route guard. The server enforces the session on every /api/admin
// call; this guard only decides what to render.
import { Suspense, useEffect } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { admin, UNAUTHORIZED_EVENT, type AdminUser } from './api';
import { AdminHead } from './ui';
import { RESOURCES } from './resources';

export const meQueryKey = ['admin', 'me'];

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/inbox/enquiries', label: 'Enquiries' },
  { to: '/admin/inbox/bookings', label: 'Bookings' },
  ...RESOURCES.map((r) => ({ to: `/admin/${r.path}`, label: r.label, end: false })),
  { to: '/admin/password', label: 'Change password' },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useQuery({
    queryKey: meQueryKey,
    queryFn: () => admin.get<{ data: AdminUser }>('/auth/me'),
    retry: false,
    staleTime: 60_000,
  });

  // Any 401 from the admin API (expired session, password changed elsewhere) returns to login.
  useEffect(() => {
    const onUnauthorized = () => {
      queryClient.removeQueries({ queryKey: ['admin'] });
      navigate(`/admin/login?next=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [navigate, queryClient, location.pathname, location.search]);

  if (me.isPending) {
    return (
      <div className="p-10 text-ink-500" aria-busy="true">
        <AdminHead title="Loading" />
        Checking your session…
      </div>
    );
  }
  if (me.isError) {
    return <Navigate to={`/admin/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  async function signOut() {
    try {
      await admin.post('/auth/logout');
    } finally {
      queryClient.removeQueries({ queryKey: ['admin'] });
      navigate('/admin/login', { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-sand-50 lg:grid lg:grid-cols-[15rem_1fr]">
      <AdminHead title="Admin" />
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-acacia-800 focus:px-4 focus:py-2 focus:text-sand-50">
        Skip to content
      </a>
      <aside className="border-b border-sand-200 bg-acacia-900 text-sand-100 lg:min-h-screen lg:border-r lg:border-b-0">
        <div className="p-5">
          <p className="font-serif text-xl text-sand-50">Hakuna Matata</p>
          <p className="text-xs tracking-[0.18em] text-sunset-300 uppercase">Admin</p>
        </div>
        <nav aria-label="Admin">
          <ul className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
            {navItems.map((n) => (
              <li key={n.to} className="shrink-0">
                <NavLink
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-sand-50/15 font-semibold text-sand-50' : 'text-sand-200 hover:bg-sand-50/10'}`
                  }
                >
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between gap-4 border-b border-sand-200 bg-white px-5 py-3">
          <p className="text-sm text-ink-700">
            Signed in as <span className="font-medium">{me.data.data.email}</span>
          </p>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" target="_blank" rel="noopener" className="text-earth-700 underline">
              View site
            </a>
            <button type="button" onClick={signOut} className="rounded-full border border-acacia-800/30 px-4 py-1.5 font-medium text-acacia-800 hover:bg-acacia-800/5">
              Sign out
            </button>
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="p-5 md:p-8">
          <Suspense fallback={<p className="text-ink-500">Loading…</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
