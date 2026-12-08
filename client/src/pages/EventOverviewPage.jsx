import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { EventActions } from '@/components/event/EventActions';
import { EventHeader } from '@/components/event/EventHeader';
import { PublicLink } from '@/components/event/PublicLink';
import { RegistrationsChart } from '@/components/event/RegistrationsChart';
import { ErrorState, PageSkeleton, Skeleton } from '@/components/ui/Feedback';
import { StatRow } from '@/components/ui/Stat';
import { useEvent } from '@/hooks/useEvent';
import { useTitle } from '@/hooks/useTitle';
import { api } from '@/lib/api';
import { formatDateTime, formatNumber } from '@/lib/format';

function Panel({ title, children }) {
  return (
    <section className="card min-w-0 p-5">
      <h2 className="mb-4 font-display font-bold">{title}</h2>
      {children}
    </section>
  );
}

function TicketBreakdown({ tickets }) {
  return (
    <ul className="space-y-4">
      {tickets.map(({ id, name, registeredCount, quantity, seatsLeft }) => (
        <li key={id}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-semibold">{name}</span>
            <span className="shrink-0 text-sm text-muted tabular-nums">{formatNumber(registeredCount)} of {formatNumber(quantity)}, {formatNumber(seatsLeft)} left</span>
          </div>
          <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-brand" style={{ width: `${(registeredCount / quantity) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function EventOverviewPage() {
  const { eventId } = useParams();
  const { data: event, isPending, error, refetch } = useEvent(eventId);
  const daily = useQuery({
    queryKey: ['event', eventId, 'daily'],
    queryFn: () => api.get(`/events/${eventId}/daily-registrations`),
    enabled: Boolean(event),
  });
  useTitle(event?.name);

  if (isPending) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const { seatsLeft, tickets } = event.availability;
  return (
    <div className="space-y-6">
      <EventHeader event={event} />
      <StatRow stats={[['Registrations', event.registeredCount], ['Seats remaining', seatsLeft], ['Total capacity', event.registeredCount + seatsLeft]]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Registrations over time">
          {daily.isPending && <Skeleton className="h-48" />}
          {daily.error && <ErrorState error={daily.error} onRetry={daily.refetch} />}
          {daily.data && <RegistrationsChart days={daily.data.days} timezone={event.timezone} />}
        </Panel>
        <Panel title="Registrations by ticket">
          <TicketBreakdown tickets={tickets} />
          <p className="mt-5 text-sm text-muted">
            Registration runs from {formatDateTime(event.registrationOpensAt, event.timezone)} to {formatDateTime(event.registrationClosesAt, event.timezone)}.
          </p>
        </Panel>
      </div>
      <Panel title="Public link"><PublicLink event={event} /></Panel>
      <Panel title="Manage event"><EventActions event={event} /></Panel>
    </div>
  );
}
