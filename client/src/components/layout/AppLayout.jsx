import { CalendarDays, LayoutDashboard, LogOut, Plus, Settings } from 'lucide-react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router';
import { Button } from '@/components/ui/Button';
import { ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { useLogout, useOrganization } from '@/hooks/useSession';
import { Logo } from './Logo';

const NAVIGATION = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/events', 'Events', CalendarDays],
  ['/settings', 'Organization', Settings],
];

function Header({ organization }) {
  const logout = useLogout('/auth/logout', '/login');
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <div className="max-md:hidden"><Logo to="/dashboard" /></div>
        <nav aria-label="Main" className="flex gap-1">
          {NAVIGATION.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted hover:text-ink aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-dark"
            >
              <Icon className="size-4" aria-hidden />
              <span className="max-sm:sr-only">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-semibold max-lg:hidden">{organization.name}</span>
          <Button to="/events/new" size="sm" icon={Plus}>New event</Button>
          <Button variant="ghost" size="icon" icon={LogOut} aria-label="Log out" title="Log out" loading={logout.isPending} onClick={() => logout.mutate()} />
        </div>
      </div>
    </header>
  );
}

/** Shell for every page that needs a signed-in organization. The API checks access again on each request. */
export function AppLayout() {
  const { data: organization, isPending, error, refetch } = useOrganization();
  const location = useLocation();

  if (isPending) return <div className="mx-auto max-w-7xl p-6"><PageSkeleton /></div>;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!organization) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header organization={organization} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8 [&:not(:has(.sticky.bottom-0))]:pb-12">
        <Outlet context={{ organization }} />
      </main>
    </div>
  );
}
