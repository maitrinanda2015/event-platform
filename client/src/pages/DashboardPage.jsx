import { useQuery } from '@tanstack/react-query';
import { CalendarPlus, Plus, Users } from 'lucide-react';
import { Link, useOutletContext } from 'react-router';
import { EventList } from '@/components/event/EventList';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/Feedback';
import { StatRow } from '@/components/ui/Stat';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';

function Panel({ title, children }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="border-b border-line px-4 py-3.5 font-display font-bold sm:px-5">{title}</h2>
      {children}
    </section>
  );
}

function RecentRegistrations({ registrations }) {
  if (registrations.length === 0) {
    return <EmptyState icon={Users} title="No registrations yet">They appear here as soon as people sign up.</EmptyState>;
  }
  return (
    <ul className="divide-y divide-line">
      {registrations.map((registration) => (
        <li key={registration.id}>
          <Link to={`/events/${registration.event?.id}/participants`} className="block px-4 py-3 hover:bg-ground/60 sm:px-5">
            <p className="truncate font-semibold">{registration.participant.name}</p>
            <p className="truncate text-sm text-muted">{registration.event?.name}, {registration.ticket}</p>
            <p className="text-sm text-muted">{formatDateTime(registration.createdAt)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DashboardPage() {
  useTitle('Dashboard');
  const { organization } = useOutletContext();
  const { data, isPending, error, refetch } = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/dashboard') });

  if (isPending) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const { totals, upcoming, past, recentRegistrations } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {organization.logo && <img src={organization.logo} alt="" className="size-12 rounded-lg border border-line bg-white object-contain" />}
          <h1 className="min-w-0 wrap-break-word font-display text-2xl font-bold sm:text-3xl">{organization.name}</h1>
        </div>
        <Button to="/events/new" icon={Plus}>Create an event</Button>
      </div>

      <StatRow stats={[['Events created', totals.events], ['Active events', totals.activeEvents], ['Registrations', totals.registrations]]} />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          <Panel title="Upcoming events">
            {upcoming.length > 0 ? (
              <EventList events={upcoming} />
            ) : (
              <EmptyState icon={CalendarPlus} title="Nothing coming up" action={<Button to="/events/new">Create an event</Button>}>
                Set the date, design the page and share the link.
              </EmptyState>
            )}
          </Panel>
          {past.length > 0 && <Panel title="Past events"><EventList events={past} /></Panel>}
        </div>
        <Panel title="Recent registrations"><RecentRegistrations registrations={recentRegistrations} /></Panel>
      </div>
    </div>
  );
}
