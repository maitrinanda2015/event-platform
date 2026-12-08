import { useQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/Button';
import { ErrorState, PageSkeleton, Skeleton } from '@/components/ui/Feedback';
import { Segmented } from '@/components/ui/Segmented';
import { StatRow } from '@/components/ui/Stat';
import { useAdmin, useLogout } from '@/hooks/useSession';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';
import { AdminEvents } from './AdminEvents';
import { AdminOrganizations } from './AdminOrganizations';

function Overview() {
  const { data, isPending, error, refetch } = useQuery({ queryKey: ['admin', 'overview'], queryFn: () => api.get('/admin/overview') });
  if (isPending) return <Skeleton className="h-24" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  const { organizations, events, registrations } = data.totals;
  return <StatRow stats={[['Organizations', organizations], ['Events', events], ['Registrations', registrations]]} />;
}

export function AdminPage() {
  useTitle('Admin');
  const { data: admin, isPending, error, refetch } = useAdmin();
  const logout = useLogout('/admin/logout', '/admin/login');
  const [tab, setTab] = useState('organizations');

  if (isPending) return <div className="mx-auto max-w-7xl p-6"><PageSkeleton /></div>;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo to="/admin" />
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm text-muted">{admin.email}</span>
            <Button variant="ghost" size="icon" icon={LogOut} aria-label="Log out" title="Log out" loading={logout.isPending} onClick={() => logout.mutate()} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Platform admin</h1>
        <Overview />
        <div className="max-w-sm">
          <Segmented label="Show" options={[['organizations', 'Organizations'], ['events', 'Events']]} value={tab} onChange={setTab} />
        </div>
        {tab === 'organizations' ? <AdminOrganizations /> : <AdminEvents />}
      </main>
    </div>
  );
}
